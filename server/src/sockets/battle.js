import { Question } from '../models/Question.js';
import { MathBattle } from '../models/MathBattle.js';
import { User } from '../models/User.js';
import { gradeAnswer } from '../services/gradingService.js';
import { sanitizeForStudent } from '../utils/sanitizeQuestion.js';
import { logger } from '../config/logger.js';

const TARGET = 7;
const QUESTION_COUNT = 10;
const ELO_K = 32;

// In-memory matchmaking queue + active battles.
const queue = []; // [{ userId, name, elo, socketId }]
const battles = new Map(); // battleId -> { questions, players: {userId: {...}}, room }

function expectedScore(a, b) {
  return 1 / (1 + 10 ** ((b - a) / 400));
}

export function registerBattleHandlers(io, socket) {
  const uid = socket.user.id;

  socket.on('battle:queue', async () => {
    const me = await User.findById(uid).select('firstName lastName elo');
    if (!me) return;
    // Avoid double-queueing.
    if (queue.find((q) => q.userId === uid)) return;

    // Find the closest-ELO opponent.
    let opponent = null;
    let bestDiff = Infinity;
    for (const q of queue) {
      const diff = Math.abs((q.elo ?? 1000) - (me.elo ?? 1000));
      if (diff < bestDiff) {
        bestDiff = diff;
        opponent = q;
      }
    }

    if (!opponent) {
      queue.push({ userId: uid, name: `${me.firstName} ${me.lastName}`, elo: me.elo, socketId: socket.id });
      socket.emit('battle:queued');
      return;
    }

    // Remove opponent from queue and start a battle.
    queue.splice(queue.indexOf(opponent), 1);
    await startBattle(io, { userId: uid, name: `${me.firstName} ${me.lastName}`, elo: me.elo, socketId: socket.id }, opponent);
  });

  socket.on('battle:cancel', () => {
    const i = queue.findIndex((q) => q.userId === uid);
    if (i >= 0) queue.splice(i, 1);
  });

  socket.on('battle:answer', async ({ battleId, index, response }) => {
    const b = battles.get(battleId);
    if (!b || b.finished) return;
    const player = b.players[uid];
    if (!player || index !== player.answered) return; // must answer in order

    const q = b.questions[index];
    const { isCorrect } = gradeAnswer(q, response);
    player.answered += 1;
    if (isCorrect) player.score += 1;

    io.to(b.room).emit('battle:progress', {
      scores: Object.fromEntries(Object.entries(b.players).map(([id, p]) => [id, { score: p.score, answered: p.answered }])),
    });

    // Send the next question privately, or finish.
    if (player.score >= TARGET || player.answered >= b.questions.length) {
      await finishBattle(io, battleId);
    } else {
      io.to(player.socketId).emit('battle:next', { index: player.answered, question: b.sanitized[player.answered] });
    }
  });

  socket.on('disconnect', () => {
    const i = queue.findIndex((q) => q.userId === uid);
    if (i >= 0) queue.splice(i, 1);
    // Forfeit any active battle.
    for (const [id, b] of battles) {
      if (b.players[uid] && !b.finished) {
        b.forfeitedBy = uid;
        finishBattle(io, id).catch(() => {});
      }
    }
  });
}

async function startBattle(io, p1, p2) {
  const sample = await Question.aggregate([
    { $match: { isPublic: true } },
    { $sample: { size: QUESTION_COUNT } },
  ]);
  if (sample.length < 1) {
    io.to(p1.socketId).emit('battle:error', { message: 'Недостаточно вопросов' });
    io.to(p2.socketId).emit('battle:error', { message: 'Недостаточно вопросов' });
    return;
  }

  const doc = await MathBattle.create({
    players: [
      { userId: p1.userId, name: p1.name, eloBefore: p1.elo },
      { userId: p2.userId, name: p2.name, eloBefore: p2.elo },
    ],
    questionIds: sample.map((q) => q._id),
    status: 'active',
    startedAt: new Date(),
    target: TARGET,
  });

  const room = `battle:${doc._id}`;
  const sanitized = sample.map((q) => sanitizeForStudent(q, 'kk'));
  battles.set(String(doc._id), {
    questions: sample,
    sanitized,
    players: {
      [p1.userId]: { ...p1, score: 0, answered: 0 },
      [p2.userId]: { ...p2, score: 0, answered: 0 },
    },
    room,
    finished: false,
  });

  io.sockets.sockets.get(p1.socketId)?.join(room);
  io.sockets.sockets.get(p2.socketId)?.join(room);

  const payload = {
    battleId: String(doc._id),
    target: TARGET,
    total: sanitized.length,
    players: [
      { userId: p1.userId, name: p1.name },
      { userId: p2.userId, name: p2.name },
    ],
  };
  io.to(p1.socketId).emit('battle:start', { ...payload, question: sanitized[0], you: p1.userId });
  io.to(p2.socketId).emit('battle:start', { ...payload, question: sanitized[0], you: p2.userId });
  logger.debug({ battle: doc._id }, 'battle started');
}

async function finishBattle(io, battleId) {
  const b = battles.get(battleId);
  if (!b || b.finished) return;
  b.finished = true;

  const entries = Object.entries(b.players);
  let [winId] = entries.reduce((best, cur) => (cur[1].score > best[1].score ? cur : best));
  if (b.forfeitedBy) winId = entries.find(([id]) => id !== b.forfeitedBy)?.[0] ?? winId;
  const loseId = entries.find(([id]) => id !== winId)?.[0];

  const [winner, loser] = await Promise.all([User.findById(winId), User.findById(loseId)]);
  const doc = await MathBattle.findById(battleId);

  // ELO + XP wager.
  if (winner && loser) {
    const wExp = expectedScore(winner.elo, loser.elo);
    winner.elo = Math.round(winner.elo + ELO_K * (1 - wExp));
    loser.elo = Math.round(loser.elo + ELO_K * (0 - (1 - wExp)));
    winner.xp += doc.wager;
    loser.xp = Math.max(0, loser.xp - doc.wager);
    winner.battlesWon += 1;
    winner.battlesPlayed += 1;
    loser.battlesPlayed += 1;
    await Promise.all([winner.save(), loser.save()]);
  }

  doc.status = 'finished';
  doc.winnerId = winId;
  doc.finishedAt = new Date();
  doc.players = doc.players.map((p) => ({
    ...p.toObject(),
    score: b.players[String(p.userId)]?.score ?? 0,
    eloAfter: String(p.userId) === winId ? winner?.elo : loser?.elo,
  }));
  await doc.save();

  io.to(b.room).emit('battle:end', {
    winnerId: winId,
    scores: Object.fromEntries(entries.map(([id, p]) => [id, p.score])),
    wager: doc.wager,
  });
  battles.delete(battleId);
}

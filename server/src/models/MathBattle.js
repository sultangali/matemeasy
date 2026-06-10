import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    score: { type: Number, default: 0 }, // correct answers
    answered: { type: Number, default: 0 },
    eloBefore: Number,
    eloAfter: Number,
  },
  { _id: false },
);

const mathBattleSchema = new mongoose.Schema(
  {
    players: { type: [playerSchema], default: [] },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    wager: { type: Number, default: 20 }, // XP at stake
    status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
    winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    target: { type: Number, default: 7 }, // first to N correct
    startedAt: Date,
    finishedAt: Date,
  },
  { timestamps: true },
);

export const MathBattle = mongoose.model('MathBattle', mathBattleSchema);

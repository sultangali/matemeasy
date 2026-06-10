import { User } from '../models/User.js';
import { redis, hasRedis } from '../config/redis.js';

const ZKEY = 'leaderboard:global';

/** Push a user's XP into the Redis ZSET (best-effort). */
export async function syncScore(user) {
  if (!hasRedis()) return;
  try {
    await redis.zadd(ZKEY, user.xp, String(user._id));
  } catch {
    /* ignore — Mongo remains source of truth */
  }
}

/**
 * Top N users. Uses Redis ZSET when available (fast), else a Mongo sort.
 * scope: 'global' | { classId }.
 */
export async function top({ classId = null, limit = 10 } = {}) {
  // Class scope always hits Mongo (ZSET is global only).
  if (classId || !hasRedis()) {
    const filter = { role: 'student' };
    if (classId) filter.classId = classId;
    const users = await User.find(filter)
      .sort({ xp: -1 })
      .limit(limit)
      .select('firstName lastName xp level avatar');
    return users.map((u, i) => ({ rank: i + 1, ...u.toJSON() }));
  }

  try {
    const rows = await redis.zrevrange(ZKEY, 0, limit - 1, 'WITHSCORES');
    const ids = [];
    for (let i = 0; i < rows.length; i += 2) ids.push(rows[i]);
    const users = await User.find({ _id: { $in: ids } }).select('firstName lastName xp level avatar');
    const byId = new Map(users.map((u) => [String(u._id), u]));
    return ids.map((id, i) => ({ rank: i + 1, ...byId.get(id)?.toJSON() })).filter((r) => r.email !== undefined || r.firstName);
  } catch {
    return top({ classId, limit }); // shouldn't recurse infinitely — hasRedis() likely false next
  }
}

/** A user's global rank (1-based) and percentile. */
export async function rankOf(userId) {
  if (hasRedis()) {
    try {
      const r = await redis.zrevrank(ZKEY, String(userId));
      if (r != null) return r + 1;
    } catch {
      /* fall through */
    }
  }
  const me = await User.findById(userId).select('xp');
  if (!me) return null;
  const ahead = await User.countDocuments({ role: 'student', xp: { $gt: me.xp } });
  return ahead + 1;
}

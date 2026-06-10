import mongoose from 'mongoose';

/** Unlocked achievements per user (the catalog itself lives in code). */
const userAchievementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userAchievementSchema.index({ userId: 1, code: 1 }, { unique: true });

export const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);

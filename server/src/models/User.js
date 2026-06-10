import mongoose from 'mongoose';

export const ROLES = ['student', 'teacher', 'parent', 'admin'];
export const LOCALES = ['kk', 'ru', 'en'];

const streakSchema = new mongoose.Schema(
  {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastActive: { type: Date, default: null },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'student', index: true },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    locale: { type: String, enum: LOCALES, default: 'kk' },

    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null },
    parentOf: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    avatar: { type: String, default: null }, // dicebear seed or url
    xp: { type: Number, default: 0, index: true },
    level: { type: Number, default: 1 },
    streak: { type: streakSchema, default: () => ({}) },

    // Gamification counters (Phase 10/11).
    battlesWon: { type: Number, default: 0 },
    battlesPlayed: { type: Number, default: 0 },
    elo: { type: Number, default: 1000 },
    dailyCompleted: { type: Number, default: 0 },
    lastDailyAt: { type: Date, default: null },

    // Email verification / password reset
    emailVerified: { type: Boolean, default: false },
    verifyTokenHash: { type: String, select: false, default: null },
    resetTokenHash: { type: String, select: false, default: null },
    resetTokenExpires: { type: Date, select: false, default: null },

    // Refresh-token rotation: store hashes of currently-valid refresh tokens.
    refreshTokenHashes: { type: [String], select: false, default: [] },
  },
  { timestamps: true },
);

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

// Strip sensitive fields from any JSON serialization.
userSchema.set('toJSON', {
  virtuals: true,
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.verifyTokenHash;
    delete ret.resetTokenHash;
    delete ret.resetTokenExpires;
    delete ret.refreshTokenHashes;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);

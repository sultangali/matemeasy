import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  sha256,
  randomToken,
} from '../utils/tokens.js';
import { sendMail } from '../utils/mailer.js';
import { env } from '../config/env.js';

const RESET_TTL_MS = 1000 * 60 * 30; // 30 minutes
const clientUrl = env.CLIENT_ORIGIN.split(',')[0];

/** Issue an access token + a rotated refresh token, persisting the refresh hash. */
async function issueTokens(user) {
  const accessToken = signAccessToken(user);
  const { token: refreshToken } = signRefreshToken(user);
  // Keep the set of valid refresh hashes bounded (max 5 active sessions).
  const hashes = [...(user.refreshTokenHashes ?? []), sha256(refreshToken)].slice(-5);
  await User.updateOne({ _id: user._id }, { refreshTokenHashes: hashes });
  return { accessToken, refreshToken };
}

export async function register(input) {
  const existing = await User.findOne({ email: input.email });
  if (existing) throw ApiError.conflict('Email already registered');

  const passwordHash = await hashPassword(input.password);
  const verifyToken = randomToken();

  const user = await User.create({
    email: input.email,
    passwordHash,
    firstName: input.firstName,
    lastName: input.lastName,
    role: input.role,
    locale: input.locale,
    avatar: input.email, // dicebear seed; UI renders procedurally
    verifyTokenHash: sha256(verifyToken),
  });

  await sendMail({
    to: user.email,
    subject: 'MatemEasy — подтверждение почты',
    text: `Подтвердите почту: ${clientUrl}/auth/verify?token=${verifyToken}`,
  });

  const tokens = await issueTokens(user);
  return { user: user.toJSON(), ...tokens };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHashes');
  if (!user) throw ApiError.unauthorized('Invalid credentials');

  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok) throw ApiError.unauthorized('Invalid credentials');

  const tokens = await issueTokens(user);
  return { user: user.toJSON(), ...tokens };
}

export async function refresh(refreshToken) {
  if (!refreshToken) throw ApiError.unauthorized('Missing refresh token');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHashes');
  if (!user) throw ApiError.unauthorized('Invalid refresh token');

  const presented = sha256(refreshToken);
  if (!user.refreshTokenHashes?.includes(presented)) {
    // Token reuse / revoked — drop all sessions defensively.
    await User.updateOne({ _id: user._id }, { refreshTokenHashes: [] });
    throw ApiError.unauthorized('Refresh token revoked');
  }

  // Rotate: remove the used hash, then issue a fresh pair.
  user.refreshTokenHashes = user.refreshTokenHashes.filter((h) => h !== presented);
  const accessToken = signAccessToken(user);
  const { token: newRefresh } = signRefreshToken(user);
  user.refreshTokenHashes = [...user.refreshTokenHashes, sha256(newRefresh)].slice(-5);
  await user.save();

  return { user: user.toJSON(), accessToken, refreshToken: newRefresh };
}

export async function logout(refreshToken) {
  if (!refreshToken) return;
  try {
    const payload = verifyRefreshToken(refreshToken);
    await User.updateOne(
      { _id: payload.sub },
      { $pull: { refreshTokenHashes: sha256(refreshToken) } },
    );
  } catch {
    /* already invalid — nothing to revoke */
  }
}

export async function verifyEmail(token) {
  const user = await User.findOne({ verifyTokenHash: sha256(token) }).select('+verifyTokenHash');
  if (!user) throw ApiError.badRequest('Invalid or expired verification token');
  user.emailVerified = true;
  user.verifyTokenHash = null;
  await user.save();
  return { verified: true };
}

export async function forgotPassword(email) {
  const user = await User.findOne({ email });
  // Always succeed silently to avoid leaking which emails exist.
  if (!user) return;
  const token = randomToken();
  user.resetTokenHash = sha256(token);
  user.resetTokenExpires = new Date(Date.now() + RESET_TTL_MS);
  await user.save();
  await sendMail({
    to: user.email,
    subject: 'MatemEasy — сброс пароля',
    text: `Сбросьте пароль: ${clientUrl}/auth/reset?token=${token} (действует 30 минут)`,
  });
}

export async function resetPassword(token, password) {
  const user = await User.findOne({ resetTokenHash: sha256(token) }).select(
    '+resetTokenHash +resetTokenExpires',
  );
  if (!user || !user.resetTokenExpires || user.resetTokenExpires < new Date()) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }
  user.passwordHash = await hashPassword(password);
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  user.refreshTokenHashes = []; // force re-login everywhere
  await user.save();
  return { reset: true };
}

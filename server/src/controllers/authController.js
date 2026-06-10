import { asyncHandler } from '../utils/ApiError.js';
import * as authService from '../services/authService.js';
import { User } from '../models/User.js';
import { isProd } from '../config/env.js';

const REFRESH_COOKIE = 'refreshToken';
const ACCESS_COOKIE = 'accessToken';

const cookieBase = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'strict' : 'lax',
  path: '/',
};

function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie(ACCESS_COOKIE, accessToken, { ...cookieBase, maxAge: 15 * 60 * 1000 });
  res.cookie(REFRESH_COOKIE, refreshToken, { ...cookieBase, maxAge: 30 * 24 * 60 * 60 * 1000 });
}

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, cookieBase);
  res.clearCookie(REFRESH_COOKIE, cookieBase);
}

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  setAuthCookies(res, result);
  res.status(201).json({ user: result.user, accessToken: result.accessToken });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  setAuthCookies(res, result);
  res.json({ user: result.user, accessToken: result.accessToken });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken ?? req.body?.refreshToken;
  const result = await authService.refresh(token);
  setAuthCookies(res, result);
  res.json({ user: result.user, accessToken: result.accessToken });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.cookies?.refreshToken ?? req.body?.refreshToken);
  clearAuthCookies(res);
  res.json({ ok: true });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: user.toJSON() });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  res.json(await authService.verifyEmail(req.body.token));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  res.json({ ok: true }); // always ok — no email enumeration
});

export const resetPassword = asyncHandler(async (req, res) => {
  res.json(await authService.resetPassword(req.body.token, req.body.password));
});

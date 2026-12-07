import * as service from './auth.service.js';
import { env } from '../../config/env.js';
import { setAuthCookies, cookieOptions } from '../../utils/cookies.js';

export async function login(req, res, next) {
  try {
    const result = await service.login(req.body.identifier.trim(), req.body.password, req);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json({ success: true, message: 'Login successful', data: { user: result.user } });
  } catch (error) { next(error); }
}

export async function me(req, res) {
  res.json({ success: true, message: 'Current user', data: { user: service.sanitizeUser(req.user) } });
}

export async function refresh(req, res, next) {
  try {
    const result = await service.refresh(req.cookies[env.refreshCookieName]);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json({ success: true, message: 'Session refreshed', data: { user: result.user } });
  } catch (error) { next(error); }
}

export async function logout(req, res, next) {
  try {
    await service.logout(req.user.id, req.cookies[env.refreshCookieName], req);
    res.clearCookie(env.cookieName, cookieOptions(0));
    res.clearCookie(env.refreshCookieName, cookieOptions(0));
    res.clearCookie(env.csrfCookieName, { path: '/', sameSite: env.nodeEnv === 'production' ? 'none' : 'lax' });
    res.json({ success: true, message: 'Logout successful', data: {} });
  } catch (error) { next(error); }
}

export async function changePassword(req, res, next) {
  try {
    await service.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword);
    res.json({ success: true, message: 'Password changed successfully', data: {} });
  } catch (error) { next(error); }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await service.updateProfile(req.user.id, req.body);
    res.json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) { next(error); }
}

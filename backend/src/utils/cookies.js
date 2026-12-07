import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge,
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(env.cookieName, accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie(env.refreshCookieName, refreshToken, cookieOptions(7 * 24 * 60 * 60 * 1000));
  res.cookie(env.csrfCookieName, crypto.randomBytes(32).toString('hex'), {
    httpOnly: false,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

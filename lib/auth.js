import crypto from 'crypto';

export const DEFAULT_ADMIN_PASSWORD = 'YarnWhisper@2026';
export const ADMIN_COOKIE = 'yw_admin';

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
}

export function sessionToken() {
  return crypto.createHash('sha256').update('yw-session:' + adminPassword()).digest('hex');
}

export function isAdmin(req) {
  const cookie = req.headers.get('cookie') || '';
  const m = cookie.match(new RegExp(ADMIN_COOKIE + '=([^;]+)'));
  return !!m && m[1] === sessionToken();
}

export function webhookSecret(token) {
  return crypto.createHash('sha256').update('yw-hook:' + token).digest('hex').slice(0, 64);
}
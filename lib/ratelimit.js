// Basic in-memory sliding-window rate limit per IP + bucket.
// Note: serverless instances are short-lived, so this is per-instance spam
// protection (stops bursts from one client), not a global quota.
const hits = new Map();

export function rateLimit(req, bucket, max, windowMs) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const key = bucket + '|' + ip;
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return false;
  }
  arr.push(now);
  hits.set(key, arr);
  // Opportunistic cleanup so the map does not grow unbounded.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some(t => now - t < windowMs)) hits.delete(k);
  }
  return true;
}

export const tooMany = (msg = 'Too many requests — please wait a few minutes and try again.') =>
  Response.json({ error: msg }, { status: 429 });
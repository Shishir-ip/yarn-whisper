import { createClient } from '@supabase/supabase-js';

let client = null;
export function sb() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

export function dbReady() { return !!sb(); }

// Safe list helper — returns [] when DB not connected yet so the site still renders.
export async function dbList(table, { order = 'created_at', asc = false, filter } = {}) {
  const s = sb(); if (!s) return [];
  let q = s.from(table).select('*').order(order, { ascending: asc });
  if (filter) for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  const { data, error } = await q;
  if (error) { console.error(table, error.message); return []; }
  return data || [];
}

export async function getSettings() {
  const rows = await dbList('settings', { order: 'key' });
  const out = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function setSetting(key, value) {
  const s = sb(); if (!s) throw new Error('Database not connected');
  const { error } = await s.from('settings').upsert({ key, value }, { onConflict: 'key' });
  if (error) throw new Error(error.message);
}
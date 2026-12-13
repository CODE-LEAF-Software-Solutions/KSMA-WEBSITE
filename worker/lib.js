// Shared helpers for the KSMA Worker.
export const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
});
export const fail = (message, status = 400) => json({ error: message }, status);
export class HttpError extends Error { constructor(message, status = 400) { super(message); this.status = status; } }
export const bad = (message, status = 400) => { throw new HttpError(message, status); };

export const uuid = () => crypto.randomUUID();
export const enc = new TextEncoder();
export const hex = (buf) => [...new Uint8Array(buf)].map((n) => n.toString(16).padStart(2, "0")).join("");
export const sha256 = async (value) => hex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
export const normalizedPhone = (value) => String(value || "").replace(/\D/g, "").slice(-10);

// Login ids are either a 10-digit phone number or a KSMA number (used when a phone is shared by several members).
export function normalizeLoginId(value) {
  const raw = String(value || "").trim();
  if (/^[\d\s+\-()]+$/.test(raw) && raw.replace(/\D/g, "").length >= 10) return raw.replace(/\D/g, "").slice(-10);
  return raw.toUpperCase().replace(/\s+/g, "");
}

const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export function randomCode(length = 12) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}
export function tempPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const words = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  return [...bytes].map((b) => words[b % words.length]).join("");
}

// ---- Passwords (PBKDF2-SHA256). Cloudflare caps PBKDF2 at 100,000 iterations, so that is what we use.
// Format: pbkdf2$<iterations>$<saltHex>$<hashHex>. The older "salt:hash" (310,000) format is still verified for safety.
const ITERATIONS = 100000;
async function derive(password, salt, iterations) {
  const material = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, material, 256));
}
export async function passwordHash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${hex(salt)}$${await derive(password, salt, ITERATIONS)}`;
}
const fromHex = (h) => Uint8Array.from(h.match(/.{2}/g) || [], (b) => parseInt(b, 16));
export async function passwordMatches(password, stored) {
  if (!stored) return false;
  let iterations = 310000, saltHex, expected;
  if (stored.startsWith("pbkdf2$")) { const p = stored.split("$"); iterations = Number(p[1]); saltHex = p[2]; expected = p[3]; }
  else [saltHex, expected] = stored.split(":");
  if (!saltHex || !expected) return false;
  const actual = await derive(password, fromHex(saltHex), iterations);
  let diff = actual.length ^ expected.length;                       // constant-time compare
  for (let i = 0; i < Math.min(actual.length, expected.length); i++) diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
export function checkPasswordStrength(pw) {
  if (typeof pw !== "string" || pw.length < 10) bad("Password must be at least 10 characters.");
  if (pw.length > 128) bad("Password is too long.");
}

// ---- Dates (India Standard Time, date-only)
export const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
export function addYears(dateStr, years) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y + years, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) dt.setUTCDate(0);                 // 29 Feb -> 28 Feb
  return dt.toISOString().slice(0, 10);
}
export const addDays = (dateStr, days) => new Date(Date.parse(`${dateStr}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

// ---- Cookies & sessions
export function cookieValue(request, key) {
  return (request.headers.get("Cookie") || "").split(";").map((s) => s.trim()).find((s) => s.startsWith(`${key}=`))?.slice(key.length + 1);
}
export function sessionCookie(request, token, ttl) {
  const secure = new URL(request.url).protocol === "https:" ? " Secure;" : "";
  return `ksma_session=${token}; HttpOnly;${secure} SameSite=Lax; Path=/; Max-Age=${ttl}`;
}
export async function createSession(request, env, accountId) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const ttl = Math.min(Number(env.SESSION_TTL_SECONDS || 604800), 604800);
  const expires = new Date(Date.now() + ttl * 1000).toISOString().slice(0, 19).replace("T", " ");
  await env.DB.prepare("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)").bind(await sha256(token), accountId, expires).run();
  return { cookie: sessionCookie(request, token, ttl) };
}
export async function auth(request, env) {
  const token = cookieValue(request, "ksma_session");
  if (!token) return null;
  return env.DB.prepare(`SELECT a.id, a.member_id, a.login_id, a.role, a.district, a.meghala, a.display_name, a.must_change_password, a.link_group
    FROM sessions s JOIN accounts a ON a.id=s.account_id
    WHERE s.token_hash=? AND s.expires_at > datetime('now') AND a.is_active=1`).bind(await sha256(token)).first();
}

// ---- Roles & scope
export const COMMITTEE_ROLES = ["meghala", "district", "state", "admin"];
export const isCommittee = (a) => !!a && COMMITTEE_ROLES.includes(a.role);
export const isTop = (a) => !!a && (a.role === "admin" || a.role === "state");
export function canSee(actor, m) {
  if (!actor) return false;
  if (isTop(actor)) return true;
  if (actor.role === "district") return actor.district === m.district;
  if (actor.role === "meghala") return actor.district === m.district && actor.meghala === m.meghala;
  return actor.member_id === m.id;
}
// SQL scope fragment for a table with district/meghala columns.
export function scopeSql(actor, alias = "") {
  const p = alias ? `${alias}.` : "";
  if (isTop(actor)) return { sql: "", params: [] };
  if (actor.role === "district") return { sql: `${p}district=?`, params: [actor.district] };
  if (actor.role === "meghala") return { sql: `${p}district=? AND ${p}meghala=?`, params: [actor.district, actor.meghala] };
  return { sql: "1=0", params: [] };
}
export function requireRole(actor, roles, message = "You do not have permission for this action.") {
  if (!actor) bad("Sign in to continue.", 401);
  if (!roles.includes(actor.role)) bad(message, 403);
}

// ---- Misc data helpers
export async function readBody(request) { try { return await request.json(); } catch { return null; } }
export async function audit(env, actor, action, type, id, details = null) {
  await env.DB.prepare("INSERT INTO audit_log(actor_account_id,action,object_type,object_id,details_json) VALUES(?,?,?,?,?)")
    .bind(actor?.id || null, action, type, id || null, details ? JSON.stringify(details) : null).run();
}
export async function getSettings(env) {
  const rows = (await env.DB.prepare("SELECT key,value FROM settings").all()).results;
  const s = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...s, fee_paise: Number(s.fee_paise || 100000), validity_years: Number(s.validity_years || 2), due_warning_days: Number(s.due_warning_days || 60), registration_open: s.registration_open !== "0" };
}
export async function nextCounter(env, key, seed = 0) {
  const row = await env.DB.prepare(`INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=CAST(value AS INTEGER)+1, updated_at=datetime('now') RETURNING value`).bind(key, String(seed + 1)).first();
  return Number(row.value);
}
export const csvCell = (v) => { const s = v == null ? "" : String(v); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (rows) => "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
export const clean = (v, max = 500) => { const s = String(v ?? "").trim(); return s ? s.slice(0, max) : null; };

// ---- Rate limiting. Only FAILURES count for sign-in, and successful sign-in clears the counter, so a shared
// committee Wi-Fi is not locked out, and an attacker locks only their own address + that account, never the victim everywhere.
export const clientIp = (request) => request.headers.get("CF-Connecting-IP") || "unknown";
export async function limitBlocked(env, key, maximum, windowMinutes) {
  const k = await sha256(key);
  const row = await env.DB.prepare("SELECT attempts, window_start < datetime('now', ?) AS stale FROM rate_limits WHERE key_hash=?").bind(`-${windowMinutes} minutes`, k).first();
  return !!row && !row.stale && Number(row.attempts) >= maximum;
}
export async function limitHit(env, key, windowMinutes) {
  const k = await sha256(key);
  await env.DB.prepare(`INSERT INTO rate_limits(key_hash,attempts,window_start) VALUES(?,1,datetime('now'))
    ON CONFLICT(key_hash) DO UPDATE SET attempts=CASE WHEN window_start < datetime('now', ?) THEN 1 ELSE attempts+1 END,
    window_start=CASE WHEN window_start < datetime('now', ?) THEN datetime('now') ELSE window_start END`).bind(k, `-${windowMinutes} minutes`, `-${windowMinutes} minutes`).run();
}
export async function limitClear(env, key) { await env.DB.prepare("DELETE FROM rate_limits WHERE key_hash=?").bind(await sha256(key)).run(); }

export const STAGE_NEXT = { pending_meghala: "pending_district", pending_district: "pending_state", pending_state: "fee_pending" };
export const PENDING = ["pending_meghala", "pending_district", "pending_state"];

// Public/own representation of a membership.
export function membershipState(m, today = todayIST(), warnDays = 60) {
  if (m.status !== "active") return m.status;
  if (!m.subscription_expiry) return "unconfirmed";
  if (m.subscription_expiry < today) return "expired";
  const soon = new Date(Date.parse(`${today}T00:00:00Z`) + warnDays * 86400000).toISOString().slice(0, 10);
  return m.subscription_expiry <= soon ? "expiring" : "active";
}

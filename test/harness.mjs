// Local test harness: emulates Cloudflare D1 + R2 with node:sqlite so the real Worker code can be exercised without Cloudflare.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

export function makeEnv(extra = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  for (const f of readdirSync(new URL("../migrations/", import.meta.url)).sort()) db.exec(readFileSync(new URL(`../migrations/${f}`, import.meta.url), "utf8"));
  const norm = (a) => a.map((v) => (v === undefined ? null : v));
  const stmt = (sql) => {
    let args = [];
    const s = { bind(...a) { args = norm(a); return s; },
      async first() { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
      async all() { return { results: db.prepare(sql).all(...args).map((r) => ({ ...r })) }; },
      async run() { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
      _exec() { return db.prepare(sql).run(...args); } };
    return s;
  };
  const files = new Map();
  return {
    db,
    DB: { prepare: stmt, async batch(list) { db.exec("BEGIN"); try { const out = []; for (const s of list) out.push(await s.run()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; } } },
    MEMBER_FILES: { async put(k, v, o) { files.set(k, { body: v, httpMetadata: o?.httpMetadata }); }, async get(k) { return files.get(k) || null; }, async delete(k) { files.delete(k); } },
    ASSETS: { fetch: async () => new Response("asset", { status: 200 }) },
    BOOTSTRAP_TOKEN: "test-bootstrap-token", SESSION_TTL_SECONDS: "604800", ...extra,
  };
}

export class Client {
  constructor(worker, env, ip = "1.1.1.1") { this.worker = worker; this.env = env; this.cookie = ""; this.ip = ip; }
  async req(method, path, body, headers = {}) {
    const isRaw = body instanceof Uint8Array;
    const r = new Request(`https://ksma.test${path}`, { method, headers: { cookie: this.cookie, "cf-connecting-ip": this.ip, ...(body && !isRaw ? { "content-type": "application/json" } : {}), ...headers }, body: body == null ? undefined : isRaw ? body : JSON.stringify(body) });
    const res = await this.worker.fetch(r, this.env);
    const sc = res.headers.get("set-cookie");
    if (sc) { const v = sc.split(";")[0]; this.cookie = v.endsWith("=") ? "" : v; }
    const text = await res.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data };
  }
  get(p) { return this.req("GET", p); } post(p, b = {}) { return this.req("POST", p, b); } patch(p, b) { return this.req("PATCH", p, b); } put(p, b) { return this.req("PUT", p, b); } del(p) { return this.req("DELETE", p); }
}

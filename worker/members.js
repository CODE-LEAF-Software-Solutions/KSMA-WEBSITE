import {
  addDays, addYears, audit, bad, canSee, checkPasswordStrength, clean, getSettings, isCommittee, isTop, json, membershipState, nextCounter,
  normalizedPhone, passwordHash, passwordMatches, PENDING, randomCode, requireRole, scopeSql, STAGE_NEXT, tempPassword, todayIST, toCsv, uuid,
  createSession,
} from "./lib.js";
import { buildUser } from "./public.js";

const LIST_COLS = "m.id,m.ksma_no,m.full_name,m.business_name,m.business_type,m.phone,m.email,m.district,m.meghala,m.status,m.status_note,m.subscription_status,m.subscription_expiry,m.photo_key,m.source,m.registered_at,m.assisted_by,a.role AS account_role,a.district AS account_district,a.meghala AS account_meghala";
const like = (s) => `%${String(s).replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

async function listMembers(actor, url, env) {
  const s = await getSettings(env);
  const today = todayIST(); const soon = addDays(today, s.due_warning_days);
  const where = []; const params = [];
  const scope = scopeSql(actor, "m");
  if (scope.sql) { where.push(scope.sql); params.push(...scope.params); }
  const q = (url.searchParams.get("q") || "").trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    const parts = ["m.full_name LIKE ? ESCAPE '\\'", "m.business_name LIKE ? ESCAPE '\\'", "m.ksma_no LIKE ? ESCAPE '\\'"]; const vals = [like(q), like(q), like(q)];
    if (digits.length >= 3) { parts.push("m.phone_normalized LIKE ? ESCAPE '\\'"); vals.push(like(digits)); }
    where.push(`(${parts.join(" OR ")})`); params.push(...vals);
  }
  for (const [param, col] of [["status", "m.status"], ["district", "m.district"], ["meghala", "m.meghala"], ["source", "m.source"]]) {
    const v = url.searchParams.get(param); if (v) { where.push(`${col}=?`); params.push(v); }
  }
  const roleFilter = url.searchParams.get("role");
  if (roleFilter === "committee") where.push("a.role IN ('meghala','district','state','admin')");
  else if (["member", "meghala", "district", "state", "admin"].includes(roleFilter)) { where.push("a.role=?"); params.push(roleFilter); }
  const ms = url.searchParams.get("ms");
  if (ms === "unconfirmed") where.push("m.status='active' AND m.subscription_expiry IS NULL");
  else if (ms === "expired") { where.push("m.status='active' AND m.subscription_expiry < ?"); params.push(today); }
  else if (ms === "expiring") { where.push("m.status='active' AND m.subscription_expiry >= ? AND m.subscription_expiry <= ?"); params.push(today, soon); }
  else if (ms === "valid") { where.push("m.status='active' AND m.subscription_expiry > ?"); params.push(soon); }
  if (url.searchParams.get("due") === "1") { where.push("m.status='active' AND m.subscription_expiry IS NOT NULL AND m.subscription_expiry <= ?"); params.push(soon); }
  if (url.searchParams.get("nophoto") === "1") where.push("m.photo_key IS NULL");
  const sort = { name: "m.full_name", expiry: "m.subscription_expiry IS NULL, m.subscription_expiry", recent: "m.created_at DESC", no: "CAST(m.ksma_no AS INTEGER)" }[url.searchParams.get("sort")] || "m.full_name";
  return { where: where.length ? `WHERE ${where.join(" AND ")}` : "", params, sort, s, today };
}
const dto = (m, s, today) => ({ ...m, membership_state: membershipState(m, today, s.due_warning_days) });

async function assertChapter(env, district, meghala) {
  const c = await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND is_active=1 AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(district, meghala).first();
  if (!c) bad("Choose a recognized district and Meghala.");
  return c;
}
async function getMember(env, actor, id) {
  const m = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(id).first();
  if (!m) bad("Member not found.", 404);
  if (!canSee(actor, m)) bad("This member is outside your assigned area.", 403);
  return m;
}
async function loginIdFor(env, m) {
  const phone = m.phone_normalized;
  const phoneShared = phone ? (await env.DB.prepare("SELECT COUNT(*) AS n FROM members WHERE phone_normalized=?").bind(phone).first()).n > 1 : true;
  const phoneTaken = phone ? await env.DB.prepare("SELECT 1 FROM accounts WHERE login_id=?").bind(phone).first() : true;
  if (phone && !phoneShared && !phoneTaken) return phone;
  const no = (m.ksma_no || "").toUpperCase().replace(/\s+/g, "");
  if (no && !(await env.DB.prepare("SELECT 1 FROM accounts WHERE login_id=?").bind(no).first())) return no;
  bad("This member has a shared phone number and no KSMA number, so a login cannot be created yet.", 409);
}
async function createMemberAccount(env, actor, m, password) {
  if (await env.DB.prepare("SELECT 1 FROM accounts WHERE member_id=?").bind(m.id).first()) bad("This member already has a login.", 409);
  const loginId = await loginIdFor(env, m);
  const id = uuid();
  await env.DB.prepare("INSERT INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name,must_change_password) VALUES(?,?,?,?,'member',?,?,?,1)")
    .bind(id, m.id, loginId, await passwordHash(password), m.district, m.meghala, m.full_name).run();
  await audit(env, actor, "member_login_created", "account", id, { memberId: m.id, loginId });
  return { loginId };
}
async function putPhoto(env, request, memberId) {
  const type = (request.headers.get("content-type") || "").split(";")[0];
  if (!/^image\/(jpeg|png|webp)$/.test(type)) bad("Choose a JPG, PNG, or WebP image.");
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength < 1 || buffer.byteLength > 5 * 1024 * 1024) bad("The image must be smaller than 5 MB.");
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
  const key = `members/${memberId}/avatar-${uuid()}.${ext}`;
  const old = await env.DB.prepare("SELECT photo_key FROM members WHERE id=?").bind(memberId).first();
  await env.MEMBER_FILES.put(key, buffer, { httpMetadata: { contentType: type } });
  await env.DB.prepare("UPDATE members SET photo_key=?,updated_at=datetime('now') WHERE id=?").bind(key, memberId).run();
  if (old?.photo_key) await env.MEMBER_FILES.delete(old.photo_key).catch(() => {});
  return key;
}

// ---- Payments: activation (new member) or renewal (extends from whichever is later: today or current expiry)
export async function applyVerifiedPayment(env, payment, member, actor) {
  // Atomic claim: only ONE request can move a payment out of pending/submitted. Others get the stored result.
  // (verified_at doubles as the claim marker; a claim older than 2 minutes is treated as a crashed attempt and may be retaken.)
  const claim = await env.DB.prepare(`UPDATE payments SET verified_at=datetime('now'),verified_by=? WHERE id=? AND status IN ('pending','submitted') AND (verified_at IS NULL OR verified_at < datetime('now','-2 minutes'))`).bind(actor?.id || null, payment.id).run();
  if (!claim.meta.changes) {
    const done = await env.DB.prepare("SELECT status,receipt_no,valid_to FROM payments WHERE id=?").bind(payment.id).first();
    if (done?.status === "verified") { const m = await env.DB.prepare("SELECT ksma_no FROM members WHERE id=?").bind(member.id).first(); return { receipt: done.receipt_no, valid_to: done.valid_to, ksma_no: m?.ksma_no, repeated: true }; }
    bad("This payment is already being processed. Refresh in a moment.", 409);
  }
  const fresh = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(member.id).first();
  const s = await getSettings(env);
  const today = todayIST();
  const from = payment.kind === "renewal" && fresh.subscription_expiry && fresh.subscription_expiry >= today ? fresh.subscription_expiry : today;
  const to = addYears(from, s.validity_years);
  let ksmaNo = fresh.ksma_no;
  if (!ksmaNo) {
    const existing = (await env.DB.prepare("SELECT ksma_no FROM members WHERE ksma_no IS NOT NULL").all()).results;
    const max = existing.reduce((a, r) => { const d = String(r.ksma_no).match(/(\d+)\s*$/); return d ? Math.max(a, Number(d[1])) : a; }, 0);
    ksmaNo = `${s.ksma_prefix || ""}${String(await nextCounter(env, "ksma_seq", max)).padStart(6, "0")}`;
  }
  const receipt = `KSMA-R-${new Date().getUTCFullYear()}-${String(await nextCounter(env, "receipt_seq")).padStart(5, "0")}`;
  await env.DB.batch([
    env.DB.prepare("UPDATE payments SET status='verified',receipt_no=?,valid_from=?,valid_to=? WHERE id=?").bind(receipt, from, to, payment.id),
    env.DB.prepare("UPDATE members SET status='active',subscription_status='active',subscription_expiry=?,ksma_no=?,status_note=NULL,updated_at=datetime('now') WHERE id=?").bind(to, ksmaNo, member.id),
  ]);
  await audit(env, actor, "payment_verified", "payment", payment.id, { memberId: member.id, receipt, validTo: to, ksmaNo });
  return { receipt, valid_to: to, ksma_no: ksmaNo };
}
const hmacHex = async (secret, data) => {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)))].map((b) => b.toString(16).padStart(2, "0")).join("");
};
async function payableKind(env, member) {
  const s = await getSettings(env);
  if (member.status === "fee_pending") return "new";
  const st = membershipState(member, todayIST(), s.due_warning_days);
  if (["unconfirmed", "expiring", "expired"].includes(st)) return "renewal";
  bad("No payment is due for this membership right now.", 409);
}

// Confirms a Razorpay payment directly with Razorpay (order, amount, currency, captured) and activates once, idempotently.
async function settleRazorpay(env, p, razorpayPaymentId, actor) {
  const m = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(p.member_id).first();
  if (p.status === "verified") return applyVerifiedPayment(env, p, m, actor);     // repeat call: returns the stored result
  if (p.status !== "pending") bad("This payment is not awaiting confirmation.", 409);
  const rzAuth = { authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}` };
  const orderId = p.reference.split("/")[0];
  const fetchPayment = async () => { const r = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`, { headers: rzAuth }); if (!r.ok) bad("Razorpay could not confirm this payment.", 502); return r.json(); };
  let rp = await fetchPayment();
  if (rp.status === "authorized") {
    const cap = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(rp.id)}/capture`, { method: "POST", headers: { ...rzAuth, "content-type": "application/json" }, body: JSON.stringify({ amount: p.amount_paise, currency: "INR" }) });
    if (!cap.ok) bad("The payment could not be captured.", 502);
    rp = await fetchPayment();
  }
  if (rp.order_id !== orderId || rp.amount !== p.amount_paise || rp.currency !== "INR" || rp.status !== "captured") {
    await env.DB.prepare("UPDATE payments SET status='failed',note=? WHERE id=? AND status='pending'").bind(`Razorpay mismatch: status=${rp.status} amount=${rp.amount}`, p.id).run();
    await audit(env, actor, "payment_failed", "payment", p.id, { status: rp.status, amount: rp.amount });
    bad("This payment was not completed. No membership was activated.", 402);
  }
  await env.DB.prepare("UPDATE payments SET reference=? WHERE id=? AND status='pending'").bind(`${orderId}/${razorpayPaymentId}`, p.id).run();
  return applyVerifiedPayment(env, { ...p }, m, actor);
}

export const memberRoutes = [
  ["GET", "/api/auth/me", async ({ env, actor }) => json({ user: actor ? await buildUser(env, actor) : null })],

  ["POST", "/api/auth/password", async ({ env, actor, body, request }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const data = await body();
    const row = await env.DB.prepare("SELECT password_hash FROM accounts WHERE id=?").bind(actor.id).first();
    if (!await passwordMatches(String(data?.current || ""), row.password_hash)) bad("Your current password is incorrect.", 403);
    checkPasswordStrength(data?.next);
    if (data.next === data.current) bad("Choose a new password different from the current one.");
    await env.DB.batch([
      env.DB.prepare("UPDATE accounts SET password_hash=?,must_change_password=0 WHERE id=?").bind(await passwordHash(data.next), actor.id),
      env.DB.prepare("UPDATE default_committee_accounts SET initial_password=NULL,password_changed_at=datetime('now') WHERE account_id=?").bind(actor.id),
      env.DB.prepare("DELETE FROM sessions WHERE account_id=?").bind(actor.id),
    ]);
    await audit(env, actor, "password_changed", "account", actor.id);
    const session = await createSession(request, env, actor.id);
    return json({ ok: true }, 200, { "set-cookie": session.cookie });
  }],

  ["POST", "/api/auth/switch", async ({ env, actor, body, request }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const data = await body();
    const target = await env.DB.prepare("SELECT * FROM accounts WHERE id=? AND is_active=1").bind(String(data?.accountId || "")).first();
    if (!target || !actor.link_group || target.link_group !== actor.link_group) bad("That account is not linked to yours.", 403);
    const session = await createSession(request, env, target.id);
    await audit(env, actor, "account_switched", "account", target.id);
    return json({ ok: true, user: await buildUser(env, target) }, 200, { "set-cookie": session.cookie });
  }],

  ["GET", "/api/members", async ({ env, actor, url }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const f = await listMembers(actor, url, env);
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const size = Math.min(100, Math.max(5, Number(url.searchParams.get("pageSize") || 25)));
    const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM members m LEFT JOIN accounts a ON a.member_id=m.id ${f.where}`).bind(...f.params).first()).n;
    const rows = (await env.DB.prepare(`SELECT ${LIST_COLS} FROM members m LEFT JOIN accounts a ON a.member_id=m.id ${f.where} ORDER BY ${f.sort}, m.id LIMIT ? OFFSET ?`).bind(...f.params, size, (page - 1) * size).all()).results;
    return json({ members: rows.map((m) => dto(m, f.s, f.today)), total, page, pageSize: size, pages: Math.max(1, Math.ceil(total / size)) });
  }],

  ["GET", "/api/members/export", async ({ env, actor, url }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const f = await listMembers(actor, url, env);
    const rows = (await env.DB.prepare(`SELECT ${LIST_COLS} FROM members m LEFT JOIN accounts a ON a.member_id=m.id ${f.where} ORDER BY ${f.sort}, m.id LIMIT 10000`).bind(...f.params).all()).results;
    const header = ["KSMA No", "Name", "Business", "Phone", "Email", "District", "Meghala", "Status", "Membership", "Valid until", "Registered", "Source"];
    const csv = toCsv([header, ...rows.map((m) => { const d = dto(m, f.s, f.today); return [m.ksma_no, m.full_name, m.business_name, m.phone, m.email, m.district, m.meghala, m.status, d.membership_state, m.subscription_expiry, m.registered_at, m.source]; })]);
    await audit(env, actor, "members_exported", "member", null, { rows: rows.length, query: url.search });
    return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="ksma-members.csv"', "cache-control": "no-store" } });
  }],

  ["GET", "/api/stats", async ({ env, actor }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const s = await getSettings(env); const today = todayIST(); const soon = addDays(today, s.due_warning_days);
    const sc = scopeSql(actor); const w = sc.sql ? `WHERE ${sc.sql}` : ""; const and = sc.sql ? `AND ${sc.sql}` : "";
    const byStatus = (await env.DB.prepare(`SELECT status, COUNT(*) AS n FROM members ${w} GROUP BY status`).bind(...sc.params).all()).results;
    const sub = await env.DB.prepare(`SELECT
      SUM(CASE WHEN status='active' AND subscription_expiry IS NULL THEN 1 ELSE 0 END) AS unconfirmed,
      SUM(CASE WHEN status='active' AND subscription_expiry < ? THEN 1 ELSE 0 END) AS expired,
      SUM(CASE WHEN status='active' AND subscription_expiry >= ? AND subscription_expiry <= ? THEN 1 ELSE 0 END) AS expiring,
      SUM(CASE WHEN status='active' AND subscription_expiry > ? THEN 1 ELSE 0 END) AS valid,
      SUM(CASE WHEN photo_key IS NULL THEN 1 ELSE 0 END) AS no_photo FROM members ${w}`).bind(today, today, soon, soon, ...sc.params).first();
    const groupCol = actor.role === "meghala" ? null : actor.role === "district" ? "meghala" : "district";
    const groups = groupCol ? (await env.DB.prepare(`SELECT ${groupCol} AS name, COUNT(*) AS total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) AS active, SUM(CASE WHEN status IN ('pending_meghala','pending_district','pending_state') THEN 1 ELSE 0 END) AS pending FROM members ${w} GROUP BY ${groupCol} ORDER BY ${groupCol}`).bind(...sc.params).all()).results : [];
    const payScope = scopeSql(actor, "m");
    const paymentsAwaiting = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM payments p JOIN members m ON m.id=p.member_id WHERE p.status='submitted' ${payScope.sql ? "AND " + payScope.sql : ""}`).bind(...payScope.params).first()).n;
    const rem = scopeSql(actor, "m");
    const removalsOpen = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM removal_requests r JOIN members m ON m.id=r.member_id WHERE r.stage IN ('pending_district','pending_state') ${rem.sql ? "AND " + rem.sql : ""}`).bind(...rem.params).first()).n;
    const inq = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM inquiries WHERE status='new' ${and}`).bind(...sc.params).first()).n;
    const stage = { meghala: "pending_meghala", district: "pending_district", state: "pending_state" }[actor.role];
    return json({ byStatus, subscription: sub, groups, groupLabel: groupCol, paymentsAwaiting, removalsOpen, newEnquiries: inq,
      awaitingMyApproval: stage ? (byStatus.find((r) => r.status === stage)?.n || 0) : byStatus.filter((r) => PENDING.includes(r.status)).reduce((a, r) => a + r.n, 0), total: byStatus.reduce((a, r) => a + r.n, 0) });
  }],

  ["POST", "/api/members", async ({ env, actor, body }) => {      // assisted registration by a committee
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const data = await body(); const phone = normalizedPhone(data?.mobile);
    if (!data?.name?.trim() || phone.length !== 10) bad("Enter the member's name and a valid 10-digit phone.");
    const chapter = await assertChapter(env, data.district, data.meghala);
    if (actor.role === "district" && chapter.district !== actor.district) bad("You can register members only in your district.", 403);
    if (actor.role === "meghala" && (chapter.district !== actor.district || chapter.name !== actor.meghala)) bad("You can register members only in your Meghala.", 403);
    const dup = await env.DB.prepare("SELECT full_name,ksma_no FROM members WHERE phone_normalized=? LIMIT 3").bind(phone).all();
    if (dup.results.length && !data.allowSharedPhone) return json({ error: "This phone number is already used by another member. If it is a family or shared phone, tick 'shared phone' and submit again.", duplicates: dup.results.map((d) => ({ name: d.full_name, ksma_no: d.ksma_no })) }, 409);
    const status = { meghala: "pending_district", district: "pending_state" }[actor.role] || "fee_pending";
    const id = uuid();
    await env.DB.prepare(`INSERT INTO members(id,verify_code,full_name,business_name,business_type,date_of_birth,home_address,business_address,phone,phone_normalized,email,district,meghala,registered_at,status,source,assisted_by)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,date('now','+5 hours','+30 minutes'),?, 'assisted', ?)`)
      .bind(id, randomCode(12), clean(data.name, 120), clean(data.business, 160), clean(data.businessType, 40), clean(data.dateOfBirth, 10), clean(data.homeAddress, 400), clean(data.businessAddress, 400), String(data.mobile).trim().slice(0, 24), phone, clean(data.email, 160), chapter.district, chapter.name, status, actor.id).run();
    await env.DB.prepare("INSERT INTO approval_logs(member_id,stage,actor_account_id,action,note) VALUES(?,?,?,'approved','Assisted registration by committee')").bind(id, `pending_${actor.role === "admin" ? "state" : actor.role}`, actor.id).run();
    await audit(env, actor, "assisted_registration", "member", id);
    let login = null;
    if (data.createLogin && isTop(actor)) { const temp = tempPassword(); const m = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(id).first(); try { login = { ...(await createMemberAccount(env, actor, m, temp)), tempPassword: temp }; } catch (e) { login = { error: e.message }; } }
    return json({ ok: true, id, status, login }, 201);
  }],

  ["POST", "/api/members/accounts/bulk", async ({ env, actor, body }) => {    // create member logins in batches of 25
    requireRole(actor, ["state", "admin"], "Only Admin or State Admin can generate member login credentials.");
    const data = await body();
    const sc = scopeSql(actor, "m");
    const extra = []; const extraParams = [];
    if (data?.district) { extra.push("m.district=?"); extraParams.push(data.district); }
    if (data?.meghala) { extra.push("m.meghala=?"); extraParams.push(data.meghala); }
    const where = ["m.status='active'", "NOT EXISTS (SELECT 1 FROM accounts a WHERE a.member_id=m.id)", ...(sc.sql ? [sc.sql] : []), ...extra];
    const members = (await env.DB.prepare(`SELECT m.* FROM members m WHERE ${where.join(" AND ")} ORDER BY m.full_name LIMIT 25`).bind(...sc.params, ...extraParams).all()).results;
    const remaining = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM members m WHERE ${where.join(" AND ")}`).bind(...sc.params, ...extraParams).first()).n;
    const created = []; const skipped = [];
    for (const m of members) {
      const temp = tempPassword();
      try { const { loginId } = await createMemberAccount(env, actor, m, temp); created.push({ name: m.full_name, ksma_no: m.ksma_no, district: m.district, meghala: m.meghala, loginId, tempPassword: temp }); }
      catch (e) { skipped.push({ name: m.full_name, ksma_no: m.ksma_no, reason: e.message }); }
    }
    return json({ created, skipped, remaining: Math.max(0, remaining - created.length - skipped.length), note: skipped.length ? "Skipped members stay in the queue; handle them one by one." : "" });
  }],

  ["GET", "/api/members/:id", async ({ env, actor, params }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const m = await getMember(env, actor, params.id); const s = await getSettings(env);
    const logs = (await env.DB.prepare("SELECT l.stage,l.action,l.note,l.created_at,a.display_name,a.role FROM approval_logs l JOIN accounts a ON a.id=l.actor_account_id WHERE l.member_id=? ORDER BY l.id DESC LIMIT 30").bind(m.id).all()).results;
    const pays = (await env.DB.prepare("SELECT id,kind,amount_paise,mode,status,reference,receipt_no,valid_from,valid_to,created_at,verified_at FROM payments WHERE member_id=? ORDER BY created_at DESC LIMIT 20").bind(m.id).all()).results;
    const rawAccount = await env.DB.prepare("SELECT id,login_id,role,district,meghala,must_change_password,is_active,last_login_at FROM accounts WHERE member_id=?").bind(m.id).first();
    const account = rawAccount && isCommittee(actor)
      ? (isTop(actor) ? rawAccount : { id: rawAccount.id, login_id: null, role: rawAccount.role, district: rawAccount.district, meghala: rawAccount.meghala, must_change_password: null, is_active: rawAccount.is_active, last_login_at: rawAccount.last_login_at })
      : null;
    const own = actor.member_id === m.id;
    const { verify_code, ...rest } = m;
    return json({ member: dto(own ? m : rest, s, todayIST()), logs, payments: pays, account });
  }],

  ["PATCH", "/api/members/:id", async ({ env, actor, params, body }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const m = await getMember(env, actor, params.id); const data = (await body()) || {};
    const self = actor.role === "member";
    const nameLocked = self && !["application", "pending_meghala", "pending_district", "pending_state", "correction"].includes(m.status);
    const cols = {}; const top = isTop(actor);
    const set = (col, v, max) => { cols[col] = clean(v, max); };
    if (data.name !== undefined) {
      const n = clean(data.name, 120);
      if (!n) bad("Name cannot be empty.");
      if (n !== m.full_name) {
        if (nameLocked) bad("Your name is locked after approval. Ask your Meghala Committee to change it.", 403);
        cols.full_name = n;
      }
    }
    if (data.business !== undefined) set("business_name", data.business, 160);
    if (data.businessType !== undefined) set("business_type", data.businessType, 40);
    if (data.dateOfBirth !== undefined) set("date_of_birth", data.dateOfBirth, 10);
    if (data.homeAddress !== undefined) set("home_address", data.homeAddress, 400);
    if (data.businessAddress !== undefined) set("business_address", data.businessAddress, 400);
    if (data.email !== undefined) set("email", data.email, 160);
    if (!self && data.mobile !== undefined) { const p = normalizedPhone(data.mobile); if (p.length !== 10) bad("Enter a valid 10-digit phone."); cols.phone = String(data.mobile).trim().slice(0, 24); cols.phone_normalized = p; }
    if (top && data.district !== undefined && data.meghala !== undefined) { const c = await assertChapter(env, data.district, data.meghala); cols.district = c.district; cols.meghala = c.name; }
    if (top && data.subscriptionExpiry !== undefined) { if (data.subscriptionExpiry && !/^\d{4}-\d{2}-\d{2}$/.test(data.subscriptionExpiry)) bad("Use the date format YYYY-MM-DD."); cols.subscription_expiry = data.subscriptionExpiry || null; cols.subscription_status = data.subscriptionExpiry ? (data.subscriptionExpiry >= todayIST() ? "active" : "expired") : null; }
    if (actor.role === "admin" && data.ksmaNo !== undefined) cols.ksma_no = clean(data.ksmaNo, 32);
    const keys = Object.keys(cols);
    if (!keys.length) return json({ ok: true, changed: [] });
    const before = Object.fromEntries(keys.map((k) => [k, m[k]]));
    try { await env.DB.prepare(`UPDATE members SET ${keys.map((k) => `${k}=?`).join(",")},updated_at=datetime('now') WHERE id=?`).bind(...keys.map((k) => cols[k]), m.id).run(); }
    catch (e) { if (/UNIQUE/i.test(String(e.message))) bad("That KSMA number is already in use.", 409); throw e; }
    if (cols.district || cols.meghala) await env.DB.prepare("UPDATE accounts SET district=?,meghala=? WHERE member_id=? AND role='member'").bind(cols.district || m.district, cols.meghala || m.meghala, m.id).run();
    await audit(env, actor, "member_updated", "member", m.id, { before, after: cols });
    return json({ ok: true, changed: keys });
  }],

  ["POST", "/api/members/:id/decision", async ({ env, actor, params, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const m = await getMember(env, actor, params.id); const data = (await body()) || {};
    const action = data.action || (data.approved === true ? "approve" : data.approved === false ? "reject" : "");
    if (!PENDING.includes(m.status)) bad("This application is not awaiting approval.", 409);
    const mayAct = actor.role === "admin" || (actor.role === "meghala" && m.status === "pending_meghala") || (actor.role === "district" && m.status === "pending_district") || (actor.role === "state" && m.status === "pending_state");
    if (!mayAct) bad("Your role cannot decide this application at its current stage.", 403);
    const note = clean(data.note, 500);
    if (["reject", "correction"].includes(action) && (!note || note.length < 5)) bad(action === "reject" ? "Please give a reason for rejecting this application." : "Tell the member what needs to be corrected.");
    let next, logAction;
    if (action === "approve") { next = STAGE_NEXT[m.status]; logAction = "approved"; }
    else if (action === "reject") { next = "rejected"; logAction = "rejected"; }
    else if (action === "correction") { next = "correction"; logAction = "correction"; }
    else bad("Choose approve, reject or request correction.");
    await env.DB.batch([
      env.DB.prepare("UPDATE members SET status=?,status_note=?,updated_at=datetime('now') WHERE id=?").bind(next, action === "approve" ? null : note, m.id),
      env.DB.prepare("INSERT INTO approval_logs(member_id,stage,actor_account_id,action,note) VALUES(?,?,?,?,?)").bind(m.id, m.status, actor.id, logAction, note),
    ]);
    await audit(env, actor, `member_${logAction}`, "member", m.id, { from: m.status, to: next });
    return json({ ok: true, status: next });
  }],

  ["POST", "/api/members/:id/resubmit", async ({ env, actor, params }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    if (actor.member_id !== params.id) bad("You can only resubmit your own application.", 403);
    const m = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(params.id).first();
    if (m?.status !== "correction") bad("There is nothing to resubmit.", 409);
    const last = await env.DB.prepare("SELECT stage FROM approval_logs WHERE member_id=? AND action='correction' ORDER BY id DESC LIMIT 1").bind(m.id).first();
    const back = PENDING.includes(last?.stage) ? last.stage : "pending_meghala";
    await env.DB.batch([
      env.DB.prepare("UPDATE members SET status=?,status_note=NULL,updated_at=datetime('now') WHERE id=?").bind(back, m.id),
      env.DB.prepare("INSERT INTO approval_logs(member_id,stage,actor_account_id,action,note) VALUES(?,?,?,'resubmitted',NULL)").bind(m.id, back, actor.id),
    ]);
    await audit(env, actor, "application_resubmitted", "member", m.id);
    return json({ ok: true, status: back });
  }],

  ["POST", "/api/profile/photo", async ({ env, actor, request }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"], "Sign in to upload your profile photo.");
    if (!actor.member_id) bad("No member record is linked to this account.", 403);
    const key = await putPhoto(env, request, actor.member_id);
    await audit(env, actor, "profile_photo_updated", "member", actor.member_id);
    return json({ ok: true, photoUrl: `/api/files/${key}` });
  }],
  ["POST", "/api/members/:id/photo", async ({ env, actor, params, request }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const m = await getMember(env, actor, params.id);
    const key = await putPhoto(env, request, m.id);
    await audit(env, actor, "member_photo_updated", "member", m.id);
    return json({ ok: true, photoUrl: `/api/files/${key}` });
  }],

  ["POST", "/api/members/:id/account", async ({ env, actor, params, body }) => {
    requireRole(actor, ["state", "admin"], "Only Admin or State Admin can view or create login credentials.");
    const m = await getMember(env, actor, params.id);
    const data = (await body()) || {}; const temp = data.password ? String(data.password) : tempPassword();
    if (data.password) checkPasswordStrength(temp);
    const { loginId } = await createMemberAccount(env, actor, m, temp);
    return json({ ok: true, loginId, tempPassword: temp }, 201);
  }],
  ["POST", "/api/members/:id/reset-password", async ({ env, actor, params }) => {
    requireRole(actor, ["state", "admin"], "Only Admin or State Admin can reset login passwords.");
    const m = await getMember(env, actor, params.id);
    const acc = await env.DB.prepare("SELECT id,login_id FROM accounts WHERE member_id=?").bind(m.id).first();
    if (!acc) bad("This member has no login yet. Create one first.", 404);
    const temp = tempPassword();
    await env.DB.batch([
      env.DB.prepare("UPDATE accounts SET password_hash=?,must_change_password=1 WHERE id=?").bind(await passwordHash(temp), acc.id),
      env.DB.prepare("DELETE FROM sessions WHERE account_id=?").bind(acc.id),
    ]);
    await audit(env, actor, "password_reset", "account", acc.id, { memberId: m.id });
    return json({ ok: true, loginId: acc.login_id, tempPassword: temp });
  }],

  // ---- Payments
  ["GET", "/api/payments", async ({ env, actor, url }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const mine = actor.role === "member" || url.searchParams.get("mine") === "1";
    if (mine && !actor.member_id) return json({ payments: [] });
    const sc = mine ? { sql: "p.member_id=?", params: [actor.member_id] } : scopeSql(actor, "m");
    const where = []; const params = [...sc.params];
    if (sc.sql) where.push(sc.sql);
    if (url.searchParams.get("status")) { where.push("p.status=?"); params.push(url.searchParams.get("status")); }
    const rows = (await env.DB.prepare(`SELECT p.id,p.member_id,p.kind,p.amount_paise,p.mode,p.status,p.reference,p.note,p.receipt_no,p.valid_from,p.valid_to,p.created_at,p.verified_at,p.recorded_by,m.full_name,m.ksma_no,m.district,m.meghala,m.phone
      FROM payments p JOIN members m ON m.id=p.member_id ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY CASE p.status WHEN 'submitted' THEN 0 ELSE 1 END, p.created_at DESC LIMIT 200`).bind(...params).all()).results;
    return json({ payments: rows });
  }],

  ["POST", "/api/payments", async ({ env, actor, body }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const data = (await body()) || {};
    const selfMode = actor.role === "member" || !!data.selfSubmit;
    const memberId = selfMode ? actor.member_id : (data.memberId || actor.member_id);
    if (!memberId) bad("No member record found.", 404);
    const m = await getMember(env, actor, memberId);
    const kind = await payableKind(env, m);
    const modes = selfMode ? ["online", "upi", "bank_transfer"] : ["online", "upi", "bank_transfer", "cash"];
    if (!modes.includes(data.mode)) bad("Choose a valid payment mode.");
    const reference = clean(data.reference, 80);
    if (data.mode !== "cash" && (!reference || reference.length < 4)) bad("Enter the transaction / UTR reference number.");
    if (await env.DB.prepare("SELECT 1 FROM payments WHERE member_id=? AND status IN ('submitted')").bind(m.id).first()) bad("A payment for this member is already waiting for verification.", 409);
    const s = await getSettings(env); const id = uuid();
    await env.DB.prepare("INSERT INTO payments(id,member_id,kind,amount_paise,mode,status,reference,note,recorded_by) VALUES(?,?,?,?,?,'submitted',?,?,?)").bind(id, m.id, kind, s.fee_paise, data.mode, reference, clean(data.note, 300), actor.id).run();
    await audit(env, actor, "payment_submitted", "payment", id, { memberId: m.id, mode: data.mode });
    if (isCommittee(actor) && !selfMode && m.id !== actor.member_id) { // Meghala/Local, District, State & Admin verify member payments immediately
      const result = await applyVerifiedPayment(env, { id, kind }, m, actor);
      return json({ ok: true, id, status: "verified", ...result }, 201);
    }
    return json({ ok: true, id, status: "submitted" }, 201);
  }],

  // Optional online payments through Razorpay. Needs RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET secrets.
  ["POST", "/api/payments/razorpay/order", async ({ env, actor }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    if (!actor.member_id) bad("No member record is linked to this account.", 403);
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) bad("Online payment is not enabled yet. Use bank transfer / UPI and submit the reference.", 501);
    const m = await getMember(env, actor, actor.member_id); const kind = await payableKind(env, m); const s = await getSettings(env);
    const res = await fetch("https://api.razorpay.com/v1/orders", { method: "POST", headers: { "content-type": "application/json", authorization: `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}` }, body: JSON.stringify({ amount: s.fee_paise, currency: "INR", receipt: m.id.slice(0, 30) }) });
    const order = await res.json(); if (!res.ok) bad("The payment provider rejected the request.", 502);
    const id = uuid();
    await env.DB.prepare("INSERT INTO payments(id,member_id,kind,amount_paise,mode,status,reference,recorded_by) VALUES(?,?,?,?,'online','pending',?,?)").bind(id, m.id, kind, s.fee_paise, order.id, actor.id).run();
    return json({ paymentId: id, orderId: order.id, amount: s.fee_paise, keyId: env.RAZORPAY_KEY_ID });
  }],
  ["POST", "/api/payments/razorpay/verify", async ({ env, actor, body }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    if (!actor.member_id) bad("No member record is linked to this account.", 403);
    if (!env.RAZORPAY_KEY_SECRET) bad("Online payment is not enabled yet.", 501);
    const d = (await body()) || {};
    const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${d.razorpay_order_id}|${d.razorpay_payment_id}`);
    if (expected !== d.razorpay_signature) bad("The payment could not be verified.", 400);
    const p = await env.DB.prepare("SELECT * FROM payments WHERE (reference=? OR reference LIKE ?) AND member_id=? AND mode='online'").bind(String(d.razorpay_order_id || ""), `${String(d.razorpay_order_id || "")}/%`, actor.member_id).first();
    if (!p) bad("Payment not found.", 404);
    return json({ ok: true, status: "verified", ...(await settleRazorpay(env, p, String(d.razorpay_payment_id), actor)) });
  }],
  // Razorpay webhook: confirms payments even if the member closed the browser. Set RAZORPAY_WEBHOOK_SECRET and point
  // the Razorpay dashboard webhook (events: payment.captured, order.paid) at /api/payments/razorpay/webhook.
  ["POST", "/api/payments/razorpay/webhook", async ({ env, request }) => {
    if (!env.RAZORPAY_WEBHOOK_SECRET) bad("Webhook is not configured.", 501);
    const raw = await request.text();
    if ((await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, raw)) !== request.headers.get("x-razorpay-signature")) bad("Invalid signature.", 400);
    const event = JSON.parse(raw);
    const pay = event?.payload?.payment?.entity;
    if (!["payment.captured", "order.paid"].includes(event.event) || !pay?.order_id) return json({ ok: true, ignored: true });
    const p = await env.DB.prepare("SELECT * FROM payments WHERE (reference=? OR reference LIKE ?) AND mode='online'").bind(pay.order_id, `${pay.order_id}/%`).first();
    if (!p) return json({ ok: true, ignored: true });
    await settleRazorpay(env, p, pay.id, null);
    return json({ ok: true });
  }],

  ["POST", "/api/payments/:id/verify", async ({ env, actor, params, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"], "Committee or Admin access is required to verify payments.");
    const p = await env.DB.prepare("SELECT * FROM payments WHERE id=?").bind(params.id).first();
    if (!p) bad("Payment not found.", 404);
    const m = await getMember(env, actor, p.member_id);
    if (p.status === "verified") return json({ ok: true, status: "verified", ...(await applyVerifiedPayment(env, p, m, actor)) });
    if (p.status !== "submitted") bad("This payment is not awaiting verification.", 409);
    const data = (await body()) || {};
    if (data.approve === false) {
      const note = clean(data.note, 300); if (!note) bad("Give a reason for rejecting the payment.");
      await env.DB.prepare("UPDATE payments SET status='rejected',note=?,verified_by=?,verified_at=datetime('now') WHERE id=?").bind(note, actor.id, p.id).run();
      await audit(env, actor, "payment_rejected", "payment", p.id, { note });
      return json({ ok: true, status: "rejected" });
    }
    return json({ ok: true, status: "verified", ...(await applyVerifiedPayment(env, p, m, actor)) });
  }],

  // ---- Removals (temporary / permanent / restore): Meghala -> District -> State
  ["GET", "/api/removals", async ({ env, actor }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const sc = scopeSql(actor, "m");
    const rows = (await env.DB.prepare(`SELECT r.id,r.member_id,r.kind,r.reason,r.stage,r.decision_note,r.created_at,m.full_name,m.ksma_no,m.district,m.meghala,m.status AS member_status,a.display_name AS requested_by_name
      FROM removal_requests r JOIN members m ON m.id=r.member_id JOIN accounts a ON a.id=r.requested_by ${sc.sql ? "WHERE " + sc.sql : ""} ORDER BY CASE r.stage WHEN 'pending_district' THEN 0 WHEN 'pending_state' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 200`).bind(...sc.params).all()).results;
    return json({ removals: rows });
  }],
  ["POST", "/api/removals", async ({ env, actor, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const data = (await body()) || {}; const m = await getMember(env, actor, data.memberId);
    if (!["temporary", "permanent", "restore"].includes(data.kind)) bad("Choose temporary removal, permanent removal or restore.");
    const reason = clean(data.reason, 500); if (!reason || reason.length < 5) bad("A reason is required.");
    if (data.kind === "restore" ? !["suspended", "removed"].includes(m.status) : m.status !== "active") bad(data.kind === "restore" ? "Only suspended or removed members can be restored." : "Only active members can be removed.", 409);
    if (await env.DB.prepare("SELECT 1 FROM removal_requests WHERE member_id=? AND stage IN ('pending_district','pending_state')").bind(m.id).first()) bad("A request for this member is already open.", 409);
    const stage = actor.role === "meghala" ? "pending_district" : actor.role === "district" ? "pending_state" : "applied";
    const id = uuid();
    await env.DB.prepare("INSERT INTO removal_requests(id,member_id,kind,reason,requested_by,stage) VALUES(?,?,?,?,?,?)").bind(id, m.id, data.kind, reason, actor.id, stage).run();
    await audit(env, actor, "removal_requested", "member", m.id, { kind: data.kind, stage });
    if (stage === "applied") await applyRemoval(env, actor, id, m, data.kind, reason);
    return json({ ok: true, id, stage }, 201);
  }],
  ["POST", "/api/removals/:id/decision", async ({ env, actor, params, body }) => {
    requireRole(actor, ["district", "state", "admin"]);
    const r = await env.DB.prepare("SELECT * FROM removal_requests WHERE id=?").bind(params.id).first();
    if (!r) bad("Request not found.", 404);
    const m = await getMember(env, actor, r.member_id);
    const data = (await body()) || {};
    const mayAct = actor.role === "admin" || (actor.role === "district" && r.stage === "pending_district") || (actor.role === "state" && r.stage === "pending_state");
    if (!["pending_district", "pending_state"].includes(r.stage)) bad("This request is already closed.", 409);
    if (!mayAct) bad("Your role cannot decide this request at its current stage.", 403);
    const note = clean(data.note, 300);
    if (data.approve === false) {
      if (!note) bad("Give a reason for rejecting this request.");
      await env.DB.prepare("UPDATE removal_requests SET stage='rejected',decision_note=?,decided_by=?,updated_at=datetime('now') WHERE id=?").bind(note, actor.id, r.id).run();
      await audit(env, actor, "removal_rejected", "member", m.id, { note });
      return json({ ok: true, stage: "rejected" });
    }
    if (r.stage === "pending_district" && actor.role !== "admin") {
      await env.DB.prepare("UPDATE removal_requests SET stage='pending_state',decision_note=?,updated_at=datetime('now') WHERE id=?").bind(note, r.id).run();
      await audit(env, actor, "removal_forwarded", "member", m.id);
      return json({ ok: true, stage: "pending_state" });
    }
    await applyRemoval(env, actor, r.id, m, r.kind, r.reason, note);
    return json({ ok: true, stage: "applied" });
  }],

  ["GET", "/api/files/*", async ({ env, actor, url }) => {
    requireRole(actor, ["member", "meghala", "district", "state", "admin"]);
    const key = decodeURIComponent(url.pathname.slice("/api/files/".length));
    const m = await env.DB.prepare("SELECT id,district,meghala FROM members WHERE photo_key=?").bind(key).first();
    if (!m || !canSee(actor, m)) bad("You cannot access this file.", 403);
    const object = await env.MEMBER_FILES.get(key); if (!object) bad("File not found.", 404);
    return new Response(object.body, { headers: { "content-type": object.httpMetadata?.contentType || "application/octet-stream", "cache-control": "private, max-age=300", "x-content-type-options": "nosniff" } });
  }],
];

async function applyRemoval(env, actor, requestId, m, kind, reason, note = null) {
  const status = kind === "temporary" ? "suspended" : kind === "permanent" ? "removed" : "active";
  const action = kind === "restore" ? "reactivated" : kind === "temporary" ? "suspended" : "removed";
  await env.DB.batch([
    env.DB.prepare("UPDATE removal_requests SET stage='applied',decision_note=COALESCE(?,decision_note),decided_by=?,updated_at=datetime('now') WHERE id=?").bind(note, actor.id, requestId),
    env.DB.prepare("UPDATE members SET status=?,status_note=?,updated_at=datetime('now') WHERE id=?").bind(status, kind === "restore" ? null : reason, m.id),
    env.DB.prepare("INSERT INTO approval_logs(member_id,stage,actor_account_id,action,note) VALUES(?,?,?,?,?)").bind(m.id, m.status, actor.id, action, reason),
    env.DB.prepare("UPDATE accounts SET is_active=?" + (kind === "permanent" ? ",role='member'" : "") + " WHERE member_id=?").bind(kind === "permanent" ? 0 : 1, m.id),
  ]);
  await audit(env, actor, `member_${action}`, "member", m.id, { reason });
}

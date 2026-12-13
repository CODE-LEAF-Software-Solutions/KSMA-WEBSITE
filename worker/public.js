import {
  audit, bad, checkPasswordStrength, clean, clientIp, createSession, cookieValue, getSettings, json, limitBlocked, limitClear,
  limitHit, membershipState, normalizeLoginId, normalizedPhone, passwordHash, passwordMatches, randomCode, sha256, todayIST, uuid,
} from "./lib.js";

const MEMBER_COLS = "id,ksma_no,verify_code,full_name,business_name,business_type,date_of_birth,home_address,business_address,phone,email,district,meghala,status,status_note,subscription_status,subscription_expiry,photo_key,registered_at";

export async function buildUser(env, actor) {
  const member = actor.member_id ? await env.DB.prepare(`SELECT ${MEMBER_COLS} FROM members WHERE id=?`).bind(actor.member_id).first() : null;
  const settings = await getSettings(env);
  let linked = [];
  if (actor.link_group) linked = (await env.DB.prepare("SELECT id,role,district,meghala,display_name FROM accounts WHERE link_group=? AND is_active=1 AND id<>?").bind(actor.link_group, actor.id).all()).results;
  return {
    id: actor.id, loginId: actor.login_id, role: actor.role, district: actor.district, meghala: actor.meghala,
    displayName: actor.display_name, mustChangePassword: !!actor.must_change_password, linked,
    memberId: actor.member_id,
    member: member ? { ...member, membership_state: membershipState(member, todayIST(), settings.due_warning_days) } : null,
  };
}

const DUMMY_HASH = "pbkdf2$100000$00000000000000000000000000000000$0000000000000000000000000000000000000000000000000000000000000000";

export const publicRoutes = [
  ["GET", "/api/health", async () => json({ ok: true, service: "ksma", storage: "cloudflare-d1+r2" })],

  ["GET", "/api/site", async ({ env }) => {
    const rows = (await env.DB.prepare("SELECT key,value_json,updated_at FROM site_content").all()).results;
    const content = {}; let updated = "";
    for (const r of rows) { try { content[r.key] = JSON.parse(r.value_json); } catch { /* ignore a corrupt row */ } if (r.updated_at > updated) updated = r.updated_at; }
    const s = await getSettings(env);
    return json({ content, updatedAt: updated, settings: { fee_paise: s.fee_paise, validity_years: s.validity_years, registration_open: s.registration_open, online_payments: Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) } }, 200, { "cache-control": "public, max-age=30" });
  }],

  ["GET", "/api/chapters", async ({ env }) => {
    const result = await env.DB.prepare("SELECT district,name AS meghala FROM chapters WHERE level='meghala' AND is_active=1 ORDER BY district,name").all();
    return json({ chapters: result.results });
  }],

  ["GET", "/api/verify", async ({ request, env, url }) => {
    // QR codes carry a random code. The sequential KSMA number can no longer be used to look anyone up.
    const code = (url.searchParams.get("code") || "").trim().toLowerCase();
    if (!/^[a-z0-9]{8,32}$/.test(code)) return json({ error: "A valid verification code is required." }, 400);
    const ip = clientIp(request);
    if (await limitBlocked(env, `verify:${ip}`, 120, 15)) return json({ error: "Too many verification requests. Try again later." }, 429);
    await limitHit(env, `verify:${ip}`, 15);
    const m = await env.DB.prepare("SELECT ksma_no,full_name,business_name,district,meghala,status,subscription_status,subscription_expiry FROM members WHERE verify_code=?").bind(code).first();
    if (!m) return json({ error: "No matching membership record." }, 404);
    const s = await getSettings(env);
    const state = membershipState(m, todayIST(), s.due_warning_days);
    const valid = (state === "active" || state === "expiring") && m.subscription_status === "active";
    return json({ member: { ksma_no: m.ksma_no, full_name: m.full_name, business_name: m.business_name, district: m.district, meghala: m.meghala, state, valid, valid_until: valid ? m.subscription_expiry : null } });
  }],

  ["POST", "/api/setup/admin", async ({ env, body }) => {
    if (!env.BOOTSTRAP_TOKEN) bad("Administrator setup is disabled.", 404);
    const data = await body();
    if (!data?.token || data.token !== env.BOOTSTRAP_TOKEN) bad("Setup token is invalid.", 403);
    if (await env.DB.prepare("SELECT id FROM accounts WHERE role='admin' LIMIT 1").first()) bad("An administrator is already set up.", 409);
    if (normalizedPhone(data.mobile).length !== 10 || (data.password || "").length < 16) bad("Enter a valid phone and a password of at least 16 characters.");
    const id = uuid();
    await env.DB.prepare("INSERT INTO accounts(id,login_id,password_hash,role,display_name) VALUES(?,?,?,'admin',?)")
      .bind(id, normalizedPhone(data.mobile), await passwordHash(data.password), clean(data.name, 80) || "System administrator").run();
    await audit(env, { id }, "bootstrap_admin_created", "account", id);
    return json({ ok: true }, 201);
  }],

  ["POST", "/api/auth/register", async ({ request, env, body }) => {
    const settings = await getSettings(env);
    if (!settings.registration_open) bad("New registrations are currently closed. Please contact your Meghala Committee.", 403);
    const ip = clientIp(request);
    if (await limitBlocked(env, `register:${ip}`, 20, 60)) bad("Too many applications from this network. Try again later.", 429);
    const data = await body();
    const phone = normalizedPhone(data?.mobile);
    if (!data || !data.name?.trim() || phone.length !== 10 || !data.district || !data.meghala) bad("Enter your name, a valid 10-digit phone, district and Meghala.");
    checkPasswordStrength(data.password);
    const chapter = await env.DB.prepare("SELECT name,district FROM chapters WHERE level='meghala' AND is_active=1 AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(data.district, data.meghala).first();
    if (!chapter) bad("Choose a recognized district and Meghala.");
    if (await env.DB.prepare("SELECT id FROM members WHERE phone_normalized=? LIMIT 1").bind(phone).first())
      bad("This phone number already belongs to a KSMA record. Contact your Meghala Committee to get your login created.", 409);
    if (await env.DB.prepare("SELECT id FROM accounts WHERE login_id=?").bind(phone).first()) bad("An account already uses this phone number.", 409);
    await limitHit(env, `register:${ip}`, 60);
    const mid = uuid(); const aid = uuid(); const hash = await passwordHash(data.password);
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO members(id,verify_code,full_name,business_name,business_type,date_of_birth,home_address,business_address,phone,phone_normalized,email,district,meghala,registered_at,status,source)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,date('now','+5 hours','+30 minutes'),'pending_meghala','application')`)
        .bind(mid, randomCode(12), clean(data.name, 120), clean(data.business, 160), clean(data.businessType, 40), clean(data.dateOfBirth, 10), clean(data.homeAddress, 400), clean(data.businessAddress, 400), String(data.mobile).trim().slice(0, 24), phone, clean(data.email, 160), chapter.district, chapter.name),
      env.DB.prepare("INSERT INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name) VALUES(?,?,?,?,'member',?,?,?)").bind(aid, mid, phone, hash, chapter.district, chapter.name, clean(data.name, 120)),
    ]);
    await audit(env, { id: aid }, "application_submitted", "member", mid);
    const session = await createSession(request, env, aid);
    return json({ ok: true, reference: mid }, 201, { "set-cookie": session.cookie });
  }],

  ["POST", "/api/auth/login", async ({ request, env, body }) => {
    const data = await body();
    const loginId = normalizeLoginId(data?.mobile);
    if (!loginId || !data?.password) bad("Enter your phone number (or KSMA number) and password.");
    const ip = clientIp(request);
    const idKey = `login:${loginId}:${ip}`; const ipKey = `login-ip:${ip}`;
    if (await limitBlocked(env, idKey, 8, 15) || await limitBlocked(env, ipKey, 100, 15)) bad("Too many failed sign-in attempts. Try again in 15 minutes.", 429);
    const account = await env.DB.prepare("SELECT * FROM accounts WHERE login_id=? AND is_active=1").bind(loginId).first();
    const ok = await passwordMatches(String(data.password), account ? account.password_hash : DUMMY_HASH);
    if (!account || !ok) { await limitHit(env, idKey, 15); await limitHit(env, ipKey, 15); bad("Phone number or password is incorrect.", 401); }
    await limitClear(env, idKey);
    await env.DB.prepare("UPDATE accounts SET last_login_at=datetime('now') WHERE id=?").bind(account.id).run();
    const session = await createSession(request, env, account.id);
    const user = await buildUser(env, { ...account, login_id: account.login_id });
    return json({ ok: true, user }, 200, { "set-cookie": session.cookie });
  }],

  ["POST", "/api/auth/logout", async ({ request, env }) => {
    const token = cookieValue(request, "ksma_session");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
    const secure = new URL(request.url).protocol === "https:" ? " Secure;" : "";
    return json({ ok: true }, 200, { "set-cookie": `ksma_session=; HttpOnly;${secure} SameSite=Lax; Path=/; Max-Age=0` });
  }],

  ["GET", "/api/notices", async ({ env, url, actor }) => {
    const clauses = ["audience='public'"]; const values = [];
    if (actor) {
      if (["admin", "state"].includes(actor.role)) clauses.push("audience='members'");
      else { clauses.push("(audience='members' AND (level='state' OR (level='district' AND district=?) OR (level='meghala' AND district=? AND meghala=?)))"); values.push(actor.district, actor.district, actor.meghala); }
    }
    let sql = `SELECT id,title,summary,category,level,district,meghala,audience,is_important,created_at FROM notices WHERE (${clauses.join(" OR ")})`;
    if (url.searchParams.has("district")) { sql += " AND (level='state' OR district=?)"; values.push(url.searchParams.get("district")); }
    if (url.searchParams.has("meghala")) { sql += " AND (level IN ('state','district') OR meghala=?)"; values.push(url.searchParams.get("meghala")); }
    sql += " ORDER BY created_at DESC LIMIT 200";
    return json({ notices: (await env.DB.prepare(sql).bind(...values).all()).results });
  }],

  ["POST", "/api/inquiries", async ({ request, env, body }) => {
    const ip = clientIp(request);
    if (await limitBlocked(env, `inquiry:${ip}`, 15, 60)) bad("Too many enquiries from this network. Try again later.", 429);
    const data = await body(); const phone = normalizedPhone(data?.phone);
    if (!data?.name?.trim() || phone.length !== 10 || !data?.district || !data?.topic?.trim() || !data?.message?.trim() || data.message.length > 2000) bad("Please enter your name, 10-digit phone, district, topic, and a message under 2,000 characters.");
    const chapter = data.meghala
      ? await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(data.district, data.meghala).first()
      : await env.DB.prepare("SELECT district,name FROM chapters WHERE level='district' AND lower(district)=lower(?) LIMIT 1").bind(data.district).first();
    if (!chapter) bad("Choose a current KSMA district and Meghala.");
    await limitHit(env, `inquiry:${ip}`, 60);
    const id = uuid();
    await env.DB.prepare("INSERT INTO inquiries(id,full_name,phone,phone_normalized,district,meghala,topic,message) VALUES(?,?,?,?,?,?,?,?)")
      .bind(id, data.name.trim().slice(0, 120), String(data.phone).trim().slice(0, 24), phone, chapter.district, data.meghala ? chapter.name : null, data.topic.trim().slice(0, 120), data.message.trim().slice(0, 2000)).run();
    return json({ ok: true, reference: id }, 201);
  }],
];

// Public media (gallery photos etc. uploaded through the admin console)
export async function serveMedia(env, pathname) {
  const id = pathname.replace("/media/", "").replace(/\.[a-z0-9]+$/i, "");
  const row = await env.DB.prepare("SELECT r2_key,content_type FROM media WHERE id=?").bind(id).first();
  if (!row) return new Response("Not found", { status: 404 });
  const object = await env.MEMBER_FILES.get(row.r2_key);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, { headers: { "content-type": row.content_type, "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
}

import { audit, bad, clean, isTop, json, requireRole, scopeSql, uuid } from "./lib.js";

const own = (actor, n) => isTop(actor) || n.published_by === actor.id;

export const engageRoutes = [
  // ---- Notices
  ["POST", "/api/notices", async ({ env, actor, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"], "Committee access required.");
    const data = (await body()) || {};
    const title = clean(data.title, 160), summary = clean(data.summary, 4000);
    if (!title || !summary) bad("Title and summary are required.");
    let level = data.level || ({ district: "district", meghala: "meghala" })[actor.role] || "state";
    if (!["state", "district", "meghala"].includes(level)) bad("Choose a valid level.");
    if (actor.role === "district" && (level !== "district" || data.district !== actor.district)) bad("You can publish only for your district.", 403);
    if (actor.role === "meghala" && (level !== "meghala" || data.district !== actor.district || data.meghala !== actor.meghala)) bad("You can publish only for your Meghala.", 403);
    if (level !== "state" && !data.district) bad("Choose the district.");
    if (level === "meghala" && !data.meghala) bad("Choose the Meghala.");
    // Only State/Admin may put a notice on the public website. Local and district notices reach members only.
    const audience = isTop(actor) && data.audience === "public" ? "public" : "members";
    const id = uuid();
    await env.DB.prepare("INSERT INTO notices(id,title,summary,category,level,district,meghala,audience,is_important,published_by) VALUES(?,?,?,?,?,?,?,?,?,?)")
      .bind(id, title, summary, clean(data.category, 40) || "General", level, level === "state" ? null : data.district, level === "meghala" ? data.meghala : null, audience, data.important ? 1 : 0, actor.id).run();
    await audit(env, actor, "notice_published", "notice", id, { audience, level });
    return json({ ok: true, id }, 201);
  }],
  ["PATCH", "/api/notices/:id", async ({ env, actor, params, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const n = await env.DB.prepare("SELECT * FROM notices WHERE id=?").bind(params.id).first();
    if (!n) bad("Notice not found.", 404);
    if (!own(actor, n)) bad("You can edit only notices you published.", 403);
    const d = (await body()) || {};
    const audience = isTop(actor) && d.audience ? (d.audience === "public" ? "public" : "members") : n.audience;
    await env.DB.prepare("UPDATE notices SET title=?,summary=?,category=?,is_important=?,audience=?,updated_at=datetime('now') WHERE id=?")
      .bind(clean(d.title, 160) || n.title, clean(d.summary, 4000) || n.summary, clean(d.category, 40) || n.category, d.important === undefined ? n.is_important : d.important ? 1 : 0, audience, n.id).run();
    await audit(env, actor, "notice_updated", "notice", n.id);
    return json({ ok: true });
  }],
  ["DELETE", "/api/notices/:id", async ({ env, actor, params }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const n = await env.DB.prepare("SELECT * FROM notices WHERE id=?").bind(params.id).first();
    if (!n) bad("Notice not found.", 404);
    if (!own(actor, n)) bad("You can delete only notices you published.", 403);
    await env.DB.prepare("DELETE FROM notices WHERE id=?").bind(n.id).run();
    await audit(env, actor, "notice_deleted", "notice", n.id, { title: n.title });
    return json({ ok: true });
  }],

  // ---- Enquiries
  ["GET", "/api/inquiries", async ({ env, actor }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"], "Committee access required.");
    const sc = scopeSql(actor);
    const rows = (await env.DB.prepare(`SELECT id,full_name,phone,district,meghala,topic,message,status,created_at FROM inquiries ${sc.sql ? "WHERE " + sc.sql : ""} ORDER BY created_at DESC LIMIT 300`).bind(...sc.params).all()).results;
    return json({ inquiries: rows });
  }],
  ["PATCH", "/api/inquiries/:id", async ({ env, actor, params, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"], "Committee access required.");
    const data = (await body()) || {};
    if (!["new", "reviewed", "closed"].includes(data.status)) bad("Choose a valid enquiry status.");
    const sc = scopeSql(actor);
    const result = await env.DB.prepare(`UPDATE inquiries SET status=?,updated_at=datetime('now') WHERE id=? ${sc.sql ? "AND " + sc.sql : ""}`).bind(data.status, params.id, ...sc.params).run();
    if (!result.meta.changes) bad("Enquiry not found in your assigned area.", 404);
    await audit(env, actor, "inquiry_status_updated", "inquiry", params.id, { status: data.status });
    return json({ ok: true });
  }],

  // ---- Messages: State -> District -> Meghala, each level ticks "forwarded" so the State can track the chain
  ["GET", "/api/messages", async ({ env, actor }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    let inbox = [];
    if (actor.role === "district" || actor.role === "meghala") {
      const col = actor.role === "district" ? "r.target_level='district' AND r.district=?" : "r.target_level='meghala' AND r.district=? AND r.meghala=?";
      const vals = actor.role === "district" ? [actor.district] : [actor.district, actor.meghala];
      inbox = (await env.DB.prepare(`SELECT r.id AS recipient_id,r.forwarded,r.forwarded_at,m.id,m.subject,m.body,m.created_at,m.sender_role,m.sender_district FROM message_recipients r JOIN messages m ON m.id=r.message_id WHERE ${col} ORDER BY m.created_at DESC LIMIT 100`).bind(...vals).all()).results;
    }
    const sent = (await env.DB.prepare(`SELECT id,subject,body,created_at,parent_id FROM messages ${isTop(actor) ? "WHERE parent_id IS NULL" : "WHERE sender_account_id=?"} ORDER BY created_at DESC LIMIT 100`).bind(...(isTop(actor) ? [] : [actor.id])).all()).results;
    for (const m of sent) {
      m.recipients = (await env.DB.prepare("SELECT id,target_level,district,meghala,forwarded,forwarded_at FROM message_recipients WHERE message_id=? ORDER BY district,meghala").bind(m.id).all()).results;
      m.downstream = (await env.DB.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(r.forwarded),0) AS forwarded FROM message_recipients r JOIN messages c ON c.id=r.message_id WHERE c.parent_id=?`).bind(m.id).first());
    }
    return json({ inbox, sent });
  }],
  ["POST", "/api/messages", async ({ env, actor, body }) => {
    requireRole(actor, ["district", "state", "admin"], "Only State and District committees can send messages down the chain.");
    const d = (await body()) || {};
    const subject = clean(d.subject, 160), text = clean(d.body, 4000);
    if (!subject || !text) bad("Subject and message are required.");
    const targets = Array.isArray(d.recipients) ? d.recipients : [];
    if (!targets.length) bad("Choose at least one recipient.");
    const level = actor.role === "district" ? "meghala" : "district";
    const valid = [];
    for (const t of targets.slice(0, 200)) {
      if (level === "district") {
        const c = await env.DB.prepare("SELECT district FROM chapters WHERE level='district' AND district=?").bind(String(t.district || "")).first();
        if (c) valid.push({ district: c.district, meghala: null });
      } else {
        if (t.district !== actor.district) continue;
        const c = await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND district=? AND name=?").bind(actor.district, String(t.meghala || "")).first();
        if (c) valid.push({ district: c.district, meghala: c.name });
      }
    }
    if (!valid.length) bad("None of the chosen recipients are valid.");
    const id = uuid(); const parent = clean(d.parentId, 40);
    const stmts = [env.DB.prepare("INSERT INTO messages(id,parent_id,sender_account_id,sender_role,sender_district,sender_meghala,subject,body) VALUES(?,?,?,?,?,?,?,?)").bind(id, parent, actor.id, actor.role, actor.district, actor.meghala, subject, text)];
    for (const v of valid) stmts.push(env.DB.prepare("INSERT INTO message_recipients(message_id,target_level,district,meghala) VALUES(?,?,?,?)").bind(id, level, v.district, v.meghala));
    if (parent && actor.role === "district") stmts.push(env.DB.prepare("UPDATE message_recipients SET forwarded=1,forwarded_at=datetime('now'),forwarded_by=? WHERE message_id=? AND target_level='district' AND district=?").bind(actor.id, parent, actor.district));
    await env.DB.batch(stmts);
    await audit(env, actor, "message_sent", "message", id, { recipients: valid.length, parent });
    return json({ ok: true, id, recipients: valid.length }, 201);
  }],
  ["POST", "/api/messages/recipients/:id/forwarded", async ({ env, actor, params, body }) => {
    requireRole(actor, ["district", "meghala"]);
    const r = await env.DB.prepare("SELECT * FROM message_recipients WHERE id=?").bind(params.id).first();
    if (!r) bad("Message not found.", 404);
    const mine = actor.role === "district" ? r.target_level === "district" && r.district === actor.district : r.target_level === "meghala" && r.district === actor.district && r.meghala === actor.meghala;
    if (!mine) bad("This message was not sent to you.", 403);
    const value = (await body())?.forwarded === false ? 0 : 1;
    await env.DB.prepare("UPDATE message_recipients SET forwarded=?,forwarded_at=CASE WHEN ?=1 THEN datetime('now') END,forwarded_by=? WHERE id=?").bind(value, value, actor.id, r.id).run();
    return json({ ok: true, forwarded: !!value });
  }],
];

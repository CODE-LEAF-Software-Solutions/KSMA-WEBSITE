import {
  audit, bad, checkPasswordStrength, clean, getSettings, isTop, json, normalizeLoginId, normalizedPhone, passwordHash, randomCode, requireRole, tempPassword, todayIST, uuid,
} from "./lib.js";

// Which website sections an administrator can edit from the console. The value is stored as JSON and
// overlaid onto the built-in defaults by the website, so a missing section simply falls back to the shipped text.
export const CONTENT_KEYS = ["heroSection", "org", "aboutKsma", "coreValues", "heroPillars", "homeActivities", "flagshipDrives", "eventsMeetings", "officeBearers", "steeringMembers", "executiveMembers", "regionalCommittees", "photoGallery", "actionGallery", "noticesList"];
const SETTING_KEYS = { fee_paise: /^\d{3,8}$/, validity_years: /^[1-9]$/, registration_open: /^[01]$/, due_warning_days: /^\d{1,3}$/, ksma_prefix: /^[A-Za-z0-9\/-]{0,12}$/ };
const TOP = ["state", "admin"];

export const adminRoutes = [
  // ---- Website content (CMS)
  ["GET", "/api/admin/content", async ({ env, actor }) => {
    requireRole(actor, TOP);
    const rows = (await env.DB.prepare("SELECT key,value_json,updated_at FROM site_content").all()).results;
    return json({ keys: CONTENT_KEYS, content: Object.fromEntries(rows.map((r) => [r.key, { value: JSON.parse(r.value_json), updated_at: r.updated_at }])) });
  }],
  ["PUT", "/api/admin/content/:key", async ({ env, actor, params, body }) => {
    requireRole(actor, TOP);
    if (!CONTENT_KEYS.includes(params.key)) bad("Unknown website section.", 404);
    const data = await body();
    if (data == null || typeof data.value !== "object") bad("Send the section as { value: ... }.");
    const text = JSON.stringify(data.value);
    if (text.length > 400000) bad("This section is too large.");
    await env.DB.prepare(`INSERT INTO site_content(key,value_json,updated_by) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_by=excluded.updated_by,updated_at=datetime('now')`).bind(params.key, text, actor.id).run();
    await audit(env, actor, "content_updated", "content", params.key);
    return json({ ok: true });
  }],
  ["DELETE", "/api/admin/content/:key", async ({ env, actor, params }) => {   // "reset to default"
    requireRole(actor, TOP);
    await env.DB.prepare("DELETE FROM site_content WHERE key=?").bind(params.key).run();
    await audit(env, actor, "content_reset", "content", params.key);
    return json({ ok: true });
  }],
  ["PUT", "/api/admin/regional-committees", async ({ env, actor, body }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    const d = (await body()) || {};
    const level = d.level;
    if (!["district", "meghala"].includes(level)) bad("Choose district or meghala level.");
    const district = clean(d.district, 60);
    const meghala = level === "meghala" ? clean(d.meghala, 60) : null;
    if (!district) bad("Choose a district.");
    if (level === "meghala" && !meghala) bad("Choose a Meghala.");
    if (actor.role === "district" && district !== actor.district) bad("You can edit only committees in your district.", 403);
    if (actor.role === "meghala" && (level !== "meghala" || district !== actor.district || meghala !== actor.meghala)) bad("You can edit only your Meghala committee.", 403);
    const ch = level === "district"
      ? await env.DB.prepare("SELECT district FROM chapters WHERE level='district' AND lower(district)=lower(?)").bind(district).first()
      : await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(district, meghala).first();
    if (!ch) bad("Choose a recognized district and Meghala.");
    const normDist = ch.district;
    const normMeg = level === "meghala" ? ch.name : null;

    const existingRow = await env.DB.prepare("SELECT value_json FROM site_content WHERE key='regionalCommittees'").first();
    let store = { districts: {}, meghalas: {} };
    if (existingRow?.value_json) {
      try {
        const parsed = JSON.parse(existingRow.value_json);
        if (parsed && typeof parsed === "object") {
          store = {
            districts: parsed.districts && typeof parsed.districts === "object" ? parsed.districts : {},
            meghalas: parsed.meghalas && typeof parsed.meghalas === "object" ? parsed.meghalas : {},
          };
        }
      } catch { /* fallback to empty */ }
    }

    if (d.reset) {
      if (level === "district") delete store.districts[normDist];
      else delete store.meghalas[`${normDist}::${normMeg}`];
    } else {
      const list = Array.isArray(d.members) ? d.members : null;
      if (!list || list.length === 0) bad("Add at least one committee member, or use Reset to defaults.");
      if (list.length > 30) bad("Maximum 30 committee members per chapter.");
      const safeImage = (v) => {
        const s = clean(v, 500);
        if (!s) return "";
        if (s.startsWith("/images/") || s.startsWith("/media/") || /^https?:\/\//i.test(s)) return s;
        bad("Member photo must be an uploaded media image or https URL.");
      };
      const cleaned = list.map((m, idx) => {
        const name = clean(m?.name, 120);
        const role = clean(m?.role, 120);
        if (!name || !role) bad(`Member #${idx + 1} needs a name and role.`);
        return {
          id: clean(m?.id, 64) || `cm-${Date.now()}-${idx + 1}`,
          name,
          nameMl: clean(m?.nameMl, 120) || name,
          nameTa: clean(m?.nameTa, 120) || name,
          role,
          roleMl: clean(m?.roleMl, 120) || role,
          roleTa: clean(m?.roleTa, 120) || role,
          phone: clean(m?.phone, 24) || "",
          location: clean(m?.location, 120) || (normMeg ? `${normMeg}, ${normDist}` : normDist),
          image: safeImage(m?.image),
        };
      });
      if (level === "district") store.districts[normDist] = cleaned;
      else store.meghalas[`${normDist}::${normMeg}`] = cleaned;
    }

    const text = JSON.stringify(store);
    if (text.length > 400000) bad("Regional committees directory exceeds size limit.");
    await env.DB.prepare(`INSERT INTO site_content(key,value_json,updated_by) VALUES('regionalCommittees',?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_by=excluded.updated_by,updated_at=datetime('now')`)
      .bind(text, actor.id).run();
    await audit(env, actor, "regional_committee_updated", "content", normMeg ? `${normDist}::${normMeg}` : normDist, { level, reset: !!d.reset });
    return json({ ok: true, store });
  }],

  // ---- Settings (fee, validity, registration switch ...)
  ["GET", "/api/admin/settings", async ({ env, actor }) => { requireRole(actor, TOP); return json({ settings: await getSettings(env) }); }],
  ["PUT", "/api/admin/settings", async ({ env, actor, body }) => {
    requireRole(actor, TOP);
    const data = (await body()) || {};
    const stmts = [];
    for (const [k, v] of Object.entries(data)) {
      if (!SETTING_KEYS[k]) continue;
      const val = typeof v === "boolean" ? (v ? "1" : "0") : String(v);
      if (!SETTING_KEYS[k].test(val)) bad(`Invalid value for ${k}.`);
      stmts.push(env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=datetime('now')").bind(k, val));
    }
    if (stmts.length) await env.DB.batch(stmts);
    await audit(env, actor, "settings_updated", "settings", null, data);
    return json({ ok: true, settings: await getSettings(env) });
  }],

  // ---- Districts and Meghalas
  ["GET", "/api/admin/chapters", async ({ env, actor }) => {
    requireRole(actor, TOP);
    const rows = (await env.DB.prepare(`SELECT c.id,c.level,c.district,c.name,c.is_active,
      (SELECT COUNT(*) FROM members m WHERE m.district=c.district AND (c.level='district' OR m.meghala=c.name)) AS members FROM chapters c WHERE c.level IN ('district','meghala') ORDER BY c.district,c.level DESC,c.name`).all()).results;
    return json({ chapters: rows });
  }],
  ["POST", "/api/admin/chapters", async ({ env, actor, body }) => {
    requireRole(actor, TOP);
    const d = (await body()) || {}; const name = clean(d.name, 60), district = clean(d.district, 60);
    if (!name || !district) bad("Enter the district and the Meghala name.");
    const parent = await env.DB.prepare("SELECT id FROM chapters WHERE level='district' AND district=?").bind(district).first();
    if (!parent) bad("That district does not exist.");
    try { await env.DB.prepare("INSERT INTO chapters(level,district,name,parent_id) VALUES('meghala',?,?,?)").bind(district, name, parent.id).run(); }
    catch (e) { if (/UNIQUE/i.test(String(e.message))) bad("That Meghala already exists.", 409); throw e; }
    await audit(env, actor, "chapter_created", "chapter", null, { district, name });
    return json({ ok: true }, 201);
  }],
  ["PATCH", "/api/admin/chapters/:id", async ({ env, actor, params, body }) => {      // rename, hide, or merge into another Meghala
    requireRole(actor, TOP);
    const c = await env.DB.prepare("SELECT * FROM chapters WHERE id=? AND level='meghala'").bind(params.id).first();
    if (!c) bad("Meghala not found.", 404);
    const d = (await body()) || {};
    if (d.mergeInto) {
      const t = await env.DB.prepare("SELECT * FROM chapters WHERE id=? AND level='meghala' AND district=?").bind(d.mergeInto, c.district).first();
      if (!t || t.id === c.id) bad("Choose another Meghala in the same district to merge into.");
      await env.DB.batch([
        env.DB.prepare("UPDATE members SET meghala=? WHERE district=? AND meghala=?").bind(t.name, c.district, c.name),
        env.DB.prepare("UPDATE accounts SET meghala=? WHERE district=? AND meghala=?").bind(t.name, c.district, c.name),
        env.DB.prepare("UPDATE notices SET meghala=? WHERE district=? AND meghala=?").bind(t.name, c.district, c.name),
        env.DB.prepare("UPDATE inquiries SET meghala=? WHERE district=? AND meghala=?").bind(t.name, c.district, c.name),
        env.DB.prepare("UPDATE message_recipients SET meghala=? WHERE district=? AND meghala=?").bind(t.name, c.district, c.name),
        env.DB.prepare("DELETE FROM chapters WHERE id=?").bind(c.id),
      ]);
      await audit(env, actor, "chapter_merged", "chapter", String(c.id), { from: c.name, into: t.name, district: c.district });
      return json({ ok: true });
    }
    const name = d.name !== undefined ? clean(d.name, 60) : c.name;
    if (!name) bad("Name cannot be empty.");
    const active = d.is_active === undefined ? c.is_active : d.is_active ? 1 : 0;
    try {
      await env.DB.batch([
        env.DB.prepare("UPDATE chapters SET name=?,is_active=? WHERE id=?").bind(name, active, c.id),
        ...(name !== c.name ? ["members", "accounts", "notices", "inquiries", "message_recipients"].map((t) => env.DB.prepare(`UPDATE ${t} SET meghala=? WHERE district=? AND meghala=?`).bind(name, c.district, c.name)) : []),
      ]);
    } catch (e) { if (/UNIQUE/i.test(String(e.message))) bad("Another Meghala already has that name. Use merge instead.", 409); throw e; }
    await audit(env, actor, "chapter_updated", "chapter", String(c.id), { name, active });
    return json({ ok: true });
  }],

  // ---- Default safety committee logins (Admin / State Admin ONLY)
  ["GET", "/api/admin/default-accounts", async ({ env, actor, url }) => {
    requireRole(actor, TOP, "Only Admin or State Admin can view default committee credentials.");
    const role = (url.searchParams.get("role") || "").trim();
    const district = (url.searchParams.get("district") || "").trim();
    const q = (url.searchParams.get("q") || "").trim();
    const where = []; const params = [];
    if (["state", "district", "meghala"].includes(role)) { where.push("d.role=?"); params.push(role); }
    if (district) { where.push("d.district=?"); params.push(district); }
    if (q) {
      where.push("(d.login_id LIKE ? OR d.district LIKE ? OR d.meghala LIKE ? OR a.display_name LIKE ?)");
      params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
    }
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const rows = (await env.DB.prepare(`SELECT d.account_id AS id,d.role,d.district,d.meghala,d.login_id,d.initial_password,d.password_changed_at,d.created_at,a.display_name,a.is_active,a.last_login_at
      FROM default_committee_accounts d JOIN accounts a ON a.id=d.account_id ${w}
      ORDER BY CASE d.role WHEN 'state' THEN 0 WHEN 'district' THEN 1 ELSE 2 END, d.district, d.meghala LIMIT 500`).bind(...params).all()).results;
    return json({ accounts: rows });
  }],

  // ---- Committee / staff accounts & direct member role assignments
  ["GET", "/api/admin/accounts", async ({ env, actor, url }) => {
    requireRole(actor, ["district", "state", "admin"]);
    const role = url.searchParams.get("role"); const q = (url.searchParams.get("q") || "").trim();
    const includeDefaults = isTop(actor) && url.searchParams.get("includeDefaults") === "1";
    const where = ["a.role<>'member'"]; const params = [];
    if (!includeDefaults) {
      where.push("NOT EXISTS (SELECT 1 FROM default_committee_accounts d WHERE d.account_id=a.id)");
    }
    if (actor.role === "district") {
      // District admins see only member-assigned Meghala admins in their own district, never usernames/defaults.
      where.push("a.role='meghala'", "a.district=?", "a.member_id IS NOT NULL");
      params.push(actor.district);
    } else if (role) {
      where.push("a.role=?");
      params.push(role);
    }
    if (q) {
      if (isTop(actor)) {
        where.push("(a.display_name LIKE ? OR a.login_id LIKE ? OR a.district LIKE ? OR a.meghala LIKE ? OR m.ksma_no LIKE ?)");
        params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
      } else {
        where.push("(a.display_name LIKE ? OR a.meghala LIKE ? OR m.ksma_no LIKE ?)");
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
    }
    const rows = (await env.DB.prepare(`SELECT a.id,${isTop(actor) ? "a.login_id" : "NULL AS login_id"},a.role,a.district,a.meghala,a.display_name,a.is_active,${isTop(actor) ? "a.must_change_password" : "NULL AS must_change_password"},a.link_group,a.last_login_at,a.member_id,a.created_at,m.ksma_no,m.full_name AS member_name
      FROM accounts a LEFT JOIN members m ON m.id=a.member_id
      WHERE ${where.join(" AND ")} ORDER BY a.role,a.district,a.meghala,a.display_name LIMIT 500`).bind(...params).all()).results;
    return json({ accounts: rows });
  }],
  ["POST", "/api/admin/assign-role", async ({ env, actor, body }) => {
    requireRole(actor, ["district", "state", "admin"]);
    const d = (await body()) || {};
    const role = String(d.role || "");
    if (!["meghala", "district", "state", "admin"].includes(role)) bad("Choose a valid committee role.");
    if (role === "admin" && actor.role !== "admin") bad("Only a system administrator can assign an administrator role.", 403);
    if (actor.role === "district" && role !== "meghala") bad("District committees can only assign Meghala admins.", 403);
    const m = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(String(d.memberId || "")).first();
    if (!m) bad("Member not found.", 404);
    if (m.status !== "active") bad("Only active members can be assigned as committee admins.", 409);
    if (actor.role === "district" && m.district !== actor.district) bad("You can assign only members in your district.", 403);

    let targetDistrict = role === "state" || role === "admin" ? null : (clean(d.district, 60) || m.district);
    let targetMeghala = role === "meghala" ? (clean(d.meghala, 60) || m.meghala) : null;
    if (actor.role === "district" && targetDistrict !== actor.district) bad("You can assign admins only for your own district.", 403);
    if (role === "district") {
      const c = await env.DB.prepare("SELECT district FROM chapters WHERE level='district' AND lower(district)=lower(?)").bind(targetDistrict).first();
      if (!c) bad("Choose a recognized district.");
      targetDistrict = c.district;
    } else if (role === "meghala") {
      const c = await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND is_active=1 AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(targetDistrict, targetMeghala).first();
      if (!c) bad("Choose a recognized district and Meghala.");
      targetDistrict = c.district;
      targetMeghala = c.name;
    }

    const acc = await env.DB.prepare("SELECT * FROM accounts WHERE member_id=?").bind(m.id).first();
    if (!acc) bad("This member does not have a login yet. Create their login first.", 409);
    if (acc.id === actor.id) bad("You cannot change your own admin role.", 409);
    if (acc.role === "admin" && actor.role !== "admin") bad("Only a system administrator can change an administrator account.", 403);
    if (!acc.is_active) bad("This member's login is disabled.", 409);

    await env.DB.prepare("UPDATE accounts SET role=?,district=?,meghala=?,display_name=? WHERE id=?")
      .bind(role, targetDistrict, targetMeghala, m.full_name || acc.display_name, acc.id).run();
    await audit(env, actor, "member_role_assigned", "account", acc.id, { memberId: m.id, role, district: targetDistrict, meghala: targetMeghala });
    return json({ ok: true, id: acc.id, loginId: isTop(actor) ? acc.login_id : null, memberName: m.full_name, role, district: targetDistrict, meghala: targetMeghala });
  }],
  ["POST", "/api/admin/accounts/:id/revoke", async ({ env, actor, params }) => {
    requireRole(actor, ["district", "state", "admin"]);
    const a = await env.DB.prepare("SELECT * FROM accounts WHERE id=?").bind(params.id).first();
    if (!a) bad("Account not found.", 404);
    if (a.id === actor.id) bad("You cannot remove your own admin role.", 409);
    if (!a.member_id) bad("Standalone staff accounts cannot be reverted to a member role. Use Disable instead.", 409);
    if (a.role === "member") bad("This account already has a member-only role.", 409);
    if (a.role === "admin" && actor.role !== "admin") bad("Only a system administrator can change an administrator account.", 403);
    if (actor.role === "district" && (a.role !== "meghala" || a.district !== actor.district)) bad("You can manage only Meghala admins in your district.", 403);
    const m = await env.DB.prepare("SELECT district,meghala FROM members WHERE id=?").bind(a.member_id).first();
    await env.DB.batch([
      env.DB.prepare("UPDATE accounts SET role='member',district=?,meghala=? WHERE id=?").bind(m?.district || null, m?.meghala || null, a.id),
      env.DB.prepare("DELETE FROM sessions WHERE account_id=?").bind(a.id),
    ]);
    await audit(env, actor, "member_role_revoked", "account", a.id, { memberId: a.member_id, previousRole: a.role });
    return json({ ok: true });
  }],
  ["POST", "/api/admin/accounts", async ({ env, actor, body }) => {
    requireRole(actor, TOP);
    const d = (await body()) || {};
    if (!["meghala", "district", "state", "admin"].includes(d.role)) bad("Choose a role.");
    if (d.role === "admin" && actor.role !== "admin") bad("Only a system administrator can create another administrator.", 403);
    const rawId = String(d.mobile || "").trim();
    const isPhone = /^[\d\s+\-()]+$/.test(rawId) && normalizedPhone(rawId).length === 10;
    const isCode = /^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/.test(rawId.replace(/\s+/g, ""));
    if (!isPhone && !isCode) bad("Enter a valid 10-digit phone number or login ID (3-32 letters/numbers).");
    let login = normalizeLoginId(rawId);
    if (["district", "meghala"].includes(d.role) && !d.district) bad("Choose the district.");
    if (d.role === "meghala" && !d.meghala) bad("Choose the Meghala.");
    const temp = d.password ? String(d.password) : tempPassword(); if (d.password) checkPasswordStrength(temp);
    let linkGroup = clean(d.linkGroup, 40);
    const existing = await env.DB.prepare("SELECT id,role,display_name,link_group FROM accounts WHERE login_id=?").bind(login).first();
    if (existing) {
      if (existing.role === "member" && d.linkMember) {
        const prefix = { district: "DIST", meghala: "MEGH", state: "STATE", admin: "ADM" }[d.role] || "CMT";
        let candidate = `${prefix}-${login}`;
        let suffix = 2;
        while (await env.DB.prepare("SELECT 1 FROM accounts WHERE login_id=?").bind(candidate).first()) {
          candidate = `${prefix}-${login}-${suffix++}`;
        }
        login = candidate;
        linkGroup = linkGroup || existing.link_group || clean(`grp-${existing.id.slice(0, 12)}`, 40);
        if (!existing.link_group) {
          await env.DB.prepare("UPDATE accounts SET link_group=? WHERE id=?").bind(linkGroup, existing.id).run();
        }
      } else if (existing.role === "member") {
        bad(`Phone ${login} already has a member login (${existing.display_name || login}). Tick "Link to existing member" or enter a custom ID (e.g. DIST-${login}).`, 409);
      } else {
        bad("An account already uses this login ID.", 409);
      }
    }
    const id = uuid();
    await env.DB.prepare("INSERT INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name,must_change_password,link_group) VALUES(?,?,?,?,?,?,?,?,1,?)")
      .bind(id, clean(d.memberId, 60), login, await passwordHash(temp), d.role, d.role === "state" || d.role === "admin" ? null : d.district, d.role === "meghala" ? d.meghala : null, clean(d.displayName, 80) || `${d.role} committee`, linkGroup).run();
    await audit(env, actor, "committee_account_created", "account", id, { role: d.role, district: d.district, meghala: d.meghala, loginId: login });
    return json({ ok: true, id, loginId: login, tempPassword: temp, linked: !!existing }, 201);
  }],
  ["PATCH", "/api/admin/accounts/:id", async ({ env, actor, params, body }) => {
    requireRole(actor, ["district", "state", "admin"]);
    const a = await env.DB.prepare("SELECT * FROM accounts WHERE id=?").bind(params.id).first();
    if (!a) bad("Account not found.", 404);
    if (a.role === "member") bad("Use Assign role on the member page for member accounts.", 409);
    if (a.role === "admin" && actor.role !== "admin") bad("Only a system administrator can change an administrator account.", 403);
    const isDefault = await env.DB.prepare("SELECT 1 FROM default_committee_accounts WHERE account_id=?").bind(a.id).first();
    if (actor.role === "district") {
      if (isDefault || !a.member_id || a.role !== "meghala" || a.district !== actor.district) {
        bad("You can edit only member-assigned Meghala admins in your district.", 403);
      }
    }
    const d = (await body()) || {};
    if (d.is_active === false && a.id === actor.id) bad("You cannot deactivate your own account.");
    if (d.is_active === false && a.role === "admin" && (await env.DB.prepare("SELECT COUNT(*) AS n FROM accounts WHERE role='admin' AND is_active=1").first()).n <= 1) bad("At least one active administrator is required.", 409);
    let nextRole = a.role;
    if (d.role !== undefined && d.role !== a.role) {
      if (!["meghala", "district", "state", "admin"].includes(d.role)) bad("Choose a valid role.");
      if (actor.role === "district") bad("District committees cannot change the role level.", 403);
      if (d.role === "admin" && actor.role !== "admin") bad("Only a system administrator can assign an administrator role.", 403);
      if (a.id === actor.id) bad("You cannot change your own role.");
      nextRole = d.role;
    }
    let nextDistrict = nextRole === "state" || nextRole === "admin" ? null : (d.district !== undefined ? clean(d.district, 60) : a.district);
    let nextMeghala = nextRole === "meghala" ? (d.meghala !== undefined ? clean(d.meghala, 60) : a.meghala) : null;
    if (actor.role === "district" && nextDistrict !== actor.district) bad("You cannot move an admin outside your district.", 403);
    if (nextRole === "district") {
      if (!nextDistrict) bad("Choose a district.");
      const c = await env.DB.prepare("SELECT district FROM chapters WHERE level='district' AND lower(district)=lower(?)").bind(nextDistrict).first();
      if (!c) bad("Choose a recognized district.");
      nextDistrict = c.district;
    } else if (nextRole === "meghala") {
      if (!nextDistrict || !nextMeghala) bad("Choose a district and Meghala.");
      const c = await env.DB.prepare("SELECT district,name FROM chapters WHERE level='meghala' AND lower(district)=lower(?) AND lower(name)=lower(?)").bind(nextDistrict, nextMeghala).first();
      if (!c) bad("Choose a recognized district and Meghala.");
      nextDistrict = c.district;
      nextMeghala = c.name;
    }
    const next = {
      display_name: d.displayName !== undefined ? (clean(d.displayName, 80) || a.display_name) : a.display_name,
      is_active: !isTop(actor) || d.is_active === undefined ? a.is_active : d.is_active ? 1 : 0,
      link_group: !isTop(actor) || d.linkGroup === undefined ? a.link_group : clean(d.linkGroup, 40),
      role: nextRole,
      district: nextDistrict,
      meghala: nextMeghala,
    };
    await env.DB.prepare("UPDATE accounts SET display_name=?,is_active=?,link_group=?,role=?,district=?,meghala=? WHERE id=?")
      .bind(next.display_name, next.is_active, next.link_group, next.role, next.district, next.meghala, a.id).run();
    if (!next.is_active) await env.DB.prepare("DELETE FROM sessions WHERE account_id=?").bind(a.id).run();
    await audit(env, actor, "account_updated", "account", a.id, d);
    return json({ ok: true });
  }],
  ["POST", "/api/admin/accounts/:id/reset-password", async ({ env, actor, params }) => {
    requireRole(actor, TOP);
    const a = await env.DB.prepare("SELECT id,role,login_id FROM accounts WHERE id=?").bind(params.id).first();
    if (!a) bad("Account not found.", 404);
    if (a.role === "admin" && actor.role !== "admin") bad("Only a system administrator can reset an administrator.", 403);
    const temp = tempPassword();
    const isDefault = await env.DB.prepare("SELECT 1 FROM default_committee_accounts WHERE account_id=?").bind(a.id).first();
    await env.DB.batch([
      env.DB.prepare("UPDATE accounts SET password_hash=?,must_change_password=? WHERE id=?").bind(await passwordHash(temp), isDefault ? 0 : 1, a.id),
      env.DB.prepare("UPDATE default_committee_accounts SET initial_password=?,password_changed_at=NULL WHERE account_id=?").bind(temp, a.id),
      env.DB.prepare("DELETE FROM sessions WHERE account_id=?").bind(a.id),
    ]);
    await audit(env, actor, "password_reset", "account", a.id);
    return json({ ok: true, loginId: a.login_id, tempPassword: temp });
  }],

  // ---- Media library (gallery / programme photos, served publicly at /media/<id>.<ext>)
  ["GET", "/api/admin/media", async ({ env, actor }) => {
    requireRole(actor, ["meghala", "district", "state", "admin"]);
    return json({ media: (await env.DB.prepare("SELECT id,filename,content_type,size,alt,created_at FROM media ORDER BY created_at DESC LIMIT 300").all()).results.map((m) => ({ ...m, url: `/media/${m.id}.${m.content_type.split("/")[1].replace("jpeg", "jpg")}` })) });
  }],
  ["POST", "/api/admin/media", async ({ env, actor, request, url }) => {
    requireRole(actor, TOP);
    const type = (request.headers.get("content-type") || "").split(";")[0];
    if (!/^image\/(jpeg|png|webp)$/.test(type)) bad("Choose a JPG, PNG or WebP image.");
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength < 1 || buffer.byteLength > 8 * 1024 * 1024) bad("Images must be smaller than 8 MB. Resize large photos before uploading.");
    const id = randomCode(16); const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
    const key = `public/${id}.${ext}`;
    await env.MEMBER_FILES.put(key, buffer, { httpMetadata: { contentType: type } });
    await env.DB.prepare("INSERT INTO media(id,r2_key,filename,content_type,size,alt,uploaded_by) VALUES(?,?,?,?,?,?,?)").bind(id, key, clean(url.searchParams.get("name"), 120), type, buffer.byteLength, clean(url.searchParams.get("alt"), 200), actor.id).run();
    await audit(env, actor, "media_uploaded", "media", id);
    return json({ ok: true, id, url: `/media/${id}.${ext}` }, 201);
  }],
  ["DELETE", "/api/admin/media/:id", async ({ env, actor, params }) => {
    requireRole(actor, TOP);
    const m = await env.DB.prepare("SELECT r2_key FROM media WHERE id=?").bind(params.id).first();
    if (!m) bad("File not found.", 404);
    await env.MEMBER_FILES.delete(m.r2_key).catch(() => {});
    await env.DB.prepare("DELETE FROM media WHERE id=?").bind(params.id).run();
    await audit(env, actor, "media_deleted", "media", params.id);
    return json({ ok: true });
  }],

  // ---- Audit log
  ["GET", "/api/admin/audit", async ({ env, actor, url }) => {
    requireRole(actor, TOP);
    const page = Math.max(1, Number(url.searchParams.get("page") || 1)); const size = 50;
    const where = []; const params = [];
    const action = url.searchParams.get("action"); const q = (url.searchParams.get("q") || "").trim();
    if (action) { where.push("l.action=?"); params.push(action); }
    if (q) { where.push("(l.object_id LIKE ? OR l.details_json LIKE ? OR a.display_name LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM audit_log l LEFT JOIN accounts a ON a.id=l.actor_account_id ${w}`).bind(...params).first()).n;
    const rows = (await env.DB.prepare(`SELECT l.id,l.action,l.object_type,l.object_id,l.details_json,l.created_at,a.display_name,a.role,a.login_id FROM audit_log l LEFT JOIN accounts a ON a.id=l.actor_account_id ${w} ORDER BY l.id DESC LIMIT ? OFFSET ?`).bind(...params, size, (page - 1) * size).all()).results;
    const actions = (await env.DB.prepare("SELECT DISTINCT action FROM audit_log ORDER BY action").all()).results.map((r) => r.action);
    return json({ entries: rows, total, page, pages: Math.max(1, Math.ceil(total / size)), actions });
  }],

  // ---- Roster import (rows are parsed + normalised in the browser using shared/roster.js, then re-validated here)
  ["POST", "/api/admin/import/rows", async ({ env, actor, body }) => {
    requireRole(actor, ["admin"], "Only a system administrator can import the roster.");
    const d = (await body()) || {};
    const rows = Array.isArray(d.rows) ? d.rows : [];
    if (!rows.length || rows.length > 250) bad("Send between 1 and 250 rows per request.");
    const defaultStatus = ["active", "due", "expired"].includes(d.defaultStatus) ? d.defaultStatus : null;
    const defaultExpiry = /^\d{4}-\d{2}-\d{2}$/.test(d.defaultExpiry || "") ? d.defaultExpiry : null;
    const stmts = []; let skipped = 0;
    const seen = new Set();
    for (const r of rows) {
      const name = clean(r.name, 120), district = clean(r.district, 60), meghala = clean(r.meghala, 60);
      if (!name || !district || !meghala) { skipped++; continue; }
      const no = clean(r.no, 32);
      const id = no ? `v-${no}` : `v-row-${Number(r.sourceRow) || uuid()}`;
      if (seen.has(id)) { skipped++; continue; } seen.add(id);
      const expiry = /^\d{4}-\d{2}-\d{2}$/.test(r.expiry || "") ? r.expiry : defaultExpiry;
      const sub = ["active", "due", "expired"].includes(r.subscription) ? r.subscription : (expiry ? (defaultStatus || (expiry >= todayIST() ? "active" : "expired")) : null);
      stmts.push(env.DB.prepare("INSERT OR IGNORE INTO chapters(level,district,name) VALUES('district',?,?)").bind(district, district));
      stmts.push(env.DB.prepare("INSERT OR IGNORE INTO chapters(level,district,name,parent_id) VALUES('meghala',?,?,(SELECT id FROM chapters WHERE level='district' AND district=? LIMIT 1))").bind(district, meghala, district));
      stmts.push(env.DB.prepare(`INSERT OR IGNORE INTO members(id,ksma_no,verify_code,full_name,phone,phone_normalized,email,district,meghala,business_address,registered_at,subscription_status,subscription_expiry,status,source)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,'active','vendor_csv')`).bind(id, no, randomCode(12), name, clean(r.phone, 24), normalizedPhone(r.phone) || null, clean(r.email, 160), district, meghala, clean(r.address, 400), /^\d{4}-\d{2}-\d{2}$/.test(r.registered || "") ? r.registered : null, sub, expiry));
    }
    for (const i of (Array.isArray(d.issues) ? d.issues : []).slice(0, 100)) {
      stmts.push(env.DB.prepare("INSERT OR IGNORE INTO import_issues(source_row,issue_code,details_json) VALUES(?,?,?)").bind(Number(i.sourceRow) || 0, "duplicate_registration_number", JSON.stringify({ registrationNumber: i.no, name: i.name, district: i.district, meghala: i.meghala })));
    }
    if (stmts.length) await env.DB.batch(stmts);
    await audit(env, actor, "roster_import_chunk", "import", null, { rows: rows.length, skipped });
    return json({ ok: true, received: rows.length, skipped });
  }],
  ["GET", "/api/admin/import/issues", async ({ env, actor }) => {
    requireRole(actor, ["admin", "state"]);
    return json({ issues: (await env.DB.prepare("SELECT id,source_row,issue_code,details_json,resolved,created_at FROM import_issues ORDER BY source_row LIMIT 500").all()).results });
  }],
  ["POST", "/api/admin/import/issues/:id/resolve", async ({ env, actor, params }) => {
    requireRole(actor, ["admin"]);
    await env.DB.prepare("UPDATE import_issues SET resolved=1 WHERE id=?").bind(params.id).run();
    return json({ ok: true });
  }],

  // ---- Bulk-set validity for imported members whose status/expiry is unconfirmed (client decision).
  ["POST", "/api/admin/members/bulk-validity", async ({ env, actor, body }) => {
    requireRole(actor, ["admin", "state"]);
    const d = (await body()) || {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.expiry || "")) bad("Enter the validity date (YYYY-MM-DD).");
    const where = ["status='active'", "subscription_expiry IS NULL"]; const params = [];
    if (d.district) { where.push("district=?"); params.push(d.district); }
    if (d.meghala) { where.push("meghala=?"); params.push(d.meghala); }
    if (d.source) { where.push("source=?"); params.push(d.source); }
    const count = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM members WHERE ${where.join(" AND ")}`).bind(...params).first()).n;
    if (d.dryRun) return json({ ok: true, wouldUpdate: count });
    const status = d.expiry >= todayIST() ? "active" : "expired";
    await env.DB.prepare(`UPDATE members SET subscription_expiry=?,subscription_status=?,updated_at=datetime('now') WHERE ${where.join(" AND ")}`).bind(d.expiry, status, ...params).run();
    await audit(env, actor, "bulk_validity_set", "member", null, { ...d, updated: count });
    return json({ ok: true, updated: count });
  }],
];

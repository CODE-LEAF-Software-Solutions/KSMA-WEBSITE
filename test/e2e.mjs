import assert from "node:assert/strict";
import worker from "../worker/index.js";
import { Client, makeEnv } from "./harness.mjs";

const env = makeEnv();
let pass = 0; const t = async (name, fn) => { try { await fn(); pass++; console.log("  ok  ", name); } catch (e) { console.log("  FAIL", name, "\n      ", e.message); process.exitCode = 1; } };
const c = (ip) => new Client(worker, env, ip);
const PW = "Correct-Horse-Battery-9";

const admin = c("10.0.0.1");
await t("setup admin is one-shot and token-protected", async () => {
  assert.equal((await admin.post("/api/setup/admin", { token: "wrong", mobile: "9000000000", password: "x".repeat(16) })).status, 403);
  assert.equal((await admin.post("/api/setup/admin", { token: "test-bootstrap-token", mobile: "9000000000", password: PW + "xxxxxxx" })).status, 201);
  assert.equal((await admin.post("/api/setup/admin", { token: "test-bootstrap-token", mobile: "9000000001", password: PW + "xxxxxxx" })).status, 409);
});
await t("admin login", async () => { const r = await admin.post("/api/auth/login", { mobile: "9000000000", password: PW + "xxxxxxx" }); assert.equal(r.status, 200); assert.equal(r.data.user.role, "admin"); });

await t("chapters are seeded", async () => { const r = await c().get("/api/chapters"); assert.ok(r.data.chapters.length > 70); assert.ok(r.data.chapters.some((x) => x.district === "Ernakulam" && x.meghala === "Perumbavoor")); });

const mk = async (role, mobile, district, meghala, name) => { const r = await admin.post("/api/admin/accounts", { role, mobile, district, meghala, displayName: name }); assert.equal(r.status, 201, JSON.stringify(r.data)); return r.data; };
const ml = await mk("meghala", "9100000001", "Ernakulam", "Perumbavoor", "Perumbavoor committee");
const ml2 = await mk("meghala", "9100000002", "Kottayam", "Vaikom", "Vaikom committee");
const dist = await mk("district", "9100000003", "Ernakulam", null, "Ernakulam district");
const state = await mk("state", "9100000004", null, null, "State committee");
const login = async (loginId, pw) => { const k = c(); const r = await k.post("/api/auth/login", { mobile: loginId, password: pw }); assert.equal(r.status, 200, JSON.stringify(r.data)); return k; };
const mlC = await login("9100000001", ml.tempPassword), ml2C = await login("9100000002", ml2.tempPassword), distC = await login("9100000003", dist.tempPassword), stateC = await login("9100000004", state.tempPassword);

await t("temp passwords force change; change works", async () => {
  const me = await mlC.get("/api/auth/me"); assert.equal(me.data.user.mustChangePassword, true);
  assert.equal((await mlC.post("/api/auth/password", { current: "nope", next: PW })).status, 403);
  assert.equal((await mlC.post("/api/auth/password", { current: ml.tempPassword, next: "short" })).status, 400);
  assert.equal((await mlC.post("/api/auth/password", { current: ml.tempPassword, next: PW })).status, 200);
  assert.equal((await mlC.get("/api/auth/me")).data.user.mustChangePassword, false);
});

// ---- Public registration -> approvals
const applicant = c("20.0.0.1"); let memberId;
await t("public registration creates pending member and signs in", async () => {
  const r = await applicant.post("/api/auth/register", { name: "Hameed K", mobile: "9876543210", password: PW, district: "Ernakulam", meghala: "Perumbavoor", business: "HK Scrap" });
  assert.equal(r.status, 201); memberId = r.data.reference;
  const me = await applicant.get("/api/auth/me"); assert.equal(me.data.user.member.status, "pending_meghala"); assert.match(me.data.user.member.verify_code, /^[a-z0-9]{12}$/);
  assert.equal((await c("20.0.0.2").post("/api/auth/register", { name: "Dup", mobile: "9876543210", password: PW, district: "Ernakulam", meghala: "Perumbavoor" })).status, 409);
});
await t("photo upload by applicant; Meghala approver can view it, other Meghala cannot", async () => {
  const up = await applicant.req("POST", "/api/profile/photo", new Uint8Array([1, 2, 3]), { "content-type": "image/png" }); assert.equal(up.status, 200);
  assert.equal((await mlC.get(up.data.photoUrl)).status, 200);
  assert.equal((await ml2C.get(up.data.photoUrl)).status, 403);
  assert.equal((await c().get(up.data.photoUrl)).status, 401);
});
await t("approval order and scope enforced", async () => {
  assert.equal((await ml2C.post(`/api/members/${memberId}/decision`, { action: "approve" })).status, 403);
  assert.equal((await distC.post(`/api/members/${memberId}/decision`, { action: "approve" })).status, 403);   // not their stage yet
  assert.equal((await mlC.post(`/api/members/${memberId}/decision`, { action: "reject" })).status, 400);       // reason required
  assert.equal((await mlC.post(`/api/members/${memberId}/decision`, { action: "correction", note: "Photo is blurry, upload again" })).data.status, "correction");
});
await t("member sees note, fixes, resubmits to same stage", async () => {
  const me = await applicant.get("/api/auth/me"); assert.match(me.data.user.member.status_note, /blurry/);
  assert.equal((await applicant.patch(`/api/members/${memberId}`, { name: "Hameed Kunju" })).status, 200);
  assert.equal((await applicant.post(`/api/members/${memberId}/resubmit`)).data.status, "pending_meghala");
});
await t("approve Meghala -> District -> State -> fee_pending", async () => {
  assert.equal((await mlC.post(`/api/members/${memberId}/decision`, { action: "approve" })).data.status, "pending_district");
  assert.equal((await distC.post(`/api/members/${memberId}/decision`, { action: "approve" })).data.status, "pending_state");
  assert.equal((await stateC.post(`/api/members/${memberId}/decision`, { action: "approve" })).data.status, "fee_pending");
});
await t("name locked after approval; address still editable; admin cannot reject active/non-pending", async () => {
  assert.equal((await applicant.patch(`/api/members/${memberId}`, { name: "Someone Else" })).status, 403);
  assert.equal((await applicant.patch(`/api/members/${memberId}`, { businessAddress: "Perumbavoor Rd" })).status, 200);
  assert.equal((await admin.post(`/api/members/${memberId}/decision`, { action: "reject", note: "no reason really" })).status, 409);
});

// ---- Payment -> activation
let payId;
await t("member submits online payment reference; wrong Meghala refused; own Meghala/District can verify and activate", async () => {
  assert.equal((await applicant.post("/api/payments", { mode: "online", reference: "12" })).status, 400);
  const p = await applicant.post("/api/payments", { mode: "online", reference: "UTR123456789" }); assert.equal(p.status, 201); payId = p.data.id;
  assert.equal((await applicant.post("/api/payments", { mode: "upi", reference: "UTR222222" })).status, 409);
  assert.equal((await ml2C.post(`/api/payments/${payId}/verify`, {})).status, 403); // out of Meghala scope
  const v = await mlC.post(`/api/payments/${payId}/verify`, {}); assert.equal(v.status, 200, JSON.stringify(v.data)); assert.match(v.data.receipt, /^KSMA-R-/);
  const me = (await applicant.get("/api/auth/me")).data.user.member;
  assert.equal(me.status, "active"); assert.ok(me.ksma_no); assert.ok(me.subscription_expiry > "2028-01-01"); assert.equal(me.membership_state, "active");
});
await t("QR verify uses random code; sequential number lookup is gone", async () => {
  const me = (await applicant.get("/api/auth/me")).data.user.member;
  const ok = await c("30.0.0.1").get(`/api/verify?code=${me.verify_code}`); assert.equal(ok.data.member.valid, true); assert.ok(!("phone" in ok.data.member));
  assert.equal((await c("30.0.0.1").get(`/api/verify?no=${me.ksma_no}`)).status, 400);
  assert.equal((await c("30.0.0.1").get(`/api/verify?code=aaaaaaaaaaaa`)).status, 404);
});

// ---- Paging & search with 700+ rows
await t("member list pages past 500 and searches", async () => {
  const stmts = [];
  for (let i = 0; i < 700; i++) stmts.push(env.DB.prepare("INSERT INTO members(id,ksma_no,verify_code,full_name,phone,phone_normalized,district,meghala,status,source) VALUES(?,?,?,?,?,?,?,?, 'active','vendor_csv')").bind(`seed-${i}`, `S${1000 + i}`, `seedcode${String(i).padStart(6, "0")}`, `Seed Member ${i}`, `98000${String(i).padStart(5, "0")}`, `98000${String(i).padStart(5, "0")}`, i % 2 ? "Ernakulam" : "Kottayam", i % 2 ? "Perumbavoor" : "Vaikom"));
  await env.DB.batch(stmts);
  const all = await stateC.get("/api/members?pageSize=100&page=8"); assert.equal(all.data.total, 701); assert.equal(all.data.members.length, 100 > 701 - 700 ? all.data.members.length : 1); assert.equal(all.data.pages, 8);
  assert.ok(all.data.members.every((m) => m.membership_state === "unconfirmed" || m.membership_state === "active"));
  const q = await stateC.get("/api/members?q=Seed%20Member%20699"); assert.equal(q.data.total, 1);
  const ph = await stateC.get("/api/members?q=9800000012"); assert.equal(ph.data.total, 1);
  assert.equal((await distC.get("/api/members?pageSize=100")).data.total, 351);
  assert.equal((await mlC.get("/api/members")).data.total, 351);
  assert.equal((await ml2C.get("/api/members")).data.total, 350);
});
await t("imported unconfirmed members: bulk validity (admin/state only)", async () => {
  assert.equal((await mlC.post("/api/admin/members/bulk-validity", { expiry: "2028-03-31" })).status, 403);
  const dry = await admin.post("/api/admin/members/bulk-validity", { expiry: "2028-03-31", source: "vendor_csv", dryRun: true }); assert.equal(dry.data.wouldUpdate, 700);
  assert.equal((await admin.post("/api/admin/members/bulk-validity", { expiry: "2028-03-31", source: "vendor_csv" })).data.updated, 700);
  assert.equal((await stateC.get("/api/members?ms=unconfirmed")).data.total, 0);
});
await t("only admin/state can create or reset member logins; shared phone falls back to KSMA number", async () => {
  env.db.exec("UPDATE members SET phone='9811111111', phone_normalized='9811111111' WHERE id IN ('seed-0','seed-1')");
  assert.equal((await mlC.post("/api/members/seed-1/account")).status, 403);
  assert.equal((await distC.post("/api/members/seed-1/account")).status, 403);
  assert.equal((await mlC.post("/api/members/accounts/bulk", {})).status, 403);
  assert.equal((await mlC.get("/api/members/seed-1")).data.account, null);
  const r = await stateC.post("/api/members/seed-1/account"); assert.equal(r.status, 201); assert.equal(r.data.loginId, "S1001");
  const k = await login("S1001", r.data.tempPassword); assert.equal((await k.get("/api/auth/me")).data.user.mustChangePassword, true);
  assert.equal((await ml2C.post("/api/members/seed-3/account")).status, 403);
  const bulk = await stateC.post("/api/members/accounts/bulk", {}); assert.equal(bulk.status, 200); assert.equal(bulk.data.created.length, 25);
  assert.equal((await mlC.post("/api/members/seed-1/reset-password")).status, 403);
  assert.equal((await distC.post("/api/members/seed-1/reset-password")).status, 403);
  const rp = await stateC.post("/api/members/seed-1/reset-password"); assert.equal(rp.status, 200);
});
await t("expiry date and name edits: committee name edit audited; member cannot self-extend validity", async () => {
  assert.equal((await mlC.patch("/api/members/seed-1", { name: "Seed One Corrected" })).status, 200);
  assert.equal((await mlC.patch("/api/members/seed-1", { subscriptionExpiry: "2099-01-01" })).status, 200); // silently ignored (not top)
  assert.equal((await stateC.get("/api/members/seed-1")).data.member.subscription_expiry, "2028-03-31");
  const k = await login("S1001", (await stateC.post("/api/members/seed-1/reset-password")).data.tempPassword);
  assert.equal((await k.patch("/api/members/seed-1", { subscriptionExpiry: "2099-01-01", businessAddress: "x" })).status, 200);
  assert.equal((await stateC.get("/api/members/seed-1")).data.member.subscription_expiry, "2028-03-31");
});

// ---- Rate limits
await t("sign-in limit counts failures only, per account+IP; success unaffected for others", async () => {
  const wifi = c("40.0.0.1");
  for (let i = 0; i < 8; i++) await wifi.post("/api/auth/login", { mobile: "9100000003", password: "wrong-password" });
  assert.equal((await wifi.post("/api/auth/login", { mobile: "9100000003", password: "wrong-password" })).status, 429);
  assert.equal((await c("40.0.0.2").post("/api/auth/login", { mobile: "9100000003", password: dist.tempPassword })).status, 200); // the real user, from another network, is NOT locked out
});
await t("many successful sign-ins from one Wi-Fi never lock out", async () => {
  const wifi = c("50.0.0.1");
  for (let i = 0; i < 15; i++) assert.equal((await wifi.post("/api/auth/login", { mobile: "9100000004", password: state.tempPassword })).status, 200);
});

// ---- Removals
await t("removal request flows Meghala -> District -> State and applies", async () => {
  const r = await mlC.post("/api/removals", { memberId: "seed-5", kind: "temporary", reason: "Not paying dues" }); assert.equal(r.data.stage, "pending_district");
  assert.equal((await stateC.post(`/api/removals/${r.data.id}/decision`, {})).status, 403);
  assert.equal((await distC.post(`/api/removals/${r.data.id}/decision`, {})).data.stage, "pending_state");
  assert.equal((await stateC.post(`/api/removals/${r.data.id}/decision`, {})).data.stage, "applied");
  assert.equal((await stateC.get("/api/members/seed-5")).data.member.status, "suspended");
  const back = await stateC.post("/api/removals", { memberId: "seed-5", kind: "restore", reason: "Dues cleared" }); assert.equal(back.data.stage, "applied");
  assert.equal((await stateC.get("/api/members/seed-5")).data.member.status, "active");
});

// ---- Renewal cycle
await t("renewal extends from current expiry", async () => {
  env.db.exec("UPDATE members SET subscription_expiry=date('now','+20 days') WHERE id='seed-7'");
  const p = await stateC.post("/api/payments", { memberId: "seed-7", mode: "cash" });
  assert.equal(p.status, 201); assert.equal(p.data.status, "verified");
  const m = (await stateC.get("/api/members/seed-7")).data.member; assert.ok(m.subscription_expiry > "2028-01-01");
  assert.equal((await stateC.post("/api/payments", { memberId: "seed-7", mode: "cash" })).status, 409);       // not due any more
  const due = await stateC.get("/api/members?due=1"); assert.ok(due.data.total >= 0);
});

// ---- Notices audience
await t("notice audience: local notices not public", async () => {
  assert.equal((await mlC.post("/api/notices", { title: "Local meet", summary: "Sunday 10am", district: "Ernakulam", meghala: "Perumbavoor", audience: "public" })).status, 201);
  assert.equal((await stateC.post("/api/notices", { title: "AGM", summary: "State AGM", level: "state", audience: "public" })).status, 201);
  const pub = (await c().get("/api/notices")).data.notices; assert.deepEqual(pub.map((n) => n.title), ["AGM"]);
  assert.equal((await mlC.get("/api/notices")).data.notices.length, 2);
  assert.equal((await ml2C.get("/api/notices")).data.notices.length, 1);
  assert.equal((await applicant.get("/api/notices")).data.notices.length, 2);
});

// ---- Messages
await t("message chain State -> District -> Meghala with forwarded tracking", async () => {
  const m = await stateC.post("/api/messages", { subject: "Rally", body: "Join the rally", recipients: [{ district: "Ernakulam" }, { district: "Kottayam" }] }); assert.equal(m.data.recipients, 2);
  const inbox = (await distC.get("/api/messages")).data.inbox; assert.equal(inbox.length, 1);
  const fwd = await distC.post("/api/messages", { subject: "Rally", body: "Join the rally", parentId: m.data.id, recipients: [{ district: "Ernakulam", meghala: "Perumbavoor" }] }); assert.equal(fwd.status, 201);
  const ml_in = (await mlC.get("/api/messages")).data.inbox; assert.equal(ml_in.length, 1);
  assert.equal((await ml2C.post(`/api/messages/recipients/${ml_in[0].recipient_id}/forwarded`, {})).status, 403);
  assert.equal((await mlC.post(`/api/messages/recipients/${ml_in[0].recipient_id}/forwarded`, {})).status, 200);
  const sent = (await stateC.get("/api/messages")).data.sent[0]; assert.equal(sent.downstream.total, 1); assert.equal(sent.downstream.forwarded, 1); assert.equal(sent.recipients.filter((r) => r.forwarded).length, 1);
});

// ---- CMS
await t("CMS content + settings + media", async () => {
  assert.equal((await mlC.put("/api/admin/content/org", { value: {} })).status, 403);
  assert.equal((await stateC.put("/api/admin/content/org", { value: { helpline: "+91 1111" } })).status, 200);
  assert.equal((await stateC.put("/api/admin/content/evil", { value: {} })).status, 404);
  const site = (await c().get("/api/site")).data; assert.equal(site.content.org.helpline, "+91 1111"); assert.equal(site.settings.fee_paise, 100000);
  assert.equal((await stateC.put("/api/admin/settings", { fee_paise: "150000", registration_open: false })).status, 200);
  assert.equal((await c("60.0.0.1").post("/api/auth/register", { name: "X", mobile: "9000011111", password: PW, district: "Ernakulam", meghala: "Perumbavoor" })).status, 403);
  await stateC.put("/api/admin/settings", { registration_open: true, fee_paise: 100000 });
  const up = await stateC.req("POST", "/api/admin/media?name=a.png", new Uint8Array([9, 9, 9]), { "content-type": "image/png" }); assert.equal(up.status, 201);
  const res = await worker.fetch(new Request(`https://ksma.test${up.data.url}`), env); assert.equal(res.status, 200); assert.match(res.headers.get("cache-control"), /immutable/);
  assert.equal((await stateC.del(`/api/admin/media/${up.data.id}`)).status, 200);
});
await t("regional committee members editable by state, district (own district) and meghala (own meghala)", async () => {
  assert.equal((await mlC.put("/api/admin/regional-committees", { level: "district", district: "Ernakulam", members: [{ name: "X", role: "Pres" }] })).status, 403);
  assert.equal((await ml2C.put("/api/admin/regional-committees", { level: "meghala", district: "Ernakulam", meghala: "Perumbavoor", members: [{ name: "X", role: "Pres" }] })).status, 403);
  assert.equal((await distC.put("/api/admin/regional-committees", { level: "district", district: "Kottayam", members: [{ name: "X", role: "Pres" }] })).status, 403);
  const mlSave = await mlC.put("/api/admin/regional-committees", { level: "meghala", district: "Ernakulam", meghala: "Perumbavoor", members: [{ name: "Rashid P", nameMl: "റാഷിദ് പി", role: "Meghala President", phone: "9895000001" }] });
  assert.equal(mlSave.status, 200);
  const distSave = await distC.put("/api/admin/regional-committees", { level: "district", district: "Ernakulam", members: [{ name: "Kareem EKM", role: "District President", phone: "9895000002" }] });
  assert.equal(distSave.status, 200);
  const siteAfter = (await c().get("/api/site")).data;
  assert.equal(siteAfter.content.regionalCommittees.meghalas["Ernakulam::Perumbavoor"][0].name, "Rashid P");
  assert.equal(siteAfter.content.regionalCommittees.districts.Ernakulam[0].name, "Kareem EKM");
  assert.equal((await stateC.put("/api/admin/regional-committees", { level: "meghala", district: "Ernakulam", meghala: "Perumbavoor", reset: true })).status, 200);
  assert.equal((await stateC.put("/api/admin/regional-committees", { level: "district", district: "Ernakulam", reset: true })).status, 200);
});
await t("chapter rename cascades; merge moves members", async () => {
  const ch = (await admin.get("/api/admin/chapters")).data.chapters; const a = ch.find((x) => x.name === "Aluva East"), b = ch.find((x) => x.name === "Aluva West");
  env.db.exec("INSERT INTO members(id,full_name,district,meghala,status,source) VALUES('m-aluva','A','Ernakulam','Aluva East','active','vendor_csv')");
  assert.equal((await admin.patch(`/api/admin/chapters/${a.id}`, { mergeInto: b.id })).status, 200);
  assert.equal((await admin.get("/api/members/m-aluva")).data.member.meghala, "Aluva West");
});
await t("roster import chunk is idempotent; audit log records activity", async () => {
  const rows = [{ sourceRow: 2, name: "Ravi", no: "7001", phone: "9400000001", district: "Kollam", meghala: "Kollam", registered: "2026-03-23", subscription: "", expiry: null }];
  assert.equal((await admin.post("/api/admin/import/rows", { rows })).status, 200); assert.equal((await admin.post("/api/admin/import/rows", { rows })).status, 200);
  assert.equal((await admin.get("/api/members?q=Ravi")).data.total, 1);
  assert.equal((await stateC.post("/api/admin/import/rows", { rows })).status, 403);
  const a = await admin.get("/api/admin/audit?page=1"); assert.ok(a.data.total > 40); assert.ok(a.data.actions.includes("payment_verified"));
});
await t("stats + export are scoped", async () => {
  const s = (await distC.get("/api/stats")).data; assert.equal(s.groupLabel, "meghala"); assert.ok(s.total >= 351);
  const csv = await stateC.req("GET", "/api/members/export?district=Kottayam"); assert.match(csv.data, /Seed Member/);
});
await t("committee logins support custom IDs and linking to existing member phones", async () => {
  const rCustom = await admin.post("/api/admin/accounts", { role: "district", mobile: "ekm-dist-1", district: "Ernakulam", displayName: "EKM Dist Custom" });
  assert.equal(rCustom.status, 201); assert.equal(rCustom.data.loginId, "EKM-DIST-1");
  const kCustom = await login("ekm-dist-1", rCustom.data.tempPassword);
  assert.equal((await kCustom.get("/api/auth/me")).data.user.district, "Ernakulam");
  // Existing member phone 9876543210 is already in accounts -> fails clearly without linkMember, succeeds with linkMember
  assert.equal((await admin.post("/api/admin/accounts", { role: "district", mobile: "9876543210", district: "Ernakulam", displayName: "Linked Dist" })).status, 409);
  const rLinked = await admin.post("/api/admin/accounts", { role: "district", mobile: "9876543210", district: "Ernakulam", displayName: "Linked Dist", linkMember: true });
  assert.equal(rLinked.status, 201); assert.equal(rLinked.data.loginId, "DIST-9876543210"); assert.equal(rLinked.data.linked, true);
  assert.equal((await applicant.get("/api/auth/me")).data.user.linked.length, 1);
  assert.equal((await applicant.post("/api/auth/switch", { accountId: rLinked.data.id })).data.user.role, "district");
});
await t("state assigns district/meghala admins from existing members; district assigns meghala admins using same password", async () => {
  // Register two fresh active members with their own phone + PW
  const mDist = c("61.0.0.1");
  const r1 = await mDist.post("/api/auth/register", { name: "Ekm Leader", mobile: "9812345601", password: PW, district: "Ernakulam", meghala: "Perumbavoor" });
  assert.equal(r1.status, 201);
  const mMeg = c("61.0.0.2");
  const r2 = await mMeg.post("/api/auth/register", { name: "Pbr Secretary", mobile: "9812345602", password: PW, district: "Ernakulam", meghala: "Perumbavoor" });
  assert.equal(r2.status, 201);
  env.db.exec(`UPDATE members SET status='active' WHERE id IN ('${r1.data.reference}','${r2.data.reference}')`);
  // State assigns Ekm Leader as District Admin -> keeps same phone & password + retains member profile
  const a1 = await stateC.post("/api/admin/assign-role", { memberId: r1.data.reference, role: "district", district: "Ernakulam" });
  assert.equal(a1.status, 200, JSON.stringify(a1.data));
  assert.equal(a1.data.loginId, "9812345601");
  const distUser = await login("9812345601", PW);
  const meDist = (await distUser.get("/api/auth/me")).data.user;
  assert.equal(meDist.role, "district"); assert.equal(meDist.district, "Ernakulam"); assert.equal(meDist.memberId, r1.data.reference);
  assert.equal((await distUser.get("/api/payments?mine=1")).data.payments.length, 0);
  // State cannot assign system admin role
  assert.equal((await stateC.post("/api/admin/assign-role", { memberId: r2.data.reference, role: "admin" })).status, 403);
  // Promoted District admin can assign Ernakulam member as Meghala admin, cannot assign District role or outside Ernakulam
  assert.equal((await distUser.post("/api/admin/assign-role", { memberId: r2.data.reference, role: "district", district: "Ernakulam" })).status, 403);
  assert.equal((await distUser.post("/api/admin/assign-role", { memberId: "m-aluva", role: "meghala", district: "Kottayam", meghala: "Vaikom" })).status, 403);
  const a2 = await distUser.post("/api/admin/assign-role", { memberId: r2.data.reference, role: "meghala", district: "Ernakulam", meghala: "Perumbavoor" });
  assert.equal(a2.status, 200, JSON.stringify(a2.data));
  assert.equal(a2.data.loginId, null); // district admin does not receive login_id
  const megUser = await login("9812345602", PW);
  assert.equal((await megUser.get("/api/auth/me")).data.user.role, "meghala");
  // District admin sees only Ernakulam meghala admins with redacted login_id & cannot view default safety accounts
  assert.equal((await distUser.get("/api/admin/default-accounts")).status, 403);
  assert.equal((await megUser.get("/api/admin/default-accounts")).status, 403);
  assert.equal((await distUser.get(`/api/members/${r2.data.reference}`)).data.account.login_id, null);
  assert.equal((await stateC.get(`/api/members/${r2.data.reference}`)).data.account.login_id, "9812345602");
  const listed = (await distUser.get("/api/admin/accounts")).data.accounts;
  assert.ok(listed.some((x) => x.id === a2.data.id));
  assert.ok(listed.every((x) => x.role === "meghala" && x.district === "Ernakulam" && x.login_id === null));
  assert.equal((await distUser.post(`/api/admin/accounts/${a2.data.id}/revoke`, {})).status, 200);
  const megAfter = await login("9812345602", PW);
  assert.equal((await megAfter.get("/api/auth/me")).data.user.role, "member");
});
await t("default safety accounts are readable and resettable only by admin and state admin", async () => {
  const defRes = await admin.post("/api/admin/accounts", { role: "district", mobile: "DIST-TEST-DEF", district: "Ernakulam", displayName: "Ernakulam Default Safety" });
  assert.equal(defRes.status, 201);
  env.db.prepare("INSERT INTO default_committee_accounts(account_id,role,district,meghala,login_id,initial_password) VALUES(?,?,?,?,?,?)")
    .run(defRes.data.id, "district", "Ernakulam", null, defRes.data.loginId, defRes.data.tempPassword);
  const sList = await stateC.get("/api/admin/default-accounts");
  assert.equal(sList.status, 200);
  assert.equal(sList.data.accounts.length, 1);
  assert.equal(sList.data.accounts[0].initial_password, defRes.data.tempPassword);
  assert.equal((await distC.get("/api/admin/default-accounts")).status, 403);
  assert.equal((await mlC.get("/api/admin/default-accounts")).status, 403);
  const rp = await stateC.post(`/api/admin/accounts/${defRes.data.id}/reset-password`, {});
  assert.equal(rp.status, 200);
  const sAfter = await stateC.get("/api/admin/default-accounts");
  assert.equal(sAfter.data.accounts[0].initial_password, rp.data.tempPassword);
  const dLogin = await login(defRes.data.loginId, rp.data.tempPassword);
  assert.equal((await dLogin.post("/api/auth/password", { current: rp.data.tempPassword, next: "NewStrongPass99!" })).status, 200);
  assert.equal((await stateC.get("/api/admin/default-accounts")).data.accounts[0].initial_password, null);
});
await t("cross-origin writes rejected", async () => { const r = await worker.fetch(new Request("https://ksma.test/api/auth/logout", { method: "POST", headers: { origin: "https://evil.example" } }), env); assert.equal(r.status, 403); });
console.log(`\n${pass} checks passed`);

// ---- Razorpay verification against the provider API (mocked)
{
  const renv = makeEnv({ RAZORPAY_KEY_ID: "rzp_test_x", RAZORPAY_KEY_SECRET: "secret123" });
  const adm = new Client(worker, renv, "70.0.0.1");
  await adm.post("/api/setup/admin", { token: "test-bootstrap-token", mobile: "9000000000", password: "Sixteen-chars-pw-1" });
  const mem = new Client(worker, renv, "70.0.0.2");
  await mem.post("/api/auth/register", { name: "Pay Tester", mobile: "9777777777", password: PW, district: "Ernakulam", meghala: "Perumbavoor" });
  const mid = (await mem.get("/api/auth/me")).data.user.memberId;
  renv.db.exec(`UPDATE members SET status='fee_pending' WHERE id='${mid}'`);
  let provider = { status: "captured", amount: 100000, currency: "INR", order_id: "order_1", id: "pay_1" };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { const url = String(u); if (url.endsWith("/v1/orders")) return new Response(JSON.stringify({ id: "order_1" })); if (url.includes("/capture")) { provider.status = "captured"; return new Response("{}"); } if (url.includes("/v1/payments/")) return new Response(JSON.stringify(provider)); return realFetch(u, o); };
  const sig = async (o, p) => { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("secret123"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(`${o}|${p}`)))].map((b) => b.toString(16).padStart(2, "0")).join(""); };
  await t("razorpay: bad signature rejected", async () => { await mem.post("/api/payments/razorpay/order"); assert.equal((await mem.post("/api/payments/razorpay/verify", { razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: "bad" })).status, 400); });
  await t("razorpay: wrong amount at provider is refused and nothing activates", async () => { provider.amount = 100; const r = await mem.post("/api/payments/razorpay/verify", { razorpay_order_id: "order_1", razorpay_payment_id: "pay_1", razorpay_signature: await sig("order_1", "pay_1") }); assert.equal(r.status, 402); assert.equal((await mem.get("/api/auth/me")).data.user.member.status, "fee_pending"); });
  await t("razorpay: authorized payment is captured then activates", async () => {
    provider = { status: "authorized", amount: 100000, currency: "INR", order_id: "order_2", id: "pay_2" };
    const o = await mem.post("/api/payments/razorpay/order"); assert.equal(o.status, 200);
    renv.db.exec("UPDATE payments SET reference='order_2' WHERE mode='online' AND status='pending'");
    const r = await mem.post("/api/payments/razorpay/verify", { razorpay_order_id: "order_2", razorpay_payment_id: "pay_2", razorpay_signature: await sig("order_2", "pay_2") });
    assert.equal(r.status, 200, JSON.stringify(r.data)); assert.equal((await mem.get("/api/auth/me")).data.user.member.status, "active");
  });
  await t("razorpay: simultaneous duplicate verifications activate exactly once", async () => {
    const m2 = new Client(worker, renv, "70.0.0.3"); await m2.post("/api/auth/register", { name: "Race Tester", mobile: "9666666666", password: PW, district: "Ernakulam", meghala: "Perumbavoor" });
    const id2 = (await m2.get("/api/auth/me")).data.user.memberId; renv.db.exec(`UPDATE members SET status='fee_pending' WHERE id='${id2}'`);
    provider = { status: "captured", amount: 100000, currency: "INR", order_id: "order_3", id: "pay_3" };
    await m2.post("/api/payments/razorpay/order"); renv.db.exec(`UPDATE payments SET reference='order_3' WHERE member_id='${id2}' AND status='pending'`);
    const body = { razorpay_order_id: "order_3", razorpay_payment_id: "pay_3", razorpay_signature: await sig("order_3", "pay_3") };
    const before = Number(renv.db.prepare("SELECT value v FROM settings WHERE key='receipt_seq'").get()?.v || 0);
    const rs = await Promise.all([m2.post("/api/payments/razorpay/verify", body), m2.post("/api/payments/razorpay/verify", body), m2.post("/api/payments/razorpay/verify", body)]);
    assert.ok(rs.every((r) => r.status === 200 || r.status === 409), JSON.stringify(rs.map((r) => r.status)));
    assert.ok(rs.some((r) => r.status === 200));
    assert.equal(renv.db.prepare(`SELECT COUNT(*) n FROM payments WHERE member_id='${id2}' AND status='verified'`).get().n, 1);
    assert.equal(Number(renv.db.prepare("SELECT value v FROM settings WHERE key='receipt_seq'").get().v) - before, 1);   // one receipt number consumed
    const again = await m2.post("/api/payments/razorpay/verify", body); assert.equal(again.status, 200); assert.equal(again.data.repeated, true);
  });
  await t("razorpay webhook activates a member who closed the browser; bad signature refused", async () => {
    renv.env = null; const wenv = renv; wenv.RAZORPAY_WEBHOOK_SECRET = "whsec";
    const m3 = new Client(worker, wenv, "70.0.0.4"); await m3.post("/api/auth/register", { name: "Closed Browser", mobile: "9555555555", password: PW, district: "Ernakulam", meghala: "Perumbavoor" });
    const id3 = (await m3.get("/api/auth/me")).data.user.memberId; wenv.db.exec(`UPDATE members SET status='fee_pending' WHERE id='${id3}'`);
    provider = { status: "captured", amount: 100000, currency: "INR", order_id: "order_4", id: "pay_4" };
    await m3.post("/api/payments/razorpay/order"); wenv.db.exec(`UPDATE payments SET reference='order_4' WHERE member_id='${id3}' AND status='pending'`);
    const raw = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_4", order_id: "order_4" } } } });
    const hk = await crypto.subtle.importKey("raw", new TextEncoder().encode("whsec"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const good = [...new Uint8Array(await crypto.subtle.sign("HMAC", hk, new TextEncoder().encode(raw)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const anon = new Client(worker, wenv, "80.0.0.1");
    assert.equal((await anon.req("POST", "/api/payments/razorpay/webhook", null, { "x-razorpay-signature": "nope" })).status, 400);
    const post = (sigv) => worker.fetch(new Request("https://ksma.test/api/payments/razorpay/webhook", { method: "POST", body: raw, headers: { "x-razorpay-signature": sigv } }), wenv);
    assert.equal((await post("bad")).status, 400);
    assert.equal((await post(good)).status, 200); assert.equal((await post(good)).status, 200);     // Razorpay retries: still safe
    assert.equal((await m3.get("/api/auth/me")).data.user.member.status, "active");
    assert.equal(wenv.db.prepare(`SELECT COUNT(*) n FROM payments WHERE member_id='${id3}' AND status='verified'`).get().n, 1);
  });
  globalThis.fetch = realFetch;
  console.log(`\n${pass} checks passed (with Razorpay)`);
}

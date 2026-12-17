import { useEffect, useMemo, useState } from "react";
import { api, downloadCsv, saveTextFile, shrinkImage } from "../../data/api";
import { BUSINESS_TYPES, usePortal } from "../../data/portalStore";
import { Btn, Card, Credentials, Err, Field, fmtDate, Modal, Ok, Pager, PhotoThumb, Pill, rupees, StatePill, STATE_LABEL, useLoad } from "./ui";

const TOP = ["admin", "state"];
const stageOf = { meghala: "pending_meghala", district: "pending_district", state: "pending_state" };
const ROLE_BADGE_MAP = { meghala: "Meghala admin", district: "District admin", state: "State admin", admin: "System admin" };

// ---------------------------------------------------------------- Member detail / actions
export function MemberDetail({ id, onClose, onChanged }) {
  const { currentUser: me, chapters } = usePortal();
  const role = me.apiRole;
  const isTop = TOP.includes(role);
  const { data, error, reload } = useLoad(`/api/members/${id}`);
  const [msg, setMsg] = useState({ err: "", ok: "" });
  const [creds, setCreds] = useState(null);
  const [mode, setMode] = useState("");           // '', edit, decide, pay, role, remove
  const [form, setForm] = useState({});
  const m = data?.member;
  const done = async (ok = "Saved.") => { setMsg({ err: "", ok }); setMode(""); await reload(); onChanged?.(); };
  const run = async (fn, ok) => { setMsg({ err: "", ok: "" }); try { await fn(); await done(ok); } catch (e) { setMsg({ err: e.message, ok: "" }); } };
  if (error) return <Modal title="Member" onClose={onClose}><Err>{error}</Err></Modal>;
  if (!m) return <Modal title="Member" onClose={onClose}>Loading…</Modal>;
  const canDecide = ["pending_meghala", "pending_district", "pending_state"].includes(m.status) && (role === "admin" || stageOf[role] === m.status);
  const payable = m.status === "fee_pending" || ["unconfirmed", "expiring", "expired"].includes(m.membership_state);
  const districts = [...new Set(chapters.map((c) => c.district))];
  const acc = data?.account;
  const canManageRole = ["admin", "state", "district"].includes(role)
    && m.status === "active"
    && (!acc?.id || (acc.id !== me.accountId && !(role === "state" && acc.role === "admin") && !(role === "district" && ["district", "state", "admin"].includes(acc.role))));
  const startAssignRole = () => {
    setForm({
      role: acc?.role && acc.role !== "member" ? acc.role : "meghala",
      district: (role === "district" ? me.district : (acc?.district || m.district)),
      meghala: acc?.meghala || m.meghala,
    });
    setMode("role");
  };
  const submitRole = async () => {
    if (!acc?.id) return;
    if (form.role === "member") {
      if (acc.role === "member") { setMode(""); return; }
      await run(() => api(`/api/admin/accounts/${acc.id}/revoke`, { method: "POST", body: {} }), "Admin role removed (back to member).");
      return;
    }
    await run(() => api("/api/admin/assign-role", { method: "POST", body: { memberId: m.id, role: form.role, district: form.district, meghala: form.meghala } }), "Committee admin role updated.");
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const startEdit = () => { setForm({ name: m.full_name, business: m.business_name || "", businessType: m.business_type || "bt5", mobile: m.phone || "", email: m.email || "", dateOfBirth: m.date_of_birth || "", homeAddress: m.home_address || "", businessAddress: m.business_address || "", district: m.district, meghala: m.meghala, subscriptionExpiry: m.subscription_expiry || "", ksmaNo: m.ksma_no || "" }); setMode("edit"); };
  const uploadPhoto = async (e) => { const f = e.target.files?.[0]; if (!f) return; await run(async () => api(`/api/members/${m.id}/photo`, { method: "POST", raw: await shrinkImage(f), headers: { "content-type": "image/jpeg" } }), "Photo updated."); };

  return (
    <Modal title={m.full_name} onClose={onClose} wide>
      <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
      <div className="adm-detail">
        <div>
          {m.photo_key ? <img src={`/api/files/${m.photo_key}`} alt={m.full_name} /> : <div className="adm-nophoto" style={{ width: 120, height: 150 }}>No photo</div>}
          <label className="ks-btn ks-btn-outline ks-btn-sm" style={{ marginTop: 8, cursor: "pointer" }}>Upload photo<input type="file" accept="image/*" capture="user" hidden onChange={uploadPhoto} /></label>
        </div>
        <div>
          <p style={{ margin: "0 0 10px" }}><StatePill m={m} /> {m.status_note && <small style={{ color: "#b45309" }}> “{m.status_note}”</small>}</p>
          <dl className="adm-dl">
            <dt>KSMA number</dt><dd>{m.ksma_no || "Not assigned yet"}</dd>
            <dt>Business</dt><dd>{m.business_name || "—"}</dd>
            <dt>Phone / Email</dt><dd>{m.phone || "—"} {m.email ? ` · ${m.email}` : ""}</dd>
            <dt>Chapter</dt><dd>{m.meghala}, {m.district}</dd>
            <dt>Home address</dt><dd>{m.home_address || "—"}</dd>
            <dt>Business address</dt><dd>{m.business_address || "—"}</dd>
            <dt>Registered</dt><dd>{fmtDate(m.registered_at)} ({m.source})</dd>
            <dt>Valid until</dt><dd>{fmtDate(m.subscription_expiry)}</dd>
            <dt>Admin role</dt>
            <dd>
              {acc?.role && acc.role !== "member"
                ? <Pill tone="blue">{ROLE_BADGE_MAP[acc.role] || acc.role}{acc.district ? ` · ${[acc.meghala, acc.district].filter(Boolean).join(", ")}` : " · All Kerala"}</Pill>
                : "Member (standard)"}
            </dd>
            {isTop && (
              <>
                <dt>Login ID</dt>
                <dd>{acc?.login_id ? `${acc.login_id}${acc.must_change_password ? " (temporary password not changed yet)" : ""}${acc.last_login_at ? ` · last in ${fmtDate(acc.last_login_at)}` : ""}` : "No login yet"}</dd>
              </>
            )}
          </dl>
        </div>
      </div>

      <div className="ks-row-gap" style={{ margin: "16px 0" }}>
        {canDecide && <Btn kind="primary" onClick={() => { setForm({ note: "" }); setMode("decide"); }}>Review application</Btn>}
        <Btn onClick={startEdit}>Edit details</Btn>
        {payable && <Btn onClick={() => { setForm({ mode: "online", reference: "" }); setMode("pay"); }}>Update / Record payment</Btn>}
        {canManageRole && <Btn kind={acc?.role && acc.role !== "member" ? "outline" : "primary"} onClick={startAssignRole}>{acc?.role && acc.role !== "member" ? "Change / remove admin role" : "Set as admin"}</Btn>}
        {isTop && (acc ? <Btn onClick={() => run(async () => setCreds(await api(`/api/members/${m.id}/reset-password`, { method: "POST", body: {} })), "Password reset.")}>Reset password</Btn>
          : <Btn onClick={() => run(async () => setCreds(await api(`/api/members/${m.id}/account`, { method: "POST", body: {} })), "Login created.")}>Create login</Btn>)}
        {m.status === "active" && <Btn onClick={() => { setForm({ kind: "temporary", reason: "" }); setMode("remove"); }}>Request removal</Btn>}
        {["suspended", "removed"].includes(m.status) && <Btn onClick={() => { setForm({ kind: "restore", reason: "" }); setMode("remove"); }}>Request restore</Btn>}
      </div>

      {mode === "decide" && (
        <Card title="Decision">
          <Field label="Note (required for reject / correction; shown to the member)"><textarea rows={3} value={form.note} onChange={set("note")} /></Field>
          <div className="ks-row-gap">
            <Btn kind="primary" onClick={() => run(() => api(`/api/members/${m.id}/decision`, { method: "POST", body: { action: "approve", note: form.note } }), "Approved.")}>Approve</Btn>
            <Btn onClick={() => run(() => api(`/api/members/${m.id}/decision`, { method: "POST", body: { action: "correction", note: form.note } }), "Sent back for correction.")}>Request correction</Btn>
            <Btn onClick={() => run(() => api(`/api/members/${m.id}/decision`, { method: "POST", body: { action: "reject", note: form.note } }), "Rejected.")}>Reject</Btn>
          </div>
        </Card>
      )}
      {mode === "edit" && (
        <Card title="Edit details (changes are recorded in the audit log)">
          <div className="adm-grid2">
            <Field label="Full name"><input value={form.name} onChange={set("name")} /></Field>
            <Field label="Business name"><input value={form.business} onChange={set("business")} /></Field>
            <Field label="Phone"><input value={form.mobile} onChange={set("mobile")} /></Field>
            <Field label="Email"><input value={form.email} onChange={set("email")} /></Field>
            <Field label="Business type"><select value={form.businessType} onChange={set("businessType")}>{BUSINESS_TYPES.map((b) => <option key={b.key} value={b.key}>{b.en}</option>)}</select></Field>
            <Field label="Date of birth"><input type="date" value={form.dateOfBirth} onChange={set("dateOfBirth")} /></Field>
          </div>
          <Field label="Home address"><input value={form.homeAddress} onChange={set("homeAddress")} /></Field>
          <Field label="Business address"><input value={form.businessAddress} onChange={set("businessAddress")} /></Field>
          {TOP.includes(role) && (
            <div className="adm-grid2">
              <Field label="District"><select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, meghala: chapters.find((c) => c.district === e.target.value)?.meghala })}>{districts.map((d) => <option key={d}>{d}</option>)}</select></Field>
              <Field label="Meghala"><select value={form.meghala} onChange={set("meghala")}>{chapters.filter((c) => c.district === form.district).map((c) => <option key={c.meghala}>{c.meghala}</option>)}</select></Field>
              <Field label="Valid until (YYYY-MM-DD)" hint="Leave blank to mark validity as unconfirmed."><input type="date" value={form.subscriptionExpiry} onChange={set("subscriptionExpiry")} /></Field>
              {role === "admin" && <Field label="KSMA number"><input value={form.ksmaNo} onChange={set("ksmaNo")} /></Field>}
            </div>
          )}
          <Btn kind="primary" onClick={() => run(() => api(`/api/members/${m.id}`, { method: "PATCH", body: form }))}>Save changes</Btn>
        </Card>
      )}
      {mode === "pay" && (
        <Card title="Update / record online payment">
          <div className="adm-grid2">
            <Field label="Mode"><select value={form.mode} onChange={set("mode")}><option value="online">Online payment</option><option value="upi">UPI</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash (legacy)</option></select></Field>
            <Field label={form.mode === "cash" ? "Receipt / note (optional)" : "Transaction / UTR / payment reference *"}><input value={form.reference} onChange={set("reference")} placeholder="e.g. TXN123456" /></Field>
          </div>
          <p style={{ fontSize: 13, color: "#526478" }}>Updating a payment immediately verifies it and activates/renews membership for 2 years.</p>
          <Btn kind="primary" onClick={() => run(() => api("/api/payments", { method: "POST", body: { memberId: m.id, ...form } }), "Payment updated & membership activated.")}>Save & verify payment</Btn>
        </Card>
      )}
      {mode === "role" && (
        <Card title="Set committee admin role (uses existing member login & password)">
          {!acc?.id ? (
            <>
              <p style={{ fontSize: 13.5, color: "#526478", marginTop: 0 }}>
                {isTop
                  ? "This active member does not have a login account yet. Create their login first, then set their committee role."
                  : "This active member does not have a login account yet. Ask Admin or State Admin to create their login first before assigning a Meghala admin role."}
              </p>
              {isTop && (
                <Btn kind="primary" onClick={() => run(async () => setCreds(await api(`/api/members/${m.id}/account`, { method: "POST", body: {} })), "Login created. Open 'Set as admin' again to choose their role.")}>Create login now</Btn>
              )}
            </>
          ) : (
            <>
              <div className="adm-grid2">
                <Field label="Admin role">
                  <select value={form.role} onChange={set("role")}>
                    <option value="member">Member (no admin access)</option>
                    <option value="meghala">Meghala admin</option>
                    {isTop && <option value="district">District admin</option>}
                    {isTop && <option value="state">State admin</option>}
                    {role === "admin" && <option value="admin">System administrator</option>}
                  </select>
                </Field>
                {["district", "meghala"].includes(form.role) && (
                  <Field label="District">
                    <select value={form.district} disabled={role === "district"} onChange={(e) => setForm({ ...form, district: e.target.value, meghala: chapters.find((c) => c.district === e.target.value)?.meghala || "" })}>
                      {districts.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </Field>
                )}
                {form.role === "meghala" && (
                  <Field label="Meghala">
                    <select value={form.meghala} onChange={set("meghala")}>
                      {chapters.filter((c) => c.district === form.district).map((c) => <option key={c.meghala}>{c.meghala}</option>)}
                    </select>
                  </Field>
                )}
              </div>
              <p style={{ fontSize: 13, color: "#526478" }}>
                {isTop
                  ? `They will see the selected admin console automatically when logging in with their existing Login ID (${acc.login_id}) and password.`
                  : "They will see the Meghala admin console automatically when logging in with their existing member phone/KSMA number and password."}
              </p>
              <div className="ks-row-gap">
                <Btn kind="primary" onClick={submitRole}>Save role</Btn>
                {acc.role !== "member" && form.role !== "member" && (
                  <Btn onClick={() => run(() => api(`/api/admin/accounts/${acc.id}/revoke`, { method: "POST", body: {} }), "Admin role removed (back to member).")}>Remove admin role</Btn>
                )}
              </div>
            </>
          )}
        </Card>
      )}
      {mode === "remove" && (
        <Card title={form.kind === "restore" ? "Restore member" : "Removal request"}>
          {form.kind !== "restore" && <Field label="Type"><select value={form.kind} onChange={set("kind")}><option value="temporary">Temporary removal (suspend)</option><option value="permanent">Permanent removal</option></select></Field>}
          <Field label="Reason (required)"><textarea rows={3} value={form.reason} onChange={set("reason")} /></Field>
          <p style={{ fontSize: 13, color: "#526478" }}>Meghala requests go to District, then State. District requests go to State. State/Admin apply immediately.</p>
          <Btn kind="primary" onClick={() => { if (TOP.includes(role) && !confirm(form.kind === "restore" ? "Restore this member now?" : `This takes effect immediately (${form.kind} removal) and the member loses access. Continue?`)) return; run(() => api("/api/removals", { method: "POST", body: { memberId: m.id, ...form } }), "Request submitted."); }}>Submit</Btn>
        </Card>
      )}

      <h4 style={{ marginTop: 18 }}>History</h4>
      <div className="adm-table-wrap"><table className="adm-table"><tbody>
        {data.logs.length === 0 && <tr><td>No approval history yet.</td></tr>}
        {data.logs.map((l, i) => <tr key={i}><td>{fmtDate(l.created_at)}</td><td>{l.action} <small>({l.stage})</small></td><td>{l.display_name || l.role}</td><td>{l.note}</td></tr>)}
      </tbody></table></div>
      <h4 style={{ marginTop: 14 }}>Payments</h4>
      <div className="adm-table-wrap"><table className="adm-table"><tbody>
        {data.payments.length === 0 && <tr><td>No payments yet.</td></tr>}
        {data.payments.map((p) => (
          <tr key={p.id}>
            <td>{fmtDate(p.created_at)}</td><td>{rupees(p.amount_paise)} · {p.mode}</td><td>{p.status}</td><td>{p.receipt_no || p.reference}</td><td>{p.valid_to ? `→ ${p.valid_to}` : ""}</td>
            <td>{p.status === "submitted" && <div className="ks-row-gap"><Btn kind="primary" onClick={() => run(() => api(`/api/payments/${p.id}/verify`, { method: "POST", body: { approve: true } }), "Payment verified.")}>Verify</Btn><Btn onClick={() => { const note = prompt("Reason for rejecting this payment:"); if (note) run(() => api(`/api/payments/${p.id}/verify`, { method: "POST", body: { approve: false, note } }), "Payment rejected."); }}>Reject</Btn></div>}</td>
          </tr>
        ))}
      </tbody></table></div>
      <Credentials creds={creds} onClose={() => setCreds(null)} />
    </Modal>
  );
}

// ---------------------------------------------------------------- Members list
export function MembersList({ preset = {}, title = "Members", showFilters = true }) {
  const { currentUser: me, chapters } = usePortal();
  const [q, setQ] = useState(""); const [page, setPage] = useState(1);
  const [f, setF] = useState({ status: "", ms: "", district: "", meghala: "", role: "", ...preset });
  const [open, setOpen] = useState(null); const [reg, setReg] = useState(false); const [bulk, setBulk] = useState(false);
  const qs = useMemo(() => { const p = new URLSearchParams({ page, pageSize: 25 }); if (q) p.set("q", q); for (const [k, v] of Object.entries(f)) if (v) p.set(k, v); return p.toString(); }, [q, page, f]);
  const [debounced, setDebounced] = useState(qs);
  useEffect(() => { const t = setTimeout(() => setDebounced(qs), 250); return () => clearTimeout(t); }, [qs]);
  const { data, error, loading, reload } = useLoad(`/api/members?${debounced}`);
  const role = me.apiRole;
  const isTop = TOP.includes(role);
  const districts = [...new Set(chapters.map((c) => c.district))];
  const upd = (k) => (e) => { setPage(1); setF({ ...f, [k]: e.target.value, ...(k === "district" ? { meghala: "" } : {}) }); };
  return (
    <Card title={title} actions={<>
      <Btn onClick={() => downloadCsv(`/api/members/export?${debounced}`, "ksma-members.csv").catch((e) => alert(e.message))}>Export CSV</Btn>
      {isTop && <Btn onClick={() => setBulk(true)}>Create logins</Btn>}
      <Btn kind="primary" onClick={() => setReg(true)}>+ Register a member</Btn>
    </>}>
      {showFilters && (
        <div className="adm-filters">
          <input placeholder="Search name, phone, business, KSMA no." value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} />
          <select value={f.status} onChange={upd("status")}><option value="">All statuses</option>{Object.entries(STATE_LABEL).filter(([k]) => k !== "application").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <select value={f.ms} onChange={upd("ms")}><option value="">Any validity</option><option value="valid">Valid</option><option value="expiring">Renewal due soon</option><option value="expired">Expired</option><option value="unconfirmed">Unconfirmed</option></select>
          {["admin", "state", "district"].includes(role) && (
            <select value={f.role || ""} onChange={upd("role")}>
              <option value="">All roles</option>
              <option value="committee">All committee admins</option>
              <option value="meghala">Meghala admin</option>
              {isTop && <option value="district">District admin</option>}
              {isTop && <option value="state">State admin</option>}
            </select>
          )}
          {!["meghala", "district"].includes(role) && <select value={f.district} onChange={upd("district")}><option value="">All districts</option>{districts.map((d) => <option key={d}>{d}</option>)}</select>}
          {role !== "meghala" && <select value={f.meghala} onChange={upd("meghala")}><option value="">All Meghalas</option>{chapters.filter((c) => !f.district && role === "district" ? c.district === me.district : c.district === (f.district || c.district)).map((c) => <option key={c.district + c.meghala}>{c.meghala}</option>)}</select>}
          <select value={f.source || ""} onChange={upd("source")}><option value="">Any source</option><option value="application">Online application</option><option value="assisted">Assisted</option><option value="vendor_csv">Imported roster</option></select>
        </div>
      )}
      <Err>{error}</Err>
      <div className="adm-table-wrap" style={{ opacity: loading ? 0.6 : 1 }}>
        <table className="adm-table"><thead><tr><th></th><th>Name</th><th>KSMA no.</th><th>Meghala / District</th><th>Phone</th><th>Status / Role</th><th>Valid until</th></tr></thead>
          <tbody>
            {(data?.members || []).map((m) => (
              <tr key={m.id} onClick={() => setOpen(m.id)} style={{ cursor: "pointer" }}>
                <td><PhotoThumb m={m} /></td><td><strong>{m.full_name}</strong><br /><small>{m.business_name}</small></td><td>{m.ksma_no || "—"}</td>
                <td>{m.meghala}<br /><small>{m.district}</small></td><td>{m.phone}</td>
                <td>
                  <StatePill m={m} />
                  {m.account_role && m.account_role !== "member" && (
                    <div style={{ marginTop: 4 }}><Pill tone="blue">{ROLE_BADGE_MAP[m.account_role] || m.account_role}</Pill></div>
                  )}
                </td>
                <td>{fmtDate(m.subscription_expiry)}</td>
              </tr>
            ))}
            {data && data.members.length === 0 && <tr><td colSpan={7}>No members match.</td></tr>}
          </tbody></table>
      </div>
      {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
      {open && <MemberDetail id={open} onClose={() => setOpen(null)} onChanged={reload} />}
      {reg && <AssistedRegister onClose={() => setReg(false)} onDone={() => { setReg(false); reload(); }} />}
      {bulk && <BulkLogins onClose={() => { setBulk(false); reload(); }} />}
    </Card>
  );
}

function AssistedRegister({ onClose, onDone }) {
  const { currentUser: me, chapters } = usePortal(); const role = me.apiRole;
  const isTop = TOP.includes(role);
  const districts = [...new Set(chapters.map((c) => c.district))];
  const d0 = role === "meghala" || role === "district" ? me.district : districts[0];
  const [f, setF] = useState({ name: "", mobile: "", business: "", businessType: "bt5", district: d0, meghala: role === "meghala" ? me.meghala : chapters.find((c) => c.district === d0)?.meghala, homeAddress: "", businessAddress: "", dateOfBirth: "", email: "", allowSharedPhone: false, createLogin: isTop });
  const [err, setErr] = useState(""); const [creds, setCreds] = useState(null); const [photo, setPhoto] = useState(null); const [dups, setDups] = useState([]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr("");
    try {
      const r = await api("/api/members", { method: "POST", body: f });
      if (photo) await api(`/api/members/${r.id}/photo`, { method: "POST", raw: await shrinkImage(photo), headers: { "content-type": "image/jpeg" } }).catch(() => {});
      if (r.login?.tempPassword) setCreds(r.login); else onDone();
    } catch (er) { setErr(er.message); setDups(er.data?.duplicates || []); }
  };
  if (creds) return <Credentials creds={creds} onClose={onDone} />;
  return (
    <Modal title="Register a member (assisted)" onClose={onClose} wide>
      <form onSubmit={submit}>
        <Err>{err}</Err>
        {dups.length > 0 && <div className="ks-directory-note">Same phone used by: {dups.map((d) => `${d.name}${d.ksma_no ? ` (${d.ksma_no})` : ""}`).join(", ")}</div>}
        <div className="adm-grid2">
          <Field label="Full name *"><input required value={f.name} onChange={set("name")} /></Field>
          <Field label="Mobile (10 digits) *"><input required inputMode="numeric" maxLength={10} value={f.mobile} onChange={set("mobile")} /></Field>
          <Field label="Business name"><input value={f.business} onChange={set("business")} /></Field>
          <Field label="Business type"><select value={f.businessType} onChange={set("businessType")}>{BUSINESS_TYPES.map((b) => <option key={b.key} value={b.key}>{b.en}</option>)}</select></Field>
          <Field label="District"><select disabled={role !== "state" && role !== "admin"} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, meghala: chapters.find((c) => c.district === e.target.value)?.meghala })}>{districts.map((d) => <option key={d}>{d}</option>)}</select></Field>
          <Field label="Meghala"><select disabled={role === "meghala"} value={f.meghala} onChange={set("meghala")}>{chapters.filter((c) => c.district === f.district).map((c) => <option key={c.meghala}>{c.meghala}</option>)}</select></Field>
          <Field label="Email"><input value={f.email} onChange={set("email")} /></Field>
          <Field label="Date of birth"><input type="date" value={f.dateOfBirth} onChange={set("dateOfBirth")} /></Field>
        </div>
        <Field label="Home address"><input value={f.homeAddress} onChange={set("homeAddress")} /></Field>
        <Field label="Business address"><input value={f.businessAddress} onChange={set("businessAddress")} /></Field>
        <Field label="Photo"><input type="file" accept="image/*" capture="user" onChange={(e) => setPhoto(e.target.files?.[0] || null)} /></Field>
        <label className="ks-check-row"><input type="checkbox" checked={f.allowSharedPhone} onChange={(e) => setF({ ...f, allowSharedPhone: e.target.checked })} /><span>This phone is shared with another member (family / office)</span></label>
        {isTop && <label className="ks-check-row"><input type="checkbox" checked={f.createLogin} onChange={(e) => setF({ ...f, createLogin: e.target.checked })} /><span>Create a login for the member now</span></label>}
        <p style={{ fontSize: 13, color: "#526478" }}>Registering in person counts as your level’s approval; the application moves on to the next level.</p>
        <Btn kind="primary" small={false} type="submit">Register</Btn>
      </form>
    </Modal>
  );
}

function BulkLogins({ onClose }) {
  const [rows, setRows] = useState([]); const [skipped, setSkipped] = useState([]); const [remaining, setRemaining] = useState(null); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const go = async () => {
    setBusy(true); setErr("");
    try {
      let all = [...rows], sk = [...skipped], rem = 1;
      while (rem > 0) {
        const r = await api("/api/members/accounts/bulk", { method: "POST", body: {} });
        all = all.concat(r.created); sk = sk.concat(r.skipped); rem = r.created.length ? r.remaining : 0;
        setRows(all); setSkipped(sk); setRemaining(r.remaining);
      }
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const csv = () => saveTextFile("ksma-new-logins.csv", "\uFEFFName,KSMA no,District,Meghala,Login ID,Temporary password\r\n" + rows.map((r) => [r.name, r.ksma_no, r.district, r.meghala, r.loginId, r.tempPassword].map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n"));
  return (
    <Modal title="Create member logins in bulk" onClose={onClose} wide>
      <p>Creates a login for every <b>active member in your area who has none</b>. Members whose phone is shared use their KSMA number as login ID. Each gets a temporary password and must choose their own at first sign-in.</p>
      <Err>{err}</Err>
      <div className="ks-row-gap"><Btn kind="primary" disabled={busy} onClick={go}>{busy ? `Working… ${rows.length} created` : "Create logins"}</Btn>{rows.length > 0 && <Btn onClick={csv}>Download list (CSV) — shown once!</Btn>}</div>
      {rows.length > 0 && <p><b>{rows.length}</b> created{remaining ? `, ${remaining} left` : ""}. <b>Download the CSV now</b>: the temporary passwords cannot be shown again (use Reset password if lost). Treat the file as confidential.</p>}
      {skipped.length > 0 && <details><summary>{skipped.length} skipped</summary><ul>{skipped.slice(0, 50).map((s, i) => <li key={i}>{s.name}: {s.reason}</li>)}</ul></details>}
    </Modal>
  );
}

// ---------------------------------------------------------------- Approvals queue
export function Approvals() {
  const { currentUser: me } = usePortal();
  const role = me.apiRole;
  const stage = stageOf[role];
  const preset = stage ? { status: stage } : {};
  return (
    <>
      <Card title="Applications awaiting your decision"><p style={{ margin: 0 }}>{stage ? `Showing applications at the "${STATE_LABEL[stage]}" stage in your area. Open one to approve, request a correction, or reject (with a reason).` : "Showing applications at every stage."}</p></Card>
      <MembersList key={stage || "all"} preset={stage ? preset : {}} title="Queue" showFilters={!stage} />
    </>
  );
}
export const DueList = () => <MembersList preset={{ due: "1" }} title="Renewals due & expired" />;
export const Unconfirmed = () => <MembersList preset={{ ms: "unconfirmed" }} title="Members with unconfirmed validity" />;

// ---------------------------------------------------------------- Payments
export function Payments() {
  const { currentUser: me } = usePortal(); const role = me.apiRole;
  const [status, setStatus] = useState("submitted");
  const { data, error, reload } = useLoad(`/api/payments${status ? `?status=${status}` : ""}`);
  const [msg, setMsg] = useState({ err: "", ok: "" });
  const act = async (id, approve) => {
    const note = approve ? "" : prompt("Reason for rejecting this payment:"); if (!approve && !note) return;
    try { const r = await api(`/api/payments/${id}/verify`, { method: "POST", body: { approve, note } }); setMsg({ err: "", ok: approve ? `Verified. Receipt ${r.receipt}; valid until ${r.valid_to}.` : "Rejected." }); reload(); } catch (e) { setMsg({ err: e.message, ok: "" }); }
  };
  const canVerify = ["meghala", "district", "state", "admin"].includes(role);
  return (
    <Card title="Payments" actions={<select value={status} onChange={(e) => setStatus(e.target.value)}><option value="submitted">Awaiting verification</option><option value="">All</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select>}>
      <Err>{error || msg.err}</Err><Ok>{msg.ok}</Ok>
      <div className="ks-directory-note" style={{ marginBottom: 12 }}>All committees (Meghala/Local, District, State &amp; Admin) can update and verify online/manual payments for members in their area.</div>
      <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>Date</th><th>Member</th><th>Type</th><th>Amount</th><th>Mode / reference</th><th>Status</th><th></th></tr></thead><tbody>
        {(data?.payments || []).map((p) => (
          <tr key={p.id}><td>{fmtDate(p.created_at)}</td><td><strong>{p.full_name}</strong><br /><small>{p.meghala}, {p.district} · {p.ksma_no || "no number yet"}</small></td><td>{p.kind}</td><td>{rupees(p.amount_paise)}</td><td>{p.mode}<br /><small>{p.reference || p.note}</small></td>
            <td><Pill tone={p.status === "verified" ? "green" : p.status === "submitted" ? "amber" : "red"}>{p.status}</Pill>{p.receipt_no && <><br /><small>{p.receipt_no}</small></>}</td>
            <td>{p.status === "submitted" && canVerify && <div className="ks-row-gap"><Btn kind="primary" onClick={() => act(p.id, true)}>Verify</Btn><Btn onClick={() => act(p.id, false)}>Reject</Btn></div>}</td></tr>
        ))}
        {data && data.payments.length === 0 && <tr><td colSpan={7}>Nothing here.</td></tr>}
      </tbody></table></div>
    </Card>
  );
}

// ---------------------------------------------------------------- Removals
export function Removals() {
  const { currentUser: me } = usePortal(); const role = me.apiRole;
  const { data, error, reload } = useLoad("/api/removals");
  const [err, setErr] = useState("");
  const decide = async (r, approve) => {
    const note = approve ? "" : prompt("Reason for rejecting:"); if (!approve && !note) return;
    try { await api(`/api/removals/${r.id}/decision`, { method: "POST", body: { approve, note } }); setErr(""); reload(); } catch (e) { setErr(e.message); }
  };
  const mine = (r) => role === "admin" || (role === "district" && r.stage === "pending_district") || (["state"].includes(role) && r.stage === "pending_state");
  const label = { pending_district: "Waiting for District", pending_state: "Waiting for State", applied: "Applied", rejected: "Rejected" };
  return (
    <Card title="Removal & restore requests">
      <Err>{error || err}</Err>
      <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>Date</th><th>Member</th><th>Request</th><th>Reason</th><th>By</th><th>Stage</th><th></th></tr></thead><tbody>
        {(data?.removals || []).map((r) => (
          <tr key={r.id}><td>{fmtDate(r.created_at)}</td><td><strong>{r.full_name}</strong><br /><small>{r.meghala}, {r.district}</small></td><td>{r.kind}</td><td>{r.reason}{r.decision_note && <><br /><small>Note: {r.decision_note}</small></>}</td><td>{r.requested_by_name}</td><td><Pill tone={r.stage === "applied" ? "green" : r.stage === "rejected" ? "red" : "amber"}>{label[r.stage]}</Pill></td>
            <td>{mine(r) && ["pending_district", "pending_state"].includes(r.stage) && <div className="ks-row-gap"><Btn kind="primary" onClick={() => decide(r, true)}>Approve</Btn><Btn onClick={() => decide(r, false)}>Reject</Btn></div>}</td></tr>
        ))}
        {data && data.removals.length === 0 && <tr><td colSpan={7}>No requests.</td></tr>}
      </tbody></table></div>
    </Card>
  );
}

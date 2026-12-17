import { useState } from "react";
import { api } from "../../data/api";
import { usePortal } from "../../data/portalStore";
import { buildRoster } from "../../../shared/roster.js";
import { Btn, Card, Credentials, Err, Field, fmtDate, Modal, Ok, Pager, Pill, useLoad } from "./ui";

// ------------------------------------------------------------ Settings
export function Settings() {
  const { setSettings } = usePortal();
  const { data, error, reload } = useLoad("/api/admin/settings");
  const [f, setF] = useState(null); const [msg, setMsg] = useState({ err: "", ok: "" });
  const s = f || (data && { fee: data.settings.fee_paise / 100, years: data.settings.validity_years, open: data.settings.registration_open, warn: data.settings.due_warning_days, prefix: data.settings.ksma_prefix || "" });
  if (error) return <Err>{error}</Err>; if (!s) return <Card>Loading…</Card>;
  const set = (k, v) => setF({ ...s, [k]: v });
  const save = async () => {
    try {
      const r = await api("/api/admin/settings", { method: "PUT", body: { fee_paise: String(Math.round(Number(s.fee) * 100)), validity_years: String(s.years), registration_open: s.open, due_warning_days: String(s.warn), ksma_prefix: s.prefix } });
      setSettings((x) => ({ ...x, ...r.settings })); setMsg({ err: "", ok: "Settings saved." }); setF(null); reload();
    } catch (e) { setMsg({ err: e.message, ok: "" }); }
  };
  return (
    <Card title="Membership settings" actions={<Btn kind="primary" onClick={save}>Save</Btn>}>
      <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
      <div className="adm-grid2">
        <Field label="Membership fee (₹)" hint="Applies to new payments from now on."><input type="number" min="1" value={s.fee} onChange={(e) => set("fee", e.target.value)} /></Field>
        <Field label="Validity (years)"><input type="number" min="1" max="9" value={s.years} onChange={(e) => set("years", e.target.value)} /></Field>
        <Field label="Show “renewal due” this many days before expiry"><input type="number" min="0" max="365" value={s.warn} onChange={(e) => set("warn", e.target.value)} /></Field>
        <Field label="KSMA number prefix (optional)" hint="New numbers continue after the highest existing number."><input maxLength={12} value={s.prefix} onChange={(e) => set("prefix", e.target.value)} /></Field>
      </div>
      <label className="ks-check-row"><input type="checkbox" checked={s.open} onChange={(e) => set("open", e.target.checked)} /><span>Public registration is open</span></label>
    </Card>
  );
}

// ------------------------------------------------------------ Committee accounts
export function Accounts() {
  const { chapters, currentUser: me } = usePortal();
  const [q, setQ] = useState(""); const [role, setRole] = useState("");
  const { data, error, reload } = useLoad(`/api/admin/accounts?${new URLSearchParams({ ...(q ? { q } : {}), ...(role ? { role } : {}) })}`);
  const [creds, setCreds] = useState(null); const [msg, setMsg] = useState({ err: "", ok: "" }); const [modalErr, setModalErr] = useState(""); const [add, setAdd] = useState(false);
  const districts = [...new Set(chapters.map((c) => c.district))];
  const [f, setF] = useState({ role: "meghala", mobile: "", displayName: "", district: districts[0] || "", meghala: "", linkGroup: "", linkMember: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const openAdd = () => {
    setModalErr("");
    setMsg({ err: "", ok: "" });
    setF({ role: "meghala", mobile: "", displayName: "", district: districts[0] || "", meghala: chapters.find((c) => c.district === districts[0])?.meghala || "", linkGroup: "", linkMember: false });
    setAdd(true);
  };
  const create = async (e) => {
    e.preventDefault();
    setModalErr("");
    try { const r = await api("/api/admin/accounts", { method: "POST", body: f }); setCreds(r); setAdd(false); reload(); } catch (er) { setModalErr(er.message); }
  };
  const patch = async (a, body, ok) => { try { await api(`/api/admin/accounts/${a.id}`, { method: "PATCH", body }); setMsg({ err: "", ok }); reload(); } catch (e) { setMsg({ err: e.message, ok: "" }); } };
  const reset = async (a) => { if (!confirm(`Reset the password for ${a.display_name || a.login_id}?`)) return; try { setCreds(await api(`/api/admin/accounts/${a.id}/reset-password`, { method: "POST", body: {} })); } catch (e) { setMsg({ err: e.message, ok: "" }); } };
  const link = (a) => { const g = prompt("Link group name (accounts with the same name can switch between each other). Leave empty to unlink:", a.link_group || ""); if (g !== null) patch(a, { linkGroup: g }, "Link updated."); };
  return (
    <Card title="Committee & staff logins" actions={<Btn kind="primary" onClick={openAdd}>+ New committee login</Btn>}>
      <Err>{error || msg.err}</Err><Ok>{msg.ok}</Ok>
      <div className="adm-filters"><input placeholder="Search name, phone, district…" value={q} onChange={(e) => setQ(e.target.value)} /><select value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{["meghala", "district", "state", "admin"].map((r) => <option key={r}>{r}</option>)}</select></div>
      <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>Name</th><th>Login ID</th><th>Role</th><th>Area</th><th>Last sign-in</th><th></th></tr></thead><tbody>
        {(data?.accounts || []).map((a) => (
          <tr key={a.id}><td><strong>{a.display_name}</strong>{!a.is_active && <> <Pill tone="red">disabled</Pill></>}{a.link_group && <><br /><small>linked: {a.link_group}</small></>}</td><td>{a.login_id}</td><td>{a.role}</td><td>{[a.meghala, a.district].filter(Boolean).join(", ") || "All Kerala"}</td><td>{fmtDate(a.last_login_at)}</td>
            <td><div className="ks-row-gap" style={{ flexWrap: "wrap" }}><Btn onClick={() => reset(a)}>Reset password</Btn><Btn onClick={() => link(a)}>Link</Btn>{a.id !== me.accountId && <Btn onClick={() => patch(a, { is_active: !a.is_active }, a.is_active ? "Account disabled." : "Account enabled.")}>{a.is_active ? "Disable" : "Enable"}</Btn>}</div></td></tr>
        ))}
      </tbody></table></div>
      {add && (
        <Modal title="New committee login" onClose={() => setAdd(false)}>
          <form onSubmit={create}>
            <Err>{modalErr}</Err>
            <div className="adm-grid2">
              <Field label="Role"><select value={f.role} onChange={set("role")}><option value="meghala">Meghala committee</option><option value="district">District committee</option><option value="state">State committee</option>{me.apiRole === "admin" && <option value="admin">System administrator</option>}</select></Field>
              <Field label="Phone or Login ID" hint="10-digit phone OR custom ID (e.g. EKM-DIST)"><input required maxLength={32} placeholder="9876543210 or EKM-DIST" value={f.mobile} onChange={set("mobile")} /></Field>
              <Field label="Name shown in the system"><input required value={f.displayName} onChange={set("displayName")} placeholder="e.g. Ernakulam District Committee" /></Field>
              {["district", "meghala"].includes(f.role) && <Field label="District"><select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, meghala: chapters.find((c) => c.district === e.target.value)?.meghala || "" })}>{districts.map((d) => <option key={d}>{d}</option>)}</select></Field>}
              {f.role === "meghala" && <Field label="Meghala"><select value={f.meghala || chapters.find((c) => c.district === f.district)?.meghala} onChange={set("meghala")}>{chapters.filter((c) => c.district === f.district).map((c) => <option key={c.meghala}>{c.meghala}</option>)}</select></Field>}
            </div>
            <label className="ks-check-row" style={{ marginBottom: 10 }}>
              <input type="checkbox" checked={!!f.linkMember} onChange={(e) => setF({ ...f, linkMember: e.target.checked })} />
              <span>Phone already belongs to a member — auto-create a linked committee ID (e.g. DIST-9876543210) &amp; connect both accounts</span>
            </label>
            <Field label="Link group (optional)" hint="Give a person's member login and committee login the same group name so they can switch between them."><input value={f.linkGroup} onChange={set("linkGroup")} /></Field>
            <Btn kind="primary" small={false} type="submit">Create</Btn>
          </form>
        </Modal>
      )}
      <Credentials creds={creds} onClose={() => setCreds(null)} />
    </Card>
  );
}

// ------------------------------------------------------------ Districts & Meghalas
export function Areas() {
  const { loadChapters } = usePortal();
  const { data, error, reload } = useLoad("/api/admin/chapters");
  const [msg, setMsg] = useState({ err: "", ok: "" }); const [f, setF] = useState({ district: "", name: "" });
  const districts = [...new Set((data?.chapters || []).map((c) => c.district))];
  const done = (ok) => { setMsg({ err: "", ok }); reload(); loadChapters(); };
  const fail = (e) => setMsg({ err: e.message, ok: "" });
  const rename = async (c) => { const name = prompt("New name:", c.name); if (name && name !== c.name) api(`/api/admin/chapters/${c.id}`, { method: "PATCH", body: { name } }).then(() => done("Renamed (members and logins updated).")).catch(fail); };
  const merge = async (c, list) => {
    const target = prompt(`Merge “${c.name}” into which Meghala? Type the exact name:\n${list.filter((x) => x.id !== c.id).map((x) => x.name).join(", ")}`);
    const t = list.find((x) => x.name === target); if (!t) return;
    if (confirm(`Move all ${c.members} members of ${c.name} into ${t.name} and remove ${c.name}? This cannot be undone.`)) api(`/api/admin/chapters/${c.id}`, { method: "PATCH", body: { mergeInto: t.id } }).then(() => done("Merged.")).catch(fail);
  };
  return (
    <>
      <Card title="Add a Meghala">
        <Err>{error || msg.err}</Err><Ok>{msg.ok}</Ok>
        <div className="adm-filters"><select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })}><option value="">District…</option>{districts.map((d) => <option key={d}>{d}</option>)}</select><input placeholder="Meghala name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Btn kind="primary" onClick={() => api("/api/admin/chapters", { method: "POST", body: f }).then(() => { setF({ district: f.district, name: "" }); done("Added."); }).catch(fail)}>Add</Btn></div>
        <p style={{ fontSize: 13, color: "#526478" }}>Use Merge to fix spelling variants in the roster (for example two spellings of the same Meghala).</p>
      </Card>
      {districts.map((d) => {
        const list = (data.chapters || []).filter((c) => c.district === d && c.level === "meghala");
        const dist = data.chapters.find((c) => c.district === d && c.level === "district");
        return (
          <Card key={d} title={`${d} (${dist?.members ?? 0} members)`}>
            <div className="adm-table-wrap"><table className="adm-table"><tbody>
              {list.map((c) => <tr key={c.id}><td>{c.name}{!c.is_active && <> <Pill tone="slate">hidden</Pill></>}</td><td>{c.members} members</td><td><div className="ks-row-gap"><Btn onClick={() => rename(c)}>Rename</Btn><Btn onClick={() => merge(c, list)}>Merge…</Btn><Btn onClick={() => api(`/api/admin/chapters/${c.id}`, { method: "PATCH", body: { is_active: !c.is_active } }).then(() => done("Updated.")).catch(fail)}>{c.is_active ? "Hide from forms" : "Show"}</Btn></div></td></tr>)}
            </tbody></table></div>
          </Card>
        );
      })}
    </>
  );
}

// ------------------------------------------------------------ Roster import + bulk validity + issues
export function ImportRoster() {
  const [roster, setRoster] = useState(null); const [err, setErr] = useState(""); const [progress, setProgress] = useState(null);
  const [opt, setOpt] = useState({ defaultExpiry: "", defaultStatus: "" });
  const onFile = async (e) => {
    const file = e.target.files?.[0]; if (!file) return; setErr(""); setProgress(null);
    try { setRoster(buildRoster(await file.text())); } catch (er) { setErr(er.message); setRoster(null); }
  };
  const run = async () => {
    const rows = roster.valid; let sent = 0;
    try {
      for (let i = 0; i < rows.length; i += 200) {
        const chunk = rows.slice(i, i + 200);
        await api("/api/admin/import/rows", { method: "POST", body: { rows: chunk, issues: i === 0 ? roster.conflicts : [], ...opt } });
        sent += chunk.length; setProgress({ sent, total: rows.length });
      }
      setProgress({ sent, total: rows.length, done: true });
    } catch (er) { setErr(`${er.message} (stopped after ${sent} rows — you can run it again safely).`); }
  };
  const s = roster?.stats;
  return (
    <>
      <Card title="Import the member roster (CSV)">
        <p>Choose the roster CSV exported from the old system. It is read in your browser, checked, and then sent to the database in small batches. <b>Running it again never creates duplicates.</b> The file is not stored anywhere.</p>
        <input type="file" accept=".csv,text/csv" onChange={onFile} />
        <Err>{err}</Err>
        {s && (
          <>
            <div className="adm-kpis" style={{ margin: "14px 0" }}>
              {[["Rows in file", s.sourceRows], ["Ready to import", s.importable], ["Held back (duplicate reg. numbers)", s.quarantined], ["Blank subscription status", s.blankSubscription], ["Missing expiry date", s.missingExpiry], ["Rows sharing a phone", s.sharedPhoneRows], ["Districts / Meghalas", `${s.districts} / ${s.meghalas}`]].map(([l, v]) => <div key={l} className="adm-kpi" style={{ cursor: "default" }}><strong style={{ fontSize: 22 }}>{v}</strong><span>{l}</span></div>)}
            </div>
            {roster.conflicts.length > 0 && <details><summary>{roster.conflicts.length} rows held back for review</summary><ul>{roster.conflicts.map((r) => <li key={r.sourceRow}>Row {r.sourceRow}: {r.name} — number {r.no} ({r.meghala}, {r.district})</li>)}</ul></details>}
            <h4>What should members with no expiry date become?</h4>
            <p style={{ fontSize: 13.5, color: "#526478" }}>The roster has no expiry dates. Until KSMA decides, leave this empty: those members stay <b>“validity unconfirmed”</b> (their QR check says so honestly). If KSMA decides everyone is valid until a date, enter it here, or use the bulk tool below after import.</p>
            <div className="adm-grid2"><Field label="Default valid-until date (optional)"><input type="date" value={opt.defaultExpiry} onChange={(e) => setOpt({ ...opt, defaultExpiry: e.target.value })} /></Field></div>
            <Btn kind="primary" small={false} disabled={!!progress && !progress.done} onClick={run}>Import {s.importable} members</Btn>
            {progress && <p><b>{progress.sent}</b> of {progress.total} sent{progress.done ? " — finished." : "…"}</p>}
          </>
        )}
      </Card>
      <BulkValidity />
      <Issues />
    </>
  );
}
function BulkValidity() {
  const [f, setF] = useState({ expiry: "", district: "" }); const [msg, setMsg] = useState({ err: "", ok: "" });
  const { chapters } = usePortal(); const districts = [...new Set(chapters.map((c) => c.district))];
  const call = async (dryRun) => {
    try { const r = await api("/api/admin/members/bulk-validity", { method: "POST", body: { ...f, source: "vendor_csv", dryRun } }); setMsg({ err: "", ok: dryRun ? `${r.wouldUpdate} members would be updated.` : `${r.updated} members updated.` }); } catch (e) { setMsg({ err: e.message, ok: "" }); }
  };
  return (
    <Card title="Set validity for imported members with no expiry date">
      <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
      <div className="adm-grid2"><Field label="Valid until"><input type="date" value={f.expiry} onChange={(e) => setF({ ...f, expiry: e.target.value })} /></Field><Field label="Only this district (optional)"><select value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })}><option value="">All districts</option>{districts.map((d) => <option key={d}>{d}</option>)}</select></Field></div>
      <div className="ks-row-gap"><Btn disabled={!f.expiry} onClick={() => call(true)}>Preview count</Btn><Btn kind="primary" disabled={!f.expiry} onClick={() => confirm("Set this validity date for all matching members? This is recorded in the audit log.") && call(false)}>Apply</Btn></div>
    </Card>
  );
}
function Issues() {
  const { data, reload } = useLoad("/api/admin/import/issues");
  if (!data?.issues?.length) return null;
  return (
    <Card title={`Roster rows held back (${data.issues.filter((i) => !i.resolved).length} open)`}>
      <p style={{ fontSize: 13.5 }}>These rows share a registration number with another row. Decide which is correct, then add the correct member through <b>Members → Register a member</b> (and edit the KSMA number) and mark the row resolved.</p>
      <div className="adm-table-wrap"><table className="adm-table"><tbody>{data.issues.map((i) => { const d = JSON.parse(i.details_json); return <tr key={i.id} style={{ opacity: i.resolved ? 0.5 : 1 }}><td>Row {i.source_row}</td><td>{d.name}</td><td>{d.registrationNumber}</td><td>{d.meghala}, {d.district}</td><td>{!i.resolved && <Btn onClick={() => api(`/api/admin/import/issues/${i.id}/resolve`, { method: "POST", body: {} }).then(reload)}>Mark resolved</Btn>}</td></tr>; })}</tbody></table></div>
    </Card>
  );
}

// ------------------------------------------------------------ Audit log
export function AuditLog() {
  const [page, setPage] = useState(1); const [q, setQ] = useState(""); const [action, setAction] = useState("");
  const { data, error } = useLoad(`/api/admin/audit?${new URLSearchParams({ page, ...(q ? { q } : {}), ...(action ? { action } : {}) })}`);
  return (
    <Card title="Audit log — who did what">
      <Err>{error}</Err>
      <div className="adm-filters"><input placeholder="Search name, member id, details…" value={q} onChange={(e) => { setPage(1); setQ(e.target.value); }} /><select value={action} onChange={(e) => { setPage(1); setAction(e.target.value); }}><option value="">All actions</option>{(data?.actions || []).map((a) => <option key={a}>{a}</option>)}</select></div>
      <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>When (UTC)</th><th>Who</th><th>Action</th><th>Object</th><th>Details</th></tr></thead><tbody>
        {(data?.entries || []).map((e) => <tr key={e.id}><td style={{ whiteSpace: "nowrap" }}>{String(e.created_at).slice(0, 16)}</td><td>{e.display_name || "—"}<br /><small>{e.role} {e.login_id}</small></td><td>{e.action}</td><td>{e.object_type}<br /><small>{e.object_id}</small></td><td><small style={{ wordBreak: "break-word" }}>{e.details_json}</small></td></tr>)}
      </tbody></table></div>
      {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
    </Card>
  );
}

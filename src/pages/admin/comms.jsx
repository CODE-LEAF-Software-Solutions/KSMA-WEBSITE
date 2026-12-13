import { useState } from "react";
import { api, downloadCsv } from "../../data/api";
import { usePortal } from "../../data/portalStore";
import { Btn, Card, Err, Field, fmtDate, Ok, Pill, useLoad } from "./ui";

const TOP = ["admin", "state"];

export function Dashboard({ go }) {
  const { currentUser: me } = usePortal();
  const { data, error } = useLoad("/api/stats");
  if (error) return <Err>{error}</Err>;
  if (!data) return <Card>Loading…</Card>;
  const n = (s) => data.byStatus.find((r) => r.status === s)?.n || 0;
  const sub = data.subscription || {};
  const K = ({ v, l, to, warn }) => <button type="button" className={`adm-kpi${warn && v ? " warn" : ""}`} onClick={() => go(to)}><strong>{v ?? 0}</strong><span>{l}</span></button>;
  return (
    <>
      <Card title={`Welcome, ${me.name}`}><p style={{ margin: 0 }}>{me.apiRole === "admin" ? "System administrator" : `${me.apiRole[0].toUpperCase()}${me.apiRole.slice(1)} committee`}{me.district ? ` · ${me.district}` : ""}{me.meghala ? ` · ${me.meghala}` : ""}</p></Card>
      <div className="adm-kpis">
        <K v={data.awaitingMyApproval} l="Applications awaiting approval" to="approvals" warn />
        <K v={data.paymentsAwaiting} l="Payments to verify" to="payments" warn />
        <K v={data.removalsOpen} l="Open removal requests" to="removals" warn />
        <K v={data.newEnquiries} l="New enquiries" to="enquiries" warn />
        <K v={n("active")} l="Active members" to="members" />
        <K v={sub.expiring} l="Renewal due soon" to="due" warn />
        <K v={sub.expired} l="Expired" to="due" warn />
        <K v={sub.unconfirmed} l="Validity unconfirmed" to="unconfirmed" warn />
        <K v={n("correction")} l="Awaiting member correction" to="members" />
        <K v={sub.no_photo} l="Members without a photo" to="members" />
      </div>
      {data.groups.length > 0 && (
        <Card title={`By ${data.groupLabel}`}>
          <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>{data.groupLabel}</th><th>Total</th><th>Active</th><th>Pending approval</th></tr></thead><tbody>
            {data.groups.map((g) => <tr key={g.name}><td>{g.name}</td><td>{g.total}</td><td>{g.active}</td><td>{g.pending || ""}</td></tr>)}
          </tbody></table></div>
        </Card>
      )}
    </>
  );
}

// ------------------------------------------------------------------ Notices
export function Notices() {
  const { currentUser: me, chapters, loadNotices } = usePortal(); const role = me.apiRole;
  const { data, error, reload } = useLoad("/api/notices");
  const districts = [...new Set(chapters.map((c) => c.district))];
  const blank = { title: "", summary: "", category: "General", level: role === "meghala" ? "meghala" : role === "district" ? "district" : "state", district: me.district || districts[0], meghala: me.meghala || "", important: false, audience: TOP.includes(role) ? "public" : "members" };
  const [f, setF] = useState(blank); const [msg, setMsg] = useState({ err: "", ok: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const publish = async (e) => {
    e.preventDefault();
    try { await api("/api/notices", { method: "POST", body: f }); setMsg({ err: "", ok: "Notice published." }); setF(blank); reload(); loadNotices(); } catch (er) { setMsg({ err: er.message, ok: "" }); }
  };
  const remove = async (n) => { if (!confirm(`Delete "${n.title}"?`)) return; try { await api(`/api/notices/${n.id}`, { method: "DELETE" }); reload(); loadNotices(); } catch (e) { setMsg({ err: e.message, ok: "" }); } };
  return (
    <>
      <Card title="Publish a notice">
        <form onSubmit={publish}>
          <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
          <Field label="Title"><input required value={f.title} onChange={set("title")} /></Field>
          <Field label="Message"><textarea required rows={4} value={f.summary} onChange={set("summary")} /></Field>
          <div className="adm-grid2">
            <Field label="Category"><select value={f.category} onChange={set("category")}>{["General", "Meetings", "Membership", "Legal", "Programme", "Urgent"].map((c) => <option key={c}>{c}</option>)}</select></Field>
            {TOP.includes(role) && <Field label="Level"><select value={f.level} onChange={set("level")}><option value="state">State (everyone)</option><option value="district">One district</option><option value="meghala">One Meghala</option></select></Field>}
            {f.level !== "state" && <Field label="District"><select disabled={role !== "state" && role !== "admin"} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, meghala: chapters.find((c) => c.district === e.target.value)?.meghala })}>{districts.map((d) => <option key={d}>{d}</option>)}</select></Field>}
            {f.level === "meghala" && <Field label="Meghala"><select disabled={role === "meghala"} value={f.meghala} onChange={set("meghala")}>{chapters.filter((c) => c.district === f.district).map((c) => <option key={c.meghala}>{c.meghala}</option>)}</select></Field>}
            {TOP.includes(role) && <Field label="Who can see it"><select value={f.audience} onChange={set("audience")}><option value="public">Public website + members</option><option value="members">Signed-in members of that area only</option></select></Field>}
          </div>
          <label className="ks-check-row"><input type="checkbox" checked={f.important} onChange={(e) => setF({ ...f, important: e.target.checked })} /><span>Mark as important</span></label>
          {!TOP.includes(role) && <p style={{ fontSize: 13, color: "#526478" }}>Notices from {role} committees are shown only to signed-in members of your area, not on the public website.</p>}
          <Btn kind="primary" small={false} type="submit">Publish</Btn>
        </form>
      </Card>
      <Card title="Published notices">
        <Err>{error}</Err>
        <div className="adm-table-wrap"><table className="adm-table"><tbody>
          {(data?.notices || []).map((n) => (
            <tr key={n.id}><td>{fmtDate(n.created_at)}</td><td><strong>{n.title}</strong>{n.is_important ? " ❗" : ""}<br /><small>{n.summary.slice(0, 140)}</small></td><td>{n.level}{n.district ? ` · ${n.district}` : ""}{n.meghala ? ` · ${n.meghala}` : ""}</td><td><Pill tone={n.audience === "public" ? "green" : "slate"}>{n.audience === "public" ? "Public" : "Members"}</Pill></td><td><Btn onClick={() => remove(n)}>Delete</Btn></td></tr>
          ))}
        </tbody></table></div>
      </Card>
    </>
  );
}

// ------------------------------------------------------------------ Enquiries
export function Enquiries() {
  const { data, error, reload } = useLoad("/api/inquiries");
  const [err, setErr] = useState("");
  const setStatus = async (id, status) => { try { await api(`/api/inquiries/${id}`, { method: "PATCH", body: { status } }); reload(); } catch (e) { setErr(e.message); } };
  return (
    <Card title="Enquiries from the website">
      <Err>{error || err}</Err>
      <div className="adm-table-wrap"><table className="adm-table"><thead><tr><th>Date</th><th>From</th><th>Area</th><th>Topic & message</th><th>Status</th><th></th></tr></thead><tbody>
        {(data?.inquiries || []).map((q) => (
          <tr key={q.id}><td>{fmtDate(q.created_at)}</td><td><strong>{q.full_name}</strong><br /><a href={`tel:${q.phone}`}>{q.phone}</a></td><td>{q.meghala || "District"}<br /><small>{q.district}</small></td><td><strong>{q.topic}</strong><br />{q.message}</td><td><Pill tone={q.status === "new" ? "amber" : q.status === "closed" ? "slate" : "blue"}>{q.status}</Pill></td>
            <td><div className="ks-row-gap">{q.status !== "reviewed" && <Btn onClick={() => setStatus(q.id, "reviewed")}>Reviewed</Btn>}{q.status !== "closed" && <Btn onClick={() => setStatus(q.id, "closed")}>Close</Btn>}</div></td></tr>
        ))}
        {data && data.inquiries.length === 0 && <tr><td colSpan={6}>No enquiries.</td></tr>}
      </tbody></table></div>
    </Card>
  );
}

// ------------------------------------------------------------------ Messages (State -> District -> Meghala)
export function Messages() {
  const { currentUser: me, chapters } = usePortal(); const role = me.apiRole;
  const { data, error, reload } = useLoad("/api/messages");
  const [msg, setMsg] = useState({ err: "", ok: "" });
  const [f, setF] = useState({ subject: "", body: "", parentId: null });
  const targets = role === "district" ? chapters.filter((c) => c.district === me.district).map((c) => ({ district: c.district, meghala: c.meghala, label: c.meghala }))
    : [...new Set(chapters.map((c) => c.district))].map((d) => ({ district: d, label: d }));
  const [picked, setPicked] = useState(new Set());
  const key = (t) => `${t.district}|${t.meghala || ""}`;
  const toggle = (t) => { const s = new Set(picked); s.has(key(t)) ? s.delete(key(t)) : s.add(key(t)); setPicked(s); };
  const canSend = ["district", "state", "admin"].includes(role);
  const send = async (e) => {
    e.preventDefault();
    try {
      await api("/api/messages", { method: "POST", body: { ...f, recipients: targets.filter((t) => picked.has(key(t))) } });
      setMsg({ err: "", ok: "Message sent." }); setF({ subject: "", body: "", parentId: null }); setPicked(new Set()); reload();
    } catch (er) { setMsg({ err: er.message, ok: "" }); }
  };
  const mark = async (rid, v) => { try { await api(`/api/messages/recipients/${rid}/forwarded`, { method: "POST", body: { forwarded: v } }); reload(); } catch (e) { setMsg({ err: e.message, ok: "" }); } };
  return (
    <>
      <Err>{error}</Err>
      {data?.inbox?.length > 0 && (
        <Card title="Messages received">
          {data.inbox.map((m) => (
            <div key={m.recipient_id} className="adm-item">
              <div className="adm-item-head"><strong>{m.subject}</strong><small>{fmtDate(m.created_at)} · from {m.sender_role}</small></div>
              <p style={{ whiteSpace: "pre-line" }}>{m.body}</p>
              <div className="ks-row-gap">
                <label className="ks-check-row" style={{ margin: 0 }}><input type="checkbox" checked={!!m.forwarded} onChange={(e) => mark(m.recipient_id, e.target.checked)} /><span>Forwarded{role === "meghala" ? " to my members’ WhatsApp group" : ""}</span></label>
                <Btn onClick={() => navigator.clipboard?.writeText(`${m.subject}\n\n${m.body}`)}>Copy text</Btn>
                {role === "district" && <Btn onClick={() => { setF({ subject: m.subject, body: m.body, parentId: m.id }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Forward to Meghalas…</Btn>}
              </div>
            </div>
          ))}
        </Card>
      )}
      {canSend && (
        <Card title={f.parentId ? "Forward to Meghala committees" : role === "district" ? "Send to Meghala committees" : "Send to District committees"}>
          <form onSubmit={send}>
            <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
            <Field label="Subject"><input required value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
            <Field label="Message"><textarea required rows={4} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
            <div className="ks-row-gap" style={{ marginBottom: 8 }}><Btn onClick={() => setPicked(new Set(targets.map(key)))}>Select all</Btn><Btn onClick={() => setPicked(new Set())}>Clear</Btn><small>{picked.size} selected</small></div>
            <div className="adm-grid2">{targets.map((t) => <label key={key(t)} className="ks-check-row" style={{ margin: 0 }}><input type="checkbox" checked={picked.has(key(t))} onChange={() => toggle(t)} /><span>{t.label}</span></label>)}</div>
            <div style={{ marginTop: 12 }}><Btn kind="primary" small={false} type="submit">Send</Btn></div>
          </form>
        </Card>
      )}
      {data?.sent?.length > 0 && (
        <Card title={TOP.includes(role) ? "Tracking — sent messages" : "Messages I sent"}>
          {data.sent.map((m) => (
            <div key={m.id} className="adm-item">
              <div className="adm-item-head"><strong>{m.subject}</strong><small>{fmtDate(m.created_at)}</small></div>
              <p style={{ whiteSpace: "pre-line", margin: "0 0 8px" }}>{m.body.slice(0, 200)}</p>
              <div className="ks-row-gap" style={{ flexWrap: "wrap" }}>
                {m.recipients.map((r) => <Pill key={r.id} tone={r.forwarded ? "green" : "amber"}>{r.meghala || r.district}: {r.forwarded ? "forwarded" : "not yet"}</Pill>)}
              </div>
              {m.downstream?.total > 0 && <small>Next level: {m.downstream.forwarded} of {m.downstream.total} Meghalas have forwarded it.</small>}
            </div>
          ))}
        </Card>
      )}
      {!canSend && !data?.inbox?.length && <Card>No messages yet.</Card>}
    </>
  );
}

// ------------------------------------------------------------------ Reports
export function Reports() {
  const { data } = useLoad("/api/stats");
  const exp = (qs, name) => downloadCsv(`/api/members/export?${qs}`, name).catch((e) => alert(e.message));
  return (
    <>
      <Card title="Downloads (CSV, opens in Excel)">
        <div className="ks-row-gap" style={{ flexWrap: "wrap" }}>
          <Btn onClick={() => exp("", "ksma-all-members.csv")}>All members</Btn>
          <Btn onClick={() => exp("status=active", "ksma-active.csv")}>Active members</Btn>
          <Btn onClick={() => exp("due=1", "ksma-renewals-due.csv")}>Renewals due / expired</Btn>
          <Btn onClick={() => exp("ms=unconfirmed", "ksma-unconfirmed.csv")}>Unconfirmed validity</Btn>
          <Btn onClick={() => exp("status=pending_meghala", "ksma-pending-meghala.csv")}>Pending Meghala</Btn>
          <Btn onClick={() => exp("nophoto=1", "ksma-no-photo.csv")}>Without photo</Btn>
        </div>
        <p style={{ fontSize: 13, color: "#526478" }}>Exports are limited to your area, up to 10,000 rows, and every export is recorded in the audit log.</p>
      </Card>
      {data && (
        <Card title="Membership summary">
          <div className="adm-table-wrap"><table className="adm-table"><tbody>
            {data.byStatus.map((r) => <tr key={r.status}><td>{r.status}</td><td>{r.n}</td></tr>)}
            <tr><td>Valid</td><td>{data.subscription?.valid || 0}</td></tr><tr><td>Renewal due soon</td><td>{data.subscription?.expiring || 0}</td></tr>
            <tr><td>Expired</td><td>{data.subscription?.expired || 0}</td></tr><tr><td>Validity unconfirmed</td><td>{data.subscription?.unconfirmed || 0}</td></tr>
          </tbody></table></div>
        </Card>
      )}
    </>
  );
}

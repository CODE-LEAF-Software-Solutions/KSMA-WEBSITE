import { useCallback, useEffect, useState } from "react";
import { api } from "../../data/api";

export function useLoad(path, deps = []) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const load = useCallback(async () => {
    if (!path) return;
    setState((s) => ({ ...s, loading: true }));
    try { setState({ data: await api(path), error: "", loading: false }); }
    catch (e) { setState({ data: null, error: e.message, loading: false }); }
  }, [path]);
  useEffect(() => { load(); }, [load, ...deps]);
  return { ...state, reload: load };
}

export function Card({ title, actions, children, style }) {
  return (
    <div className="ks-form-card adm-card" style={style}>
      {(title || actions) && <div className="adm-card-head"><h3>{title}</h3><div className="ks-row-gap">{actions}</div></div>}
      {children}
    </div>
  );
}
export const Btn = ({ kind = "outline", small = true, ...p }) => <button type="button" {...p} className={`ks-btn ks-btn-${kind}${small ? " ks-btn-sm" : ""} ${p.className || ""}`} />;
export const Err = ({ children }) => (children ? <div className="ks-error-box" role="alert">{children}</div> : null);
export const Ok = ({ children }) => (children ? <div className="ks-inline-toast" role="status">{children}</div> : null);
export function Field({ label, children, hint }) {
  return <div className="ks-field"><label>{label}</label>{children}{hint && <small style={{ color: "#6b7d92" }}>{hint}</small>}</div>;
}
export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="adm-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="adm-modal" style={wide ? { maxWidth: 900 } : undefined} role="dialog" aria-label={title}>
        <div className="adm-card-head"><h3>{title}</h3><button type="button" className="ks-modal-close" onClick={onClose} aria-label="Close">×</button></div>
        {children}
      </div>
    </div>
  );
}
export function Pager({ page, pages, total, onPage }) {
  return (
    <div className="adm-pager">
      <span>{total} total</span>
      <Btn disabled={page <= 1} onClick={() => onPage(page - 1)}>‹ Prev</Btn>
      <span>Page {page} of {pages}</span>
      <Btn disabled={page >= pages} onClick={() => onPage(page + 1)}>Next ›</Btn>
    </div>
  );
}
export const Pill = ({ tone = "slate", children }) => <span className={`ks-status-badge ${tone}`}>{children}</span>;
export const STATE_TONE = { active: "green", expiring: "amber", expired: "red", unconfirmed: "slate", pending_meghala: "blue", pending_district: "blue", pending_state: "blue", correction: "amber", fee_pending: "amber", rejected: "red", suspended: "slate", removed: "red" };
export const STATE_LABEL = { active: "Active", expiring: "Renewal due soon", expired: "Expired", unconfirmed: "Validity unconfirmed", pending_meghala: "Pending Meghala", pending_district: "Pending District", pending_state: "Pending State", correction: "Correction requested", fee_pending: "Fee pending", rejected: "Rejected", suspended: "Suspended", removed: "Removed", application: "Application" };
export const stateOf = (m) => (m.status === "active" ? m.membership_state : m.status);
export const StatePill = ({ m }) => { const s = stateOf(m); return <Pill tone={STATE_TONE[s]}>{STATE_LABEL[s] || s}</Pill>; };
export const rupees = (paise) => `₹${(paise / 100).toLocaleString("en-IN")}`;
export const fmtDate = (d) => (d ? String(d).slice(0, 10) : "—");
export function PhotoThumb({ m, size = 40 }) {
  return m.photo_key ? <img src={`/api/files/${m.photo_key}`} alt="" width={size} height={size} style={{ borderRadius: 8, objectFit: "cover" }} /> : <span className="adm-nophoto" style={{ width: size, height: size }}>{(m.full_name || "?")[0]}</span>;
}
// Shows a one-time credentials box (temporary password) the committee can read out / copy.
export function Credentials({ creds, onClose }) {
  if (!creds) return null;
  const text = `KSMA login\nLogin ID: ${creds.loginId}\nTemporary password: ${creds.tempPassword}\n(You will be asked to choose your own password.)`;
  return (
    <Modal title="Login created — shown only once" onClose={onClose}>
      <pre className="adm-pre">{text}</pre>
      <div className="ks-row-gap">
        <Btn kind="primary" onClick={() => navigator.clipboard?.writeText(text)}>Copy</Btn>
        <Btn onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener")}>Share on WhatsApp</Btn>
        <Btn onClick={onClose}>Done</Btn>
      </div>
      <p style={{ fontSize: 12.5, color: "#6b7d92", marginTop: 10 }}>Give this only to the member. If it is lost, use “Reset password”.</p>
    </Modal>
  );
}

import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { usePortal } from "../data/portalStore";
import ChangePassword from "../components/ChangePassword";
import { AuditLog, Accounts, Areas, DefaultSafetyLogins, ImportRoster, Settings } from "./admin/system";
import { CommitteeDirectory } from "./admin/committee";
import { WebsiteContent, MediaPicker } from "./admin/cms";
import { Approvals, DueList, MembersList, Payments, Removals, Unconfirmed } from "./admin/people";
import { Dashboard, Enquiries, Messages, Notices, Reports } from "./admin/comms";
import { useLoad } from "./admin/ui";
import "./admin/admin.css";
import "./Pages.css";

const SECTIONS = [
  { group: "Work", items: [
    { id: "dashboard", label: "Dashboard", roles: "all", el: (go) => <Dashboard go={go} /> },
    { id: "approvals", label: "Approvals", roles: "all", badge: "awaitingMyApproval", el: () => <Approvals /> },
    { id: "members", label: "Members", roles: "all", el: () => <MembersList /> },
    { id: "payments", label: "Payments", roles: "all", badge: "paymentsAwaiting", el: () => <Payments /> },
    { id: "due", label: "Renewals due", roles: "all", el: () => <DueList /> },
    { id: "unconfirmed", label: "Unconfirmed validity", roles: "all", el: () => <Unconfirmed /> },
    { id: "removals", label: "Removals", roles: "all", badge: "removalsOpen", el: () => <Removals /> },
  ] },
  { group: "Communication", items: [
    { id: "notices", label: "Notices", roles: "all", el: () => <Notices /> },
    { id: "messages", label: "Messages", roles: "all", el: () => <Messages /> },
    { id: "enquiries", label: "Enquiries", roles: "all", badge: "newEnquiries", el: () => <Enquiries /> },
    { id: "reports", label: "Reports", roles: "all", el: () => <Reports /> },
  ] },
  { group: "Website & system", items: [
    { id: "committee", label: "Committee directory", roles: "all", el: () => <CommitteeDirectory /> },
    { id: "content", label: "Website content", roles: ["admin", "state"], el: () => <WebsiteContent /> },
    { id: "settings", label: "Fee & settings", roles: ["admin", "state"], el: () => <Settings /> },
    { id: "accounts", label: "Committee admins", roles: ["admin", "state", "district"], el: () => <><Accounts /><DefaultSafetyLogins /></> },
    { id: "areas", label: "Districts & Meghalas", roles: ["admin", "state"], el: () => <Areas /> },
    { id: "import", label: "Import roster", roles: ["admin"], el: () => <ImportRoster /> },
    { id: "audit", label: "Audit log", roles: ["admin", "state"], el: () => <AuditLog /> },
    { id: "password", label: "My password", roles: "all", el: () => <div style={{ maxWidth: 520 }}><ChangePassword /></div> },
  ] },
];

export default function Admin() {
  const { currentUser, loading, logout, switchAccount } = usePortal();
  const { section = "dashboard" } = useParams();
  const navigate = useNavigate();
  const role = currentUser?.apiRole;
  const stats = useLoad(currentUser && role !== "member" ? "/api/stats" : null);
  useEffect(() => { document.title = "KSMA Console"; }, []);
  if (loading) return <section className="ks-section"><div className="ks-container">Loading…</div></section>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (role === "member") return <Navigate to="/portal" replace />;
  if (currentUser.mustChangePassword) return <section className="ks-section"><div className="ks-container" style={{ maxWidth: 520 }}><ChangePassword forced /></div></section>;
  const allowed = (it) => it.roles === "all" || it.roles.includes(role);
  const all = SECTIONS.flatMap((g) => g.items).filter(allowed);
  const current = all.find((i) => i.id === section) || all[0];
  const go = (id) => navigate(`/admin/${id}`);
  const roleName = { admin: "System administrator", state: "State committee", district: `District committee · ${currentUser.district}`, meghala: `Meghala committee · ${currentUser.meghala}, ${currentUser.district}` }[role];
  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-portal-hero ks-portal-hero-compact ks-no-print" style={{ marginBottom: 14 }}>
            <div className="ks-portal-hero-left"><div><div className="ks-portal-badges"><span className="ks-portal-role">KSMA CONSOLE</span></div><h1>{currentUser.name}</h1><p>{roleName}</p></div></div>
            <div className="ks-portal-hero-actions">
              {currentUser.memberId && (
                <Link to="/portal" className="ks-btn ks-btn-white ks-btn-sm">
                  My Member Portal
                </Link>
              )}
              {(currentUser.linked || []).map((a) => <button key={a.id} type="button" className="ks-btn ks-btn-white ks-btn-sm" onClick={async () => { const u = await switchAccount(a.id); if (u) navigate(u.role === "member" ? "/portal" : "/admin"); }}>Switch to {a.role === "member" ? "member" : a.role} account</button>)}
              <button type="button" className="ks-btn ks-btn-dark-ghost ks-btn-sm" onClick={async () => { await logout(); navigate("/login"); }}>Log out</button>
            </div>
          </div>
          <div className="adm-wrap">
            <nav className="adm-side" aria-label="Console sections">
              {SECTIONS.map((g) => { const items = g.items.filter(allowed); return items.length ? [<h6 key={g.group}>{g.group}</h6>, ...items.map((it) => { const n = it.badge && stats.data?.[it.badge]; return <Link key={it.id} to={`/admin/${it.id}`} className={current.id === it.id ? "active" : ""}>{it.label}{n ? <span className="adm-badge">{n}</span> : null}</Link>; })] : null; })}
              <h6>Public site</h6><Link to="/">View website</Link>
            </nav>
            <main className="adm-main" key={current.id}>{current.el(go)}</main>
          </div>
        </div>
      </section>
    </div>
  );
}

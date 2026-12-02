import { useMemo, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Award,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  FileText,
  LogOut,
  MapPin,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { BUSINESS_TYPES, STATUS_LABELS, usePortal } from "../data/portalStore";
import { KSMA_ORG } from "../data/ksmaData";
import "./Pages.css";

function StatusBadge({ status }) {
  const info = STATUS_LABELS[status] || { en: status, tone: "slate" };
  return <span className={`ks-status-badge ${info.tone}`}>{info.en}</span>;
}

function formatKsmaNo(no) {
  const digits = String(no || "").replace(/\D/g, "");
  return digits ? digits.padStart(6, "0") : "000000";
}

function buildScallopedPoints(cx, cy, outerR, innerR, spikes = 28) {
  const pts = [];
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const SCALLOP_POINTS = buildScallopedPoints(100, 100, 96, 86, 26);

export function DigitalCard({ member, certRef }) {
  const validYear = Number(String(member.valid || "2028").slice(0, 4)) || 2028;
  const startYear = validYear - 2;
  const bizLine = member.baddr ? `${member.biz} ${member.baddr}` : member.biz;

  return (
    <div className="ks-cert-wrap">
      <div className="ks-cert" ref={certRef}>
        {/* Vector SVG header so navy/gold chevrons always print in full color */}
        <svg
          className="ks-cert-svg-bg"
          viewBox="0 0 1000 707"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ksCertGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c99c2c" />
              <stop offset="50%" stopColor="#f3d772" />
              <stop offset="100%" stopColor="#c99c2c" />
            </linearGradient>
            <linearGradient id="ksCertNavy" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#284172" />
              <stop offset="55%" stopColor="#1b2d54" />
              <stop offset="100%" stopColor="#233868" />
            </linearGradient>
          </defs>
          {/* White certificate paper */}
          <rect x="0" y="0" width="1000" height="707" fill="#ffffff" />
          {/* Dashed halo circle under seal */}
          <circle
            cx="500"
            cy="202"
            r="112"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          {/* Gold V-chevron */}
          <polygon points="0,0 1000,0 1000,136 500,224 0,136" fill="url(#ksCertGold)" />
          {/* Darker navy side shadow */}
          <polygon points="0,0 1000,0 1000,118 500,208 0,118" fill="#172649" />
          {/* Main navy V-chevron */}
          <polygon points="0,0 1000,0 1000,96 500,196 0,96" fill="url(#ksCertNavy)" />
        </svg>

        <div className="ks-cert-header-text">
          <div className="ks-cert-title">
            കേരള സ്ക്രാപ്പ് മർച്ചന്റ്സ് അസ്സോസിയേഷൻ (KSMA)
          </div>
          <div className="ks-cert-reg">Reg. No. : {KSMA_ORG.regNo}</div>
        </div>

        {/* Gold scalloped rosette seal */}
        <div className="ks-cert-seal-ring">
          <svg viewBox="0 0 200 200" className="ks-cert-seal-svg" aria-hidden="true">
            <defs>
              <radialGradient id="ksSealGold" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#fae596" />
                <stop offset="65%" stopColor="#d4aa37" />
                <stop offset="100%" stopColor="#a87c19" />
              </radialGradient>
            </defs>
            <polygon points={SCALLOP_POINTS} fill="url(#ksSealGold)" />
            <circle cx="100" cy="100" r="76" fill="#ffffff" />
          </svg>
          <img src="/images/ksma-logo.png" alt="KSMA Official Seal" />
        </div>

        <div className="ks-cert-no">KSMA NO: {formatKsmaNo(member.no)}</div>

        {member.photo ? (
          <img src={member.photo} alt={member.name} className="ks-cert-photo" />
        ) : (
          <div className="ks-cert-photo ks-cert-photo-ph" aria-hidden="true">
            {(member.name || "K")[0]}
          </div>
        )}

        <div className="ks-cert-pill">
          അംഗത്വ സർട്ടിഫിക്കറ്റ് {startYear} - {validYear}
        </div>

        <p className="ks-cert-body">
          {member.dist} ജില്ലയിലെ {member.area} മേഖലയിലെ {bizLine} എന്ന സ്ഥാപനത്തിലെ
          ശ്രീ/ശ്രീമതി {member.name} കേരള സ്ക്രാപ്പ് മർച്ചന്റ്സ് അസ്സോസിയേഷൻ അംഗമാണ്
        </p>

        <div className="ks-cert-sigs">
          <div>
            <i />
            <strong>മുഹമ്മദ് ആസിഫ്</strong>
            <span>സംസ്ഥാന പ്രസിഡണ്ട്</span>
          </div>
          <div>
            <i />
            <strong>ഷബീർ പെരുമ്പാവൂർ</strong>
            <span>സംസ്ഥാന സെക്രട്ടറി</span>
          </div>
          <div>
            <i />
            <strong>മെഹബൂബ് പി പി</strong>
            <span>സംസ്ഥാന ട്രഷറർ</span>
          </div>
        </div>

        <div className="ks-cert-dist-sigs">
          <span>ജില്ലാ പ്രസിഡണ്ട്</span>
          <span>ജില്ലാ സെക്രട്ടറി</span>
          <span>ജില്ലാ ട്രഷറർ</span>
        </div>

        <div className="ks-cert-slogan">{KSMA_ORG.taglineMl}</div>
      </div>
    </div>
  );
}

export default function Portal() {
  const {
    users,
    pays,
    alerts,
    logs,
    fee,
    setFee,
    currentUser,
    logout,
    switchLinkedAccount,
    approveMember,
    submitPayment,
    renewCurrentMembership,
    verifyPayment,
    publishNotice,
    markAlertRead,
    updateMemberProfile,
    resetDemoData,
  } = usePortal();
  const navigate = useNavigate();

  const isMember = currentUser?.role === "member";
  const [tab, setTab] = useState(isMember ? "dash" : "apps");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inspectedMember, setInspectedMember] = useState(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [paymentToast, setPaymentToast] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const certRef = useRef(null);
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    summary: "",
    category: "Meetings",
    level: "state",
    important: false,
  });
  const [noticeSent, setNoticeSent] = useState(false);

  const scopedMembers = useMemo(() => {
    if (!currentUser) return [];
    return users.filter(
      (m) =>
        m.role === "member" &&
        (["state", "admin"].includes(currentUser.role) ||
          (m.dist === currentUser.dist &&
            (currentUser.role !== "local" || m.area === currentUser.area)))
    );
  }, [users, currentUser]);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const stageForRole = { local: "pl", district: "pd", state: "ps" }[currentUser.role];
  const pendingApps = stageForRole
    ? scopedMembers.filter((m) => m.st === stageForRole)
    : [];
  const pendingPays =
    currentUser.role === "local"
      ? pays.filter(
          (p) => p.st === "p_sub" && scopedMembers.some((m) => m.id === p.mid)
        )
      : [];

  const myPays = pays.filter((p) => p.mid === currentUser.id);
  const hasPendingPay =
    myPays.some((p) => p.st === "p_pending" || p.st === "p_sub") ||
    ["pp", "due", "expired"].includes(currentUser.st);
  const myAlerts = alerts.filter((a) => a.mid === currentUser.id);
  const unreadAlerts = myAlerts.filter((a) => !a.read).length;
  const trackerIdx = { pl: 1, pd: 2, ps: 3, pp: 4 }[currentUser.st];
  const validYear = Number(String(currentUser.valid || "2028").slice(0, 4)) || 2028;

  const handlePayNow = (payId) => {
    const ref = payId ? submitPayment(payId) : renewCurrentMembership(currentUser.id);
    setPaymentToast(
      `Payment ${ref} completed. Your Membership Certificate has been reset and renewed for 2 years.`
    );
  };

  const handlePrintCertificate = () => {
    const prevTitle = document.title;
    document.title = `KSMA-Certificate-${formatKsmaNo(currentUser.no)}`;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    window.setTimeout(restore, 1500);
  };

  const handleDownloadPdf = async () => {
    const el = certRef.current;
    if (!el || downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfError("");
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      el.setAttribute("data-ks-pdf-target", "1");
      let canvas;
      try {
        canvas = await html2canvas(el, {
          scale: 2.5,
          useCORS: true,
          backgroundColor: "#ffffff",
          width: 1000,
          height: 707,
          windowWidth: 1200,
          windowHeight: 900,
          scrollX: 0,
          scrollY: 0,
          onclone: (clonedDoc) => {
            const target = clonedDoc.querySelector('[data-ks-pdf-target="1"]');
            if (target) {
              if (target.parentElement) {
                target.parentElement.style.maxWidth = "none";
                target.parentElement.style.width = "1000px";
                target.parentElement.style.margin = "0";
              }
              target.classList.add("ks-cert-pdf-fixed");
              const bgSvg = target.querySelector(".ks-cert-svg-bg");
              if (bgSvg) {
                bgSvg.setAttribute("width", "1000");
                bgSvg.setAttribute("height", "707");
              }
            }
          },
        });
      } finally {
        el.removeAttribute("data-ks-pdf-target");
      }
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
        compress: true,
      });
      pdf.addImage(imgData, "PNG", 0, 0, 297, 210, undefined, "FAST");
      pdf.save(`KSMA-Certificate-${formatKsmaNo(currentUser.no)}.pdf`);
    } catch (err) {
      setPdfError("Could not generate PDF directly. Please use Print Certificate instead.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const activeProfile = profileDraft && profileDraft.id === currentUser.id
    ? profileDraft
    : {
        id: currentUser.id,
        name: currentUser.name || "",
        biz: currentUser.biz || "",
        baddr: currentUser.baddr || "",
        addr: currentUser.addr || "",
        dob: currentUser.dob || "",
        photo: currentUser.photo || "",
      };

  const handleProfilePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const photo = String(reader.result || "");
      setProfileDraft({ ...activeProfile, photo });
      updateMemberProfile(currentUser.id, { photo });
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 2600);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateMemberProfile(currentUser.id, {
      name: activeProfile.name.trim() || currentUser.name,
      biz: activeProfile.biz.trim() || currentUser.biz,
      baddr: activeProfile.baddr.trim(),
      addr: activeProfile.addr.trim(),
      dob: activeProfile.dob,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2800);
  };

  const handlePublishNotice = (e) => {
    e.preventDefault();
    if (!noticeForm.title.trim()) return;
    publishNotice(noticeForm);
    setNoticeForm({
      title: "",
      summary: "",
      category: "Meetings",
      level: "state",
      important: false,
    });
    setNoticeSent(true);
    window.setTimeout(() => setNoticeSent(false), 3000);
  };

  const exportCsv = () => {
    const rows = [
      ["Name", "Member No", "Area", "District", "Status"],
      ...scopedMembers.map((m) => [m.name, m.no || "", m.area, m.dist, m.st]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "ksma-members.csv";
    a.click();
  };

  const memberTabs = [
    { id: "dash", label: "Dashboard" },
    { id: "profile", label: "My Profile" },
    { id: "card", label: "Membership Card" },
    { id: "pay", label: `Payments${hasPendingPay ? " (Due)" : ""}` },
    { id: "notif", label: `Alerts (${unreadAlerts})` },
  ];

  const adminTabs = [
    ...(stageForRole ? [{ id: "apps", label: `Approvals (${pendingApps.length})` }] : []),
    { id: "members", label: `Members (${scopedMembers.length})` },
    { id: "notices", label: "Publish Notice" },
    { id: "reports", label: "Reports" },
  ];

  const tabs = isMember ? memberTabs : adminTabs;
  const activeTab = tabs.some((t) => t.id === tab) ? tab : tabs[0]?.id;

  const businessLabel =
    BUSINESS_TYPES.find((b) => b.key === currentUser.btype)?.en || "Mixed scrap & recycling";

  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          {/* PORTAL HERO BAR */}
          <div className="ks-portal-hero ks-no-print">
            <div className="ks-portal-hero-left">
              {currentUser.photo ? (
                <img
                  src={currentUser.photo}
                  alt={currentUser.name}
                  className="ks-portal-avatar"
                />
              ) : (
                <div className="ks-portal-avatar placeholder">
                  {(currentUser.name || "K")[0]}
                </div>
              )}
              <div>
                <div className="ks-portal-badges">
                  <span className="ks-portal-role">
                    <ShieldCheck size={12} /> {currentUser.role.toUpperCase()} PORTAL
                  </span>
                  {isMember && <StatusBadge status={currentUser.st} />}
                </div>
                <h1>{currentUser.name}</h1>
                <p>
                  {currentUser.biz ? `${currentUser.biz} · ` : ""}
                  {currentUser.area ? `${currentUser.area}, ` : ""}
                  {currentUser.dist || "Kerala State"}
                </p>
              </div>
            </div>

            <div className="ks-portal-hero-actions">
              {currentUser.link && (
                <button
                  type="button"
                  className="ks-btn ks-btn-white ks-btn-sm"
                  onClick={() => {
                    switchLinkedAccount();
                    setTab(isMember ? "apps" : "dash");
                  }}
                >
                  <ArrowLeftRight size={13} />{" "}
                  {isMember ? "Committee Account" : "Member Account"}
                </button>
              )}
              <button
                type="button"
                className="ks-btn ks-btn-dark-ghost ks-btn-sm"
                onClick={() => {
                  resetDemoData();
                  setPaymentToast("");
                }}
                title="Restore initial sample data"
              >
                <RotateCcw size={13} /> Reset Demo
              </button>
              <button
                type="button"
                className="ks-btn ks-btn-dark-ghost ks-btn-sm"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <LogOut size={13} /> Log out
              </button>
            </div>
          </div>

          <div className="ks-pills ks-no-print" style={{ marginTop: 22 }}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`ks-pill${activeTab === t.id ? " active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* MEMBER DASHBOARD */}
          {isMember && activeTab === "dash" && (
            <div className="ks-portal-stack">
              <div className="ks-cards-3 ks-no-print">
                <div className="ks-kpi-card">
                  <span className="ks-kpi-icon blue">
                    <ShieldCheck size={20} />
                  </span>
                  <div>
                    <small>MEMBERSHIP STATUS</small>
                    <div style={{ marginTop: 4 }}>
                      <StatusBadge status={currentUser.st} />
                    </div>
                  </div>
                </div>
                <div className="ks-kpi-card">
                  <span className="ks-kpi-icon green">
                    <Award size={20} />
                  </span>
                  <div>
                    <small>KSMA MEMBER NO.</small>
                    <strong>
                      {currentUser.no ? formatKsmaNo(currentUser.no) : "Pending"}
                    </strong>
                  </div>
                </div>
                <div className="ks-kpi-card">
                  <span className="ks-kpi-icon teal">
                    <Calendar size={20} />
                  </span>
                  <div>
                    <small>VALID UNTIL</small>
                    <strong>{currentUser.valid || "Upon Approval"}</strong>
                  </div>
                </div>
              </div>

              {(currentUser.st === "pp" || currentUser.st === "due" || hasPendingPay) && (
                <div className="ks-alert-bar ks-no-print">
                  <div className="ks-alert-bar-left">
                    <span className="ks-alert-icon">
                      <CreditCard size={18} />
                    </span>
                    <div>
                      <strong>
                        {currentUser.st === "pp"
                          ? "Application Approved — Fee Payment Pending"
                          : "Membership Renewal Payment Pending"}
                      </strong>
                      <span>
                        Pay your ₹{fee} membership fee (valid for 2 years) to activate your
                        official KSMA certificate.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ks-btn ks-btn-primary ks-btn-sm"
                    onClick={() => setTab("pay")}
                  >
                    <CreditCard size={14} /> Go to Payments
                  </button>
                </div>
              )}

              {trackerIdx !== undefined && (
                <div className="ks-form-card ks-no-print">
                  <h3>Track Your Application</h3>
                  <p>Follow your enrollment from submission to digital card activation.</p>
                  <div className="ks-tracker">
                    {["Submitted", "Meghala", "District", "State", "Payment", "Active"].map(
                      (step, i) => (
                        <div
                          key={step}
                          className={`ks-track-step ${
                            i < trackerIdx ? "done" : i === trackerIdx ? "current" : ""
                          }`}
                        >
                          <span>{i < trackerIdx ? "✓" : i + 1}</span>
                          <small>{step}</small>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="ks-portal-quick-4 ks-no-print">
                <button type="button" className="ks-portal-tile" onClick={() => setTab("profile")}>
                  <User size={18} />
                  <strong>My Profile</strong>
                  <span>View &amp; edit personal and yard details</span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("card")}>
                  <Award size={18} />
                  <strong>Membership Certificate</strong>
                  <span>
                    {currentUser.st === "active"
                      ? `View or print official ${validYear - 2}–${validYear} certificate`
                      : "Unlocks and resets automatically after payment"}
                  </span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("pay")}>
                  <CreditCard size={18} />
                  <strong>Payments</strong>
                  <span>{hasPendingPay ? `₹${fee} renewal/fee due` : "All dues cleared"}</span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("notif")}>
                  <Bell size={18} />
                  <strong>Committee Alerts</strong>
                  <span>{unreadAlerts} unread notifications</span>
                </button>
              </div>

              {currentUser.st === "active" && (
                <>
                  <DigitalCard member={currentUser} certRef={certRef} />
                  {pdfError && <div className="ks-error-box ks-no-print">{pdfError}</div>}
                  <div className="ks-row-gap ks-no-print">
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary"
                      disabled={downloadingPdf}
                      onClick={handleDownloadPdf}
                    >
                      <Download size={15} />{" "}
                      {downloadingPdf ? "Generating PDF..." : "Download Certificate PDF"}
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={handlePrintCertificate}
                    >
                      <Printer size={15} /> Print Certificate
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* DEDICATED PROFILE TAB */}
          {isMember && activeTab === "profile" && (
            <div className="ks-profile-grid">
              <div className="ks-form-card ks-profile-summary">
                <div className="ks-profile-photo-wrap">
                  {activeProfile.photo ? (
                    <img src={activeProfile.photo} alt={currentUser.name} />
                  ) : (
                    <div className="ks-profile-photo-ph">
                      {(currentUser.name || "K")[0]}
                    </div>
                  )}
                  <label className="ks-btn ks-btn-outline ks-btn-sm" style={{ cursor: "pointer" }}>
                    <Upload size={13} /> Change Photo
                    <input type="file" accept="image/*" hidden onChange={handleProfilePhoto} />
                  </label>
                </div>

                <h3>{currentUser.name}</h3>
                <p className="ks-profile-biz">{currentUser.biz}</p>
                <StatusBadge status={currentUser.st} />

                <div className="ks-profile-meta-list">
                  <div>
                    <small>KSMA NUMBER</small>
                    <strong>{currentUser.no ? formatKsmaNo(currentUser.no) : "Pending"}</strong>
                  </div>
                  <div>
                    <small>MOBILE</small>
                    <strong>{currentUser.mobile}</strong>
                  </div>
                  <div>
                    <small>CHAPTER</small>
                    <strong>
                      {currentUser.area}, {currentUser.dist}
                    </strong>
                  </div>
                  <div>
                    <small>BUSINESS CATEGORY</small>
                    <strong>{businessLabel}</strong>
                  </div>
                  <div>
                    <small>ISSUE / EXPIRY</small>
                    <strong>
                      {currentUser.issue || "—"} → {currentUser.valid || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <form className="ks-form-card" onSubmit={handleSaveProfile}>
                <span className="ks-eyebrow">Member Information</span>
                <h3>Edit Profile &amp; Business Details</h3>
                <p>Keep your contact and yard address up to date for your certificate and district directory.</p>

                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>Full Name</label>
                    <input
                      required
                      value={activeProfile.name}
                      onChange={(e) =>
                        setProfileDraft({ ...activeProfile, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="ks-field">
                    <label>Date of Birth</label>
                    <input
                      type="date"
                      value={activeProfile.dob}
                      onChange={(e) =>
                        setProfileDraft({ ...activeProfile, dob: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="ks-field">
                  <label>Home Address</label>
                  <input
                    value={activeProfile.addr}
                    placeholder="House name, street, post office"
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, addr: e.target.value })
                    }
                  />
                </div>

                <div className="ks-field">
                  <label>Shop / Yard Name</label>
                  <input
                    required
                    value={activeProfile.biz}
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, biz: e.target.value })
                    }
                  />
                </div>

                <div className="ks-field">
                  <label>Business / Yard Address</label>
                  <input
                    value={activeProfile.baddr}
                    placeholder="Mudickal PO, Perumbavoor"
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, baddr: e.target.value })
                    }
                  />
                </div>

                {profileSaved && (
                  <div className="ks-inline-toast" style={{ marginBottom: 14 }}>
                    Profile updated successfully.
                  </div>
                )}

                <div className="ks-row-gap">
                  <button type="submit" className="ks-btn ks-btn-primary">
                    <CheckCircle2 size={15} /> Save Profile Changes
                  </button>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline"
                    onClick={() => setTab("card")}
                  >
                    <Award size={15} /> Preview Certificate
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* MEMBERSHIP CARD TAB */}
          {isMember && activeTab === "card" && (
            <div className="ks-portal-stack">
              {currentUser.st === "active" ? (
                <>
                  <DigitalCard member={currentUser} certRef={certRef} />
                  {pdfError && <div className="ks-error-box ks-no-print">{pdfError}</div>}
                  <div className="ks-row-gap ks-no-print">
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary"
                      disabled={downloadingPdf}
                      onClick={handleDownloadPdf}
                    >
                      <Download size={15} />{" "}
                      {downloadingPdf ? "Generating PDF..." : "Download Certificate PDF"}
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={handlePrintCertificate}
                    >
                      <Printer size={15} /> Print Certificate
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={() => setTab("profile")}
                    >
                      <User size={15} /> Edit Profile Details
                    </button>
                  </div>
                </>
              ) : (
                <div className="ks-form-card">
                  <h3>Membership Certificate Unavailable</h3>
                  <p style={{ marginBottom: 14 }}>
                    Current status: <StatusBadge status={currentUser.st} />. Complete
                    approvals and fee payment to unlock your official KSMA certificate.
                  </p>
                  {hasPendingPay && (
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary ks-btn-sm"
                      onClick={() => setTab("pay")}
                    >
                      <CreditCard size={14} /> Complete Fee Payment
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* PAYMENTS TAB */}
          {isMember && activeTab === "pay" && (
            <div className="ks-portal-stack">
              {paymentToast && (
                <div className="ks-alert-bar" style={{ background: "#ecfdf5", borderColor: "#a7f3d0" }}>
                  <div className="ks-alert-bar-left">
                    <span className="ks-alert-icon" style={{ background: "#d1fae5", color: "#047857" }}>
                      <CheckCircle2 size={18} />
                    </span>
                    <div>
                      <strong>Certificate Renewed &amp; Reset</strong>
                      <span>{paymentToast}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ks-btn ks-btn-green ks-btn-sm"
                    onClick={() => setTab("card")}
                  >
                    <Award size={14} /> View Updated Certificate
                  </button>
                </div>
              )}

              {["pp", "due", "expired"].includes(currentUser.st) &&
                !myPays.some((p) => p.st === "p_pending" || p.st === "p_sub") && (
                  <div className="ks-form-card ks-row-between">
                    <div>
                      <strong style={{ fontSize: 18 }}>₹{fee}</strong>{" "}
                      <span style={{ fontSize: 12.5, color: "#6b7d92" }}>
                        (KSMA Membership Renewal — valid for 2 years)
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <StatusBadge status={currentUser.st} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary"
                      onClick={() => handlePayNow(null)}
                    >
                      <CreditCard size={14} /> Pay Now &amp; Reset Certificate
                    </button>
                  </div>
                )}

              {myPays.length === 0 && !["pp", "due", "expired"].includes(currentUser.st) ? (
                <div className="ks-form-card">No payment records yet.</div>
              ) : (
                [...myPays].reverse().map((p) => (
                  <div key={p.id} className="ks-form-card ks-row-between">
                    <div>
                      <strong style={{ fontSize: 18 }}>₹{p.amt}</strong>{" "}
                      <span style={{ fontSize: 12.5, color: "#6b7d92" }}>
                        (KSMA Membership — valid for 2 years)
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <StatusBadge status={p.st} />{" "}
                        {p.ref && (
                          <span style={{ fontSize: 12, color: "#526478", marginLeft: 8 }}>
                            Ref: {p.ref}
                          </span>
                        )}
                      </div>
                    </div>
                    {(p.st === "p_pending" || p.st === "p_sub") && (
                      <button
                        type="button"
                        className="ks-btn ks-btn-primary"
                        onClick={() => handlePayNow(p.id)}
                      >
                        <CreditCard size={14} /> Pay Now &amp; Reset Certificate
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ALERTS TAB */}
          {isMember && activeTab === "notif" && (
            <div className="ks-portal-stack">
              {myAlerts.length === 0 ? (
                <div className="ks-form-card">No alerts yet.</div>
              ) : (
                myAlerts.map((a) => (
                  <div
                    key={a.id}
                    className="ks-form-card ks-row-between"
                    style={{ opacity: a.read ? 0.65 : 1 }}
                  >
                    <span className="ks-row-gap" style={{ alignItems: "center" }}>
                      <Bell size={15} color="#0d3867" /> {a.text}
                    </span>
                    {!a.read && (
                      <button
                        type="button"
                        className="ks-btn ks-btn-outline ks-btn-sm"
                        onClick={() => markAlertRead(a.id)}
                      >
                        <Check size={13} /> Mark read
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* COMMITTEE KPI ROW */}
          {!isMember && (
            <div className="ks-dir-stats" style={{ marginBottom: 20 }}>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <Users size={16} />
                </span>
                <div>
                  <strong>{pendingApps.length}</strong>
                  <span>Pending Approvals</span>
                </div>
              </div>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <CreditCard size={16} />
                </span>
                <div>
                  <strong>{pendingPays.length}</strong>
                  <span>Payment Verifications</span>
                </div>
              </div>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <CheckCircle2 size={16} />
                </span>
                <div>
                  <strong>{scopedMembers.filter((m) => m.st === "active").length}</strong>
                  <span>Active Members</span>
                </div>
              </div>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <Award size={16} />
                </span>
                <div>
                  <strong>
                    ₹
                    {pays
                      .filter((p) => p.st === "p_ok")
                      .reduce((sum, p) => sum + p.amt, 0)}
                  </strong>
                  <span>Fees Collected</span>
                </div>
              </div>
            </div>
          )}

          {/* COMMITTEE APPROVALS */}
          {!isMember && activeTab === "apps" && (
            <div className="ks-portal-stack">
              <div className="ks-form-card">
                <h3>
                  Applications Queue (<StatusBadge status={stageForRole} />)
                </h3>
                {pendingApps.length === 0 ? (
                  <p style={{ marginTop: 10 }}>No pending applications at this stage.</p>
                ) : (
                  <div className="ks-portal-stack" style={{ marginTop: 14 }}>
                    {pendingApps.map((m) => (
                      <div key={m.id} className="ks-desk-card ks-row-between">
                        <div className="ks-row-gap" style={{ alignItems: "center" }}>
                          {m.photo ? (
                            <img
                              src={m.photo}
                              alt={m.name}
                              style={{
                                width: 64,
                                height: 74,
                                borderRadius: 12,
                                objectFit: "cover",
                                objectPosition: "center top",
                                border: "1.5px solid #d5e1f0",
                              }}
                            />
                          ) : (
                            <span className="ks-avatar-ph">{(m.name || "M")[0]}</span>
                          )}
                          <div>
                            <strong>{m.name}</strong> · {m.biz}
                            <p style={{ marginTop: 2 }}>
                              {m.area}, {m.dist} · {m.mobile}
                            </p>
                            <small style={{ color: "#6b7d92" }}>
                              History: {(m.h || []).join(" → ")}
                            </small>
                          </div>
                        </div>
                        <div className="ks-row-gap">
                          <button
                            type="button"
                            className="ks-btn ks-btn-green ks-btn-sm"
                            onClick={() => approveMember(m.id, true)}
                          >
                            <Check size={13} /> Approve
                          </button>
                          <button
                            type="button"
                            className="ks-btn ks-btn-outline ks-btn-sm"
                            onClick={() => approveMember(m.id, false)}
                          >
                            <X size={13} /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pendingPays.length > 0 && (
                <div className="ks-form-card">
                  <h3>Pending Payment Verifications</h3>
                  <div className="ks-portal-stack" style={{ marginTop: 14 }}>
                    {pendingPays.map((p) => {
                      const mem = users.find((u) => u.id === p.mid);
                      return (
                        <div key={p.id} className="ks-desk-card ks-row-between">
                          <div>
                            <strong>{mem?.name}</strong> — ₹{p.amt}
                            <p style={{ marginTop: 2 }}>{mem?.biz}</p>
                          </div>
                          <button
                            type="button"
                            className="ks-btn ks-btn-primary ks-btn-sm"
                            onClick={() => verifyPayment(p.id)}
                          >
                            Verify Payment &amp; Issue Card
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MEMBERS DIRECTORY */}
          {!isMember && activeTab === "members" && (
            <div className="ks-form-card">
              <div className="ks-row-between" style={{ marginBottom: 14 }}>
                <div>
                  <h3>Members Directory</h3>
                  <div className="ks-pills" style={{ margin: "10px 0 0" }}>
                    {[
                      { id: "all", label: "All" },
                      { id: "active", label: "Active" },
                      { id: "due", label: "Due" },
                      { id: "pending", label: "In Review" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`ks-pill${statusFilter === f.id ? " active" : ""}`}
                        onClick={() => setStatusFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  style={{
                    padding: "9px 12px",
                    borderRadius: 8,
                    border: "1px solid #dce5f0",
                    width: "100%",
                    maxWidth: 260,
                  }}
                  placeholder="Search name, business, or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div style={{ overflowX: "auto" }}>
                <table className="ks-table">
                  <thead>
                    <tr>
                      <th>Name &amp; Business</th>
                      <th>Member No.</th>
                      <th>Chapter</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scopedMembers
                      .filter((m) => {
                        if (statusFilter === "active") return m.st === "active";
                        if (statusFilter === "due") return m.st === "due";
                        if (statusFilter === "pending") {
                          return ["pl", "pd", "ps", "pp"].includes(m.st);
                        }
                        return true;
                      })
                      .filter((m) =>
                        `${m.name} ${m.biz} ${m.no || ""} ${m.area}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
                      )
                      .map((m) => (
                        <tr key={m.id}>
                          <td>
                            <strong>{m.name}</strong>
                            <div style={{ fontSize: 12, color: "#6b7d92" }}>{m.biz}</div>
                          </td>
                          <td>{m.no ? formatKsmaNo(m.no) : "—"}</td>
                          <td>
                            {m.area}, {m.dist}
                          </td>
                          <td>
                            <StatusBadge status={m.st} />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="ks-btn ks-btn-outline ks-btn-sm"
                              onClick={() => setInspectedMember(m)}
                            >
                              <Eye size={13} /> View
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PUBLISH NOTICE */}
          {!isMember && activeTab === "notices" && (
            <form className="ks-form-card" onSubmit={handlePublishNotice}>
              <h3>Publish a Notice</h3>
              <p>Published notices immediately appear on the public Notices page.</p>
              <div className="ks-field">
                <label>Notice Title *</label>
                <input
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="Enter notice title"
                />
              </div>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>Category</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  >
                    <option>Meetings</option>
                    <option>Campaigns</option>
                    <option>General</option>
                  </select>
                </div>
                <div className="ks-field">
                  <label>Level</label>
                  <select
                    value={noticeForm.level}
                    onChange={(e) => setNoticeForm({ ...noticeForm, level: e.target.value })}
                  >
                    <option value="state">State level</option>
                    <option value="district">District level</option>
                    <option value="local">Meghala level</option>
                  </select>
                </div>
              </div>
              <div className="ks-field">
                <label>Summary *</label>
                <textarea
                  required
                  rows={3}
                  value={noticeForm.summary}
                  onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
                  placeholder="Enter notice summary..."
                />
              </div>
              <label className="ks-check-row">
                <input
                  type="checkbox"
                  checked={noticeForm.important}
                  onChange={(e) => setNoticeForm({ ...noticeForm, important: e.target.checked })}
                />
                <span>Mark as important</span>
              </label>
              {noticeSent && (
                <div className="ks-inline-toast" style={{ marginBottom: 12 }}>
                  Notice published to the Notices board.
                </div>
              )}
              <button type="submit" className="ks-btn ks-btn-primary ks-btn-sm">
                <FileText size={14} /> Publish Notice
              </button>
            </form>
          )}

          {/* REPORTS & ADMIN */}
          {!isMember && activeTab === "reports" && (
            <div className="ks-portal-stack">
              <div className="ks-form-card ks-row-between">
                <div>
                  <h3>Membership Fee Setting (2 Years)</h3>
                  <p>Applies to newly approved applications across Kerala.</p>
                </div>
                <div className="ks-row-gap" style={{ alignItems: "center" }}>
                  <strong style={{ fontSize: 18 }}>₹{fee}</strong>
                  {currentUser.role === "admin" && (
                    <input
                      type="number"
                      value={fee}
                      onChange={(e) => setFee(Number(e.target.value) || 1000)}
                      style={{
                        width: 100,
                        padding: "6px 10px",
                        borderRadius: 8,
                        border: "1px solid #dce5f0",
                      }}
                    />
                  )}
                </div>
              </div>

              <div className="ks-form-card">
                <div className="ks-row-between" style={{ marginBottom: 12 }}>
                  <h3>
                    <Users size={16} /> Audit Log
                  </h3>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline ks-btn-sm"
                    onClick={exportCsv}
                  >
                    <Download size={13} /> Export CSV
                  </button>
                </div>
                <ul style={{ fontSize: 13, color: "#526478", lineHeight: 1.8 }}>
                  {logs.map((entry, idx) => (
                    <li key={idx}>• {entry}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* INSPECT MEMBER MODAL */}
      {inspectedMember && (
        <div
          className="ks-modal-backdrop ks-no-print"
          onClick={() => setInspectedMember(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="ks-modal"
            style={{ width: "min(760px, 100%)", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ks-modal-head">
              <div>
                <StatusBadge status={inspectedMember.st} />
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0a2542", marginTop: 6 }}>
                  {inspectedMember.name}
                </h3>
                <p style={{ fontSize: 13, color: "#526478" }}>
                  <Building2 size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.biz} ·{" "}
                  <MapPin size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.area}, {inspectedMember.dist} ·{" "}
                  <Phone size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.mobile}
                </p>
              </div>
              <button
                type="button"
                className="ks-modal-close"
                onClick={() => setInspectedMember(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {inspectedMember.st === "active" ? (
              <DigitalCard member={inspectedMember} />
            ) : (
              <div className="ks-directory-note">
                History: {(inspectedMember.h || []).join(" → ")}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

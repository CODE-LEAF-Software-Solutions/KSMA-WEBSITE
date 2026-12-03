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
import { BUSINESS_TYPES, PORTAL_AREAS, STATUS_LABELS, usePortal } from "../data/portalStore";
import { KSMA_ORG } from "../data/ksmaData";
import { distName, pickLang, tx } from "../data/translations";
import "./Pages.css";

function StatusBadge({ status, lang = "en" }) {
  const info = STATUS_LABELS[status] || { en: status, ml: status, ta: status, tone: "slate" };
  return <span className={`ks-status-badge ${info.tone}`}>{pickLang(lang, info)}</span>;
}

const ROLE_LABELS = {
  member: { en: "MEMBER PORTAL", ml: "മെമ്പർ പോർട്ടൽ", ta: "உறுப்பினர் போர்டல்" },
  local: { en: "MEGHALA PORTAL", ml: "മേഖലാ പോർട്ടൽ", ta: "மேகலா போர்டல்" },
  district: { en: "DISTRICT PORTAL", ml: "ജില്ലാ പോർട്ടൽ", ta: "மாவட்ட போர்டல்" },
  state: { en: "STATE PORTAL", ml: "സംസ്ഥാന പോർട്ടൽ", ta: "மாநில போர்டல்" },
  admin: { en: "ADMIN PORTAL", ml: "അഡ്മിൻ പോർട്ടൽ", ta: "நிர்வாக போர்டல்" },
};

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

export default function Portal({ lang = "en" }) {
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
    dist: currentUser?.dist || "Ernakulam",
    meghala: currentUser?.area || PORTAL_AREAS[currentUser?.dist || "Ernakulam"]?.[0] || "",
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
      tx(
        lang,
        `Payment ${ref} completed. Your Membership Certificate has been reset and renewed for 2 years.`,
        `പേയ്മെന്റ് (${ref}) പൂർത്തിയായി. നിങ്ങളുടെ അംഗത്വ സർട്ടിഫിക്കറ്റ് 2 വർഷത്തേക്ക് പുതുക്കി.`,
        `கட்டணம் (${ref}) வெற்றிகரமாக முடிந்தது. உங்கள் உறுப்பினர் சான்றிதழ் 2 ஆண்டுகளுக்குப் புதுப்பிக்கப்பட்டது.`
      )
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
      setPdfError(
        tx(
          lang,
          "Could not generate PDF directly. Please use Print Certificate instead.",
          "PDF നേരിട്ട് തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല. ദയവായി പ്രിന്റ് ബട്ടൺ ഉപയോഗിക്കുക.",
          "PDF நேரடியாக உருவாக்க முடியவில்லை. தயவுசெய்து Print பொத்தானைப் பயன்படுத்தவும்."
        )
      );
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
    setNoticeForm((prev) => ({
      ...prev,
      title: "",
      summary: "",
      important: false,
    }));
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
    { id: "dash", label: tx(lang, "Dashboard", "ഡാഷ്ബോർഡ്", "முகப்புப் பக்கம்") },
    { id: "profile", label: tx(lang, "My Profile", "എന്റെ പ്രൊഫൈൽ", "என் சுயவிவரம்") },
    { id: "card", label: tx(lang, "Membership Card", "അംഗത്വ കാർഡ്", "உறுப்பினர் அட்டை") },
    {
      id: "pay",
      label: `${tx(lang, "Payments", "പേയ്മെന്റുകൾ", "கட்டணங்கள்")}${
        hasPendingPay ? tx(lang, " (Due)", " (അടയ്ക്കാനുണ്ട്)", " (நிலுவை)") : ""
      }`,
    },
    { id: "notif", label: `${tx(lang, "Alerts", "അറിയിപ്പുകൾ", "அறிவிப்புகள்")} (${unreadAlerts})` },
  ];

  const adminTabs = [
    ...(stageForRole
      ? [{ id: "apps", label: `${tx(lang, "Approvals", "അനുമതികൾ", "ஒப்புதல்கள்")} (${pendingApps.length})` }]
      : []),
    { id: "members", label: `${tx(lang, "Members", "അംഗങ്ങൾ", "உறுப்பினர்கள்")} (${scopedMembers.length})` },
    { id: "notices", label: tx(lang, "Publish Notice", "അറിയിപ്പ് പ്രസിദ്ധീകരിക്കുക", "அறிவிப்பு வெளியிட") },
    { id: "reports", label: tx(lang, "Reports", "റിപ്പോർട്ടുകൾ", "அறிக்கைகள்") },
  ];

  const tabs = isMember ? memberTabs : adminTabs;
  const activeTab = tabs.some((t) => t.id === tab) ? tab : tabs[0]?.id;

  const businessObj = BUSINESS_TYPES.find((b) => b.key === currentUser.btype);
  const businessLabel = businessObj
    ? pickLang(lang, businessObj)
    : tx(lang, "Mixed scrap & recycling", "മിക്സഡ് സ്ക്രാപ്പ്", "கலப்பு ஸ்கிராப்");
  const roleBadgeText = pickLang(
    lang,
    ROLE_LABELS[currentUser.role] || {
      en: `${currentUser.role.toUpperCase()} PORTAL`,
      ml: `${currentUser.role.toUpperCase()} പോർട്ടൽ`,
      ta: `${currentUser.role.toUpperCase()} போர்டல்`,
    }
  );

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
                    <ShieldCheck size={12} /> {roleBadgeText}
                  </span>
                  {isMember && <StatusBadge status={currentUser.st} lang={lang} />}
                </div>
                <h1>{currentUser.name}</h1>
                <p>
                  {currentUser.biz ? `${currentUser.biz} · ` : ""}
                  {currentUser.area ? `${currentUser.area}, ` : ""}
                  {currentUser.dist
                    ? distName(lang, currentUser.dist)
                    : tx(lang, "Kerala State", "കേരള സംസ്ഥാനം", "கேரள மாநிலம்")}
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
                  {isMember
                    ? tx(lang, "Committee Account", "കമ്മിറ്റി അക്കൗണ്ട്", "குழு கணக்கு")
                    : tx(lang, "Member Account", "മെമ്പർ അക്കൗണ്ട്", "உறுப்பினர் கணக்கு")}
                </button>
              )}
              <button
                type="button"
                className="ks-btn ks-btn-dark-ghost ks-btn-sm"
                onClick={() => {
                  resetDemoData();
                  setPaymentToast("");
                }}
                title={tx(lang, "Restore initial sample data", "ഡെമോ വിവരങ്ങൾ പുനഃസ്ഥാപിക്കുക", "மாதிரி தரவை மீட்டமைக்கவும்")}
              >
                <RotateCcw size={13} /> {tx(lang, "Reset Demo", "ഡെമോ റീസെറ്റ്", "மாதிரி மீட்டமை")}
              </button>
              <button
                type="button"
                className="ks-btn ks-btn-dark-ghost ks-btn-sm"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <LogOut size={13} /> {tx(lang, "Log out", "ലോഗ് ഔട്ട്", "வெளியேறு")}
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
                    <small>{tx(lang, "MEMBERSHIP STATUS", "അംഗത്വ നില", "உறுப்பினர் நிலை")}</small>
                    <div style={{ marginTop: 4 }}>
                      <StatusBadge status={currentUser.st} lang={lang} />
                    </div>
                  </div>
                </div>
                <div className="ks-kpi-card">
                  <span className="ks-kpi-icon green">
                    <Award size={20} />
                  </span>
                  <div>
                    <small>{tx(lang, "KSMA MEMBER NO.", "KSMA അംഗത്വ നമ്പർ", "KSMA உறுப்பினர் எண்")}</small>
                    <strong>
                      {currentUser.no
                        ? formatKsmaNo(currentUser.no)
                        : tx(lang, "Pending", "കാത്തിരിക്കുന്നു", "நிலுவை")}
                    </strong>
                  </div>
                </div>
                <div className="ks-kpi-card">
                  <span className="ks-kpi-icon teal">
                    <Calendar size={20} />
                  </span>
                  <div>
                    <small>{tx(lang, "VALID UNTIL", "കാലാവധി", "செல்லுபடியாகும் தேதி")}</small>
                    <strong>
                      {currentUser.valid || tx(lang, "Upon Approval", "അനുമതിക്ക് ശേഷം", "ஒப்புதலுக்குப் பிறகு")}
                    </strong>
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
                          ? tx(
                              lang,
                              "Application Approved — Fee Payment Pending",
                              "അപേക്ഷ അംഗീകരിച്ചു — ഫീസ് അടയ്ക്കാനുണ്ട്",
                              "விண்ணப்பம் ஏற்கப்பட்டது — கட்டணம் நிலுவையில்"
                            )
                          : tx(
                              lang,
                              "Membership Renewal Payment Pending",
                              "അംഗത്വ പുതുക്കൽ ഫീസ് അടയ്ക്കാനുണ്ട്",
                              "உறுப்பினர் புதுப்பிப்பு கட்டணம் நிலுவையில்"
                            )}
                      </strong>
                      <span>
                        {tx(
                          lang,
                          `Pay your ₹${fee} membership fee (valid for 2 years) to activate your official KSMA certificate.`,
                          `ഔദ്യോഗിക KSMA സർട്ടിഫിക്കറ്റ് ലഭിക്കാൻ ₹${fee} അംഗത്വ ഫീസ് അടയ്ക്കുക (2 വർഷ കാലാവധി).`,
                          `அதிகாரப்பூர்வ KSMA சான்றிதழைப் பெற ₹${fee} உறுப்பினர் கட்டணத்தைச் செலுத்துங்கள் (2 ஆண்டுகள் செல்லுபடி).`
                        )}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ks-btn ks-btn-primary ks-btn-sm"
                    onClick={() => setTab("pay")}
                  >
                    <CreditCard size={14} /> {tx(lang, "Go to Payments", "പേയ്മെന്റിലേക്ക് പോകുക", "கட்டணத்திற்குச் செல்லவும்")}
                  </button>
                </div>
              )}

              {trackerIdx !== undefined && (
                <div className="ks-form-card ks-no-print">
                  <h3>{tx(lang, "Track Your Application", "അപേക്ഷയുടെ നിലവാരം അറിയുക", "விண்ணப்ப நிலையைக் கண்காணிக்கவும்")}</h3>
                  <p>
                    {tx(
                      lang,
                      "Follow your enrollment from submission to digital card activation.",
                      "സമർപ്പണം മുതൽ ഡിജിറ്റൽ കാർഡ് ലഭിക്കുന്നതുവരെയുള്ള ഘട്ടങ്ങൾ.",
                      "சமர்ப்பிப்பு முதல் டிஜிட்டல் அட்டை செயல்படும் வரை பின்தொடரவும்."
                    )}
                  </p>
                  <div className="ks-tracker">
                    {[
                      { key: "Submitted", en: "Submitted", ml: "സമർപ്പിച്ചു", ta: "சமர்ப்பித்தது" },
                      { key: "Meghala", en: "Meghala", ml: "മേഖല", ta: "மேகலா" },
                      { key: "District", en: "District", ml: "ജില്ല", ta: "மாவட்டம்" },
                      { key: "State", en: "State", ml: "സംസ്ഥാനം", ta: "மாநிலம்" },
                      { key: "Payment", en: "Payment", ml: "പേയ്മെന്റ്", ta: "கட்டணம்" },
                      { key: "Active", en: "Active", ml: "സജീവം", ta: "செயலில்" },
                    ].map((step, i) => (
                      <div
                        key={step.key}
                        className={`ks-track-step ${
                          i < trackerIdx ? "done" : i === trackerIdx ? "current" : ""
                        }`}
                      >
                        <span>{i < trackerIdx ? "✓" : i + 1}</span>
                        <small>{pickLang(lang, step)}</small>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="ks-portal-quick-4 ks-no-print">
                <button type="button" className="ks-portal-tile" onClick={() => setTab("profile")}>
                  <User size={18} />
                  <strong>{tx(lang, "My Profile", "എന്റെ പ്രൊഫൈൽ", "என் சுயவிவரம்")}</strong>
                  <span>
                    {tx(
                      lang,
                      "View & edit personal and yard details",
                      "വ്യക്തിഗതവും സ്ഥാപനപരവുമായ വിവരങ്ങൾ കാണുക / തിരുത്തുക",
                      "தனிப்பட்ட & கிடங்கு விவரங்களைப் பார்க்கவும் திருத்தவும்"
                    )}
                  </span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("card")}>
                  <Award size={18} />
                  <strong>{tx(lang, "Membership Certificate", "അംഗത്വ സർട്ടിഫിക്കറ്റ്", "உறுப்பினர் சான்றிதழ்")}</strong>
                  <span>
                    {currentUser.st === "active"
                      ? tx(
                          lang,
                          `View or print official ${validYear - 2}–${validYear} certificate`,
                          `ഔദ്യോഗിക ${validYear - 2}–${validYear} സർട്ടിഫിക്കറ്റ് കാണുക / പ്രിന്റ് ചെയ്യുക`,
                          `அதிகாரப்பூர்வ ${validYear - 2}–${validYear} சான்றிதழைப் பார்க்க / அச்சிட`
                        )
                      : tx(
                          lang,
                          "Unlocks and resets automatically after payment",
                          "പേയ്മെന്റിന് ശേഷം സർട്ടിഫിക്കറ്റ് സ്വയം ലഭ്യമാകും",
                          "கட்டணத்திற்குப் பிறகு சான்றிதழ் தானாகத் திறக்கும்"
                        )}
                  </span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("pay")}>
                  <CreditCard size={18} />
                  <strong>{tx(lang, "Payments", "പേയ്മെന്റുകൾ", "கட்டணங்கள்")}</strong>
                  <span>
                    {hasPendingPay
                      ? tx(lang, `₹${fee} renewal/fee due`, `₹${fee} അടയ്ക്കാനുണ്ട്`, `₹${fee} நிலுவையில்`)
                      : tx(lang, "All dues cleared", "എല്ലാ തുകയും അടച്ചു", "அனைத்து கட்டணமும் முடிந்தது")}
                  </span>
                </button>
                <button type="button" className="ks-portal-tile" onClick={() => setTab("notif")}>
                  <Bell size={18} />
                  <strong>{tx(lang, "Committee Alerts", "കമ്മിറ്റി അറിയിപ്പുകൾ", "குழு அறிவிப்புகள்")}</strong>
                  <span>
                    {unreadAlerts}{" "}
                    {tx(lang, "unread notifications", "വായിക്കാത്ത അറിയിപ്പുകൾ", "படிக்காத அறிவிப்புகள்")}
                  </span>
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
                      {downloadingPdf
                        ? tx(lang, "Generating PDF...", "PDF തയ്യാറാക്കുന്നു...", "PDF தயாராகிறது...")
                        : tx(lang, "Download Certificate PDF", "സർട്ടിഫിക്കറ്റ് PDF ഡൗൺലോഡ്", "சான்றிதழ் PDF பதிவிறக்கவும்")}
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={handlePrintCertificate}
                    >
                      <Printer size={15} /> {tx(lang, "Print Certificate", "സർട്ടിഫിക്കറ്റ് പ്രിന്റ് ചെയ്യുക", "சான்றிதழை அச்சிடு")}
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
                    <Upload size={13} /> {tx(lang, "Change Photo", "ഫോട്ടോ മാറ്റുക", "படத்தை மாற்றவும்")}
                    <input type="file" accept="image/*" hidden onChange={handleProfilePhoto} />
                  </label>
                </div>

                <h3>{currentUser.name}</h3>
                <p className="ks-profile-biz">{currentUser.biz}</p>
                <StatusBadge status={currentUser.st} lang={lang} />

                <div className="ks-profile-meta-list">
                  <div>
                    <small>{tx(lang, "KSMA NUMBER", "KSMA നമ്പർ", "KSMA எண்")}</small>
                    <strong>
                      {currentUser.no ? formatKsmaNo(currentUser.no) : tx(lang, "Pending", "കാത്തിരിക്കുന്നു", "நிலுவை")}
                    </strong>
                  </div>
                  <div>
                    <small>{tx(lang, "MOBILE", "മൊബൈൽ", "மொபைல்")}</small>
                    <strong>{currentUser.mobile}</strong>
                  </div>
                  <div>
                    <small>{tx(lang, "CHAPTER", "യൂണിറ്റ്", "பிரிவு")}</small>
                    <strong>
                      {currentUser.area}, {distName(lang, currentUser.dist)}
                    </strong>
                  </div>
                  <div>
                    <small>{tx(lang, "BUSINESS CATEGORY", "വ്യാപാര വിഭാഗം", "வணிக வகை")}</small>
                    <strong>{businessLabel}</strong>
                  </div>
                  <div>
                    <small>{tx(lang, "ISSUE / EXPIRY", "നൽകിയത് / കാലാവധി", "வழங்கப்பட்டது / முடிவு")}</small>
                    <strong>
                      {currentUser.issue || "—"} → {currentUser.valid || "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <form className="ks-form-card" onSubmit={handleSaveProfile}>
                <span className="ks-eyebrow">{tx(lang, "Member Information", "അംഗത്വ വിവരങ്ങൾ", "உறுப்பினர் தகவல்")}</span>
                <h3>{tx(lang, "Edit Profile & Business Details", "പ്രൊഫൈലും സ്ഥാപന വിവരങ്ങളും തിരുത്തുക", "சுயவிவரம் & வணிக விவரங்களைத் திருத்தவும்")}</h3>
                <p>
                  {tx(
                    lang,
                    "Keep your contact and yard address up to date for your certificate and district directory.",
                    "സർട്ടിഫിക്കറ്റിനും ജില്ലാ ഡയറക്ടറിക്കുമായി നിങ്ങളുടെ ഫോൺ, മേൽവിലാസ വിവരങ്ങൾ പുതുക്കി സൂക്ഷിക്കുക.",
                    "உங்கள் சான்றிதழ் மற்றும் மாவட்டப் பட்டியலுக்குத் தொடர்பு மற்றும் கிடங்கு முகவரியைப் புதுப்பித்த நிலையில் வைத்திருக்கவும்."
                  )}
                </p>

                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>{tx(lang, "Full Name", "മുഴുവൻ പേര്", "முழுப் பெயர்")}</label>
                    <input
                      required
                      value={activeProfile.name}
                      onChange={(e) =>
                        setProfileDraft({ ...activeProfile, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Date of Birth", "ജനനത്തീയതി", "பிறந்த தேதி")}</label>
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
                  <label>{tx(lang, "Home Address", "വീട്ടുപേര് / മേൽവിലാസം", "வீட்டு முகவரி")}</label>
                  <input
                    value={activeProfile.addr}
                    placeholder={tx(lang, "House name, street, post office", "വീട്ടുപേര്, തെരുവ്, പോസ്റ്റ് ഓഫീസ്", "வீட்டுப் பெயர், தெரு, அஞ்சல் அலுவலகம்")}
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, addr: e.target.value })
                    }
                  />
                </div>

                <div className="ks-field">
                  <label>{tx(lang, "Shop / Yard Name", "കടയുടെ / യാർഡിന്റെ പേര്", "கடை / கிடங்கு பெயர்")}</label>
                  <input
                    required
                    value={activeProfile.biz}
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, biz: e.target.value })
                    }
                  />
                </div>

                <div className="ks-field">
                  <label>{tx(lang, "Business / Yard Address", "സ്ഥാപനത്തിന്റെ മേൽവിലാസം", "வணிக / கிடங்கு முகவரி")}</label>
                  <input
                    value={activeProfile.baddr}
                    placeholder={tx(lang, "Mudickal PO, Perumbavoor", "മുടിക്കൽ പി.ഒ, പെരുമ്പാവൂർ", "முடிக்கல் அஞ்சல், பெரும்பாவூர்")}
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, baddr: e.target.value })
                    }
                  />
                </div>

                {profileSaved && (
                  <div className="ks-inline-toast" style={{ marginBottom: 14 }}>
                    {tx(lang, "Profile updated successfully.", "പ്രൊഫൈൽ വിജയകരമായി പുതുക്കി.", "சுயவிவரம் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது.")}
                  </div>
                )}

                <div className="ks-row-gap">
                  <button type="submit" className="ks-btn ks-btn-primary">
                    <CheckCircle2 size={15} /> {tx(lang, "Save Profile Changes", "മാറ്റങ്ങൾ സേവ് ചെയ്യുക", "மாற்றங்களைச் சேமிக்கவும்")}
                  </button>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline"
                    onClick={() => setTab("card")}
                  >
                    <Award size={15} /> {tx(lang, "Preview Certificate", "സർട്ടിഫിക്കറ്റ് കാണുക", "சான்றிதழைப் பார்க்க")}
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
                      {downloadingPdf
                        ? tx(lang, "Generating PDF...", "PDF തയ്യാറാക്കുന്നു...", "PDF தயாராகிறது...")
                        : tx(lang, "Download Certificate PDF", "സർട്ടിഫിക്കറ്റ് PDF ഡൗൺലോഡ്", "சான்றிதழ் PDF பதிவிறக்கவும்")}
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={handlePrintCertificate}
                    >
                      <Printer size={15} /> {tx(lang, "Print Certificate", "സർട്ടിഫിക്കറ്റ് പ്രിന്റ് ചെയ്യുക", "சான்றிதழை அச்சிடு")}
                    </button>
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline"
                      onClick={() => setTab("profile")}
                    >
                      <User size={15} /> {tx(lang, "Edit Profile Details", "പ്രൊഫൈൽ തിരുത്തുക", "சுயவிவரத்தைத் திருத்து")}
                    </button>
                  </div>
                </>
              ) : (
                <div className="ks-form-card">
                  <h3>{tx(lang, "Membership Certificate Unavailable", "അംഗത്വ സർട്ടിഫിക്കറ്റ് ലഭ്യമല്ല", "உறுப்பினர் சான்றிதழ் கிடைக்கவில்லை")}</h3>
                  <p style={{ marginBottom: 14 }}>
                    {tx(lang, "Current status:", "നിലവിലെ സ്ഥിതി:", "தற்போதைய நிலை:")}{" "}
                    <StatusBadge status={currentUser.st} lang={lang} />.{" "}
                    {tx(
                      lang,
                      "Complete approvals and fee payment to unlock your official KSMA certificate.",
                      "ഔദ്യോഗിക സർട്ടിഫിക്കറ്റ് ലഭിക്കാൻ അനുമതികളും ഫീസ് പേയ്മെന്റും പൂർത്തിയാക്കുക.",
                      "அதிகாரப்பூர்வ சான்றிதழைத் திறக்க ஒப்புதல்கள் மற்றும் கட்டணத்தை முடிக்கவும்."
                    )}
                  </p>
                  {hasPendingPay && (
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary ks-btn-sm"
                      onClick={() => setTab("pay")}
                    >
                      <CreditCard size={14} /> {tx(lang, "Complete Fee Payment", "ഫീസ് അടയ്ക്കുക", "கட்டணத்தை முடிக்கவும்")}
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
                      <strong>{tx(lang, "Certificate Renewed & Reset", "സർട്ടിഫിക്കറ്റ് പുതുക്കി", "சான்றிதழ் புதுப்பிக்கப்பட்டது")}</strong>
                      <span>{paymentToast}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ks-btn ks-btn-green ks-btn-sm"
                    onClick={() => setTab("card")}
                  >
                    <Award size={14} /> {tx(lang, "View Updated Certificate", "പുതിയ സർട്ടിഫിക്കറ്റ് കാണുക", "புதுப்பிக்கப்பட்ட சான்றிதழைப் பார்க்க")}
                  </button>
                </div>
              )}

              {["pp", "due", "expired"].includes(currentUser.st) &&
                !myPays.some((p) => p.st === "p_pending" || p.st === "p_sub") && (
                  <div className="ks-form-card ks-row-between">
                    <div>
                      <strong style={{ fontSize: 18 }}>₹{fee}</strong>{" "}
                      <span style={{ fontSize: 12.5, color: "#6b7d92" }}>
                        {tx(lang, "(KSMA Membership Renewal — valid for 2 years)", "(KSMA അംഗത്വ പുതുക്കൽ — 2 വർഷ കാലാവധി)", "(KSMA உறுப்பினர் புதுப்பிப்பு — 2 ஆண்டுகள் செல்லுபடி)")}
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <StatusBadge status={currentUser.st} lang={lang} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ks-btn ks-btn-primary"
                      onClick={() => handlePayNow(null)}
                    >
                      <CreditCard size={14} /> {tx(lang, "Pay Now & Reset Certificate", "പണമടച്ച് സർട്ടിഫിക്കറ്റ് പുതുക്കുക", "செலுத்தி சான்றிதழைப் புதுப்பிக்கவும்")}
                    </button>
                  </div>
                )}

              {myPays.length === 0 && !["pp", "due", "expired"].includes(currentUser.st) ? (
                <div className="ks-form-card">{tx(lang, "No payment records yet.", "പേയ്മെന്റ് രേഖകളൊന്നുമില്ല.", "கட்டணப் பதிவுகள் எதுவும் இல்லை.")}</div>
              ) : (
                [...myPays].reverse().map((p) => (
                  <div key={p.id} className="ks-form-card ks-row-between">
                    <div>
                      <strong style={{ fontSize: 18 }}>₹{p.amt}</strong>{" "}
                      <span style={{ fontSize: 12.5, color: "#6b7d92" }}>
                        {tx(lang, "(KSMA Membership — valid for 2 years)", "(KSMA അംഗത്വം — 2 വർഷ കാലാവധി)", "(KSMA உறுப்பினர் — 2 ஆண்டுகள் செல்லுபடி)")}
                      </span>
                      <div style={{ marginTop: 8 }}>
                        <StatusBadge status={p.st} lang={lang} />{" "}
                        {p.ref && (
                          <span style={{ fontSize: 12, color: "#526478", marginLeft: 8 }}>
                            {tx(lang, "Ref:", "റഫറൻസ്:", "குறிப்பு:")} {p.ref}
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
                        <CreditCard size={14} /> {tx(lang, "Pay Now & Reset Certificate", "പണമടച്ച് സർട്ടിഫിക്കറ്റ് പുതുക്കുക", "செலுத்தி சான்றிதழைப் புதுப்பிக்கவும்")}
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
                <div className="ks-form-card">{tx(lang, "No alerts yet.", "അറിയിപ്പുകളൊന്നുമില്ല.", "அறிவிப்புகள் எதுவும் இல்லை.")}</div>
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
                        <Check size={13} /> {tx(lang, "Mark read", "വായിച്ചു", "படித்ததாகக் குறி")}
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
                  <span>{tx(lang, "Pending Approvals", "അനുമതി കാത്തിരിക്കുന്നവ", "நிலுவை ஒப்புதல்கள்")}</span>
                </div>
              </div>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <CreditCard size={16} />
                </span>
                <div>
                  <strong>{pendingPays.length}</strong>
                  <span>{tx(lang, "Payment Verifications", "പേയ്മെന്റ് പരിശോധനകൾ", "கட்டணச் சரிபார்ப்புகள்")}</span>
                </div>
              </div>
              <div className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <CheckCircle2 size={16} />
                </span>
                <div>
                  <strong>{scopedMembers.filter((m) => m.st === "active").length}</strong>
                  <span>{tx(lang, "Active Members", "സജീവ അംഗങ്ങൾ", "செயலில் உள்ள உறுப்பினர்கள்")}</span>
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
                  <span>{tx(lang, "Fees Collected", "സമാഹരിച്ച ഫീസ്", "வசூலிக்கப்பட்ட கட்டணம்")}</span>
                </div>
              </div>
            </div>
          )}

          {/* COMMITTEE APPROVALS */}
          {!isMember && activeTab === "apps" && (
            <div className="ks-portal-stack">
              <div className="ks-form-card">
                <h3>
                  {tx(lang, "Applications Queue", "അപേക്ഷാ നിര", "விண்ணப்ப வரிசை")} (
                  <StatusBadge status={stageForRole} lang={lang} />)
                </h3>
                {pendingApps.length === 0 ? (
                  <p style={{ marginTop: 10 }}>
                    {tx(lang, "No pending applications at this stage.", "ഈ ഘട്ടത്തിൽ അപേക്ഷകളൊന്നും ബാക്കിയില്ല.", "இந்த நிலையில் நிலுவை விண்ணப்பங்கள் இல்லை.")}
                  </p>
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
                              {m.area}, {distName(lang, m.dist)} · {m.mobile}
                            </p>
                            <small style={{ color: "#6b7d92" }}>
                              {tx(lang, "History:", "നാൾവഴി:", "வரலாறு:")} {(m.h || []).join(" → ")}
                            </small>
                          </div>
                        </div>
                        <div className="ks-row-gap">
                          <button
                            type="button"
                            className="ks-btn ks-btn-green ks-btn-sm"
                            onClick={() => approveMember(m.id, true)}
                          >
                            <Check size={13} /> {tx(lang, "Approve", "അംഗീകരിക്കുക", "ஏற்கவும்")}
                          </button>
                          <button
                            type="button"
                            className="ks-btn ks-btn-outline ks-btn-sm"
                            onClick={() => approveMember(m.id, false)}
                          >
                            <X size={13} /> {tx(lang, "Reject", "നിരസിക്കുക", "நிராகரி")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pendingPays.length > 0 && (
                <div className="ks-form-card">
                  <h3>{tx(lang, "Pending Payment Verifications", "പേയ്മെന്റ് പരിശോധന കാത്തിരിക്കുന്നവ", "நிலுவையில் உள்ள கட்டணச் சரிபார்ப்புகள்")}</h3>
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
                            {tx(lang, "Verify Payment & Issue Card", "പേയ്മെന്റ് സ്ഥിരീകരിച്ച് കാർഡ് നൽകുക", "கட்டணத்தைச் சரிபார்த்து அட்டை வழங்கவும்")}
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
                  <h3>{tx(lang, "Members Directory", "അംഗങ്ങളുടെ പട്ടിക", "உறுப்பினர்கள் பட்டியல்")}</h3>
                  <div className="ks-pills" style={{ margin: "10px 0 0" }}>
                    {[
                      { id: "all", label: tx(lang, "All", "എല്ലാം", "அனைத்தும்") },
                      { id: "active", label: tx(lang, "Active", "സജീവം", "செயலில்") },
                      { id: "due", label: tx(lang, "Due", "കുടിശ്ശിക", "நிலுவை") },
                      { id: "pending", label: tx(lang, "In Review", "പരിശോധനയിൽ", "பரிசீலனையில்") },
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
                  placeholder={tx(lang, "Search name, business, or ID...", "പേര്, സ്ഥാപനം, അല്ലെങ്കിൽ ഐഡി തിരയുക...", "பெயர், நிறுவனம் அல்லது எண் தேடுங்கள்...")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div style={{ overflowX: "auto" }}>
                <table className="ks-table">
                  <thead>
                    <tr>
                      <th>{tx(lang, "Name & Business", "പേരും സ്ഥാപനവും", "பெயர் & நிறுவனம்")}</th>
                      <th>{tx(lang, "Member No.", "അംഗത്വ നമ്പർ", "உறுப்பினர் எண்")}</th>
                      <th>{tx(lang, "Chapter", "യൂണിറ്റ്", "பிரிவு")}</th>
                      <th>{tx(lang, "Status", "സ്ഥിതി", "நிலை")}</th>
                      <th>{tx(lang, "Action", "നടപടി", "செயல்")}</th>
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
                            {m.area}, {distName(lang, m.dist)}
                          </td>
                          <td>
                            <StatusBadge status={m.st} lang={lang} />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="ks-btn ks-btn-outline ks-btn-sm"
                              onClick={() => setInspectedMember(m)}
                            >
                              <Eye size={13} /> {tx(lang, "View", "കാണുക", "பார்க்க")}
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
              <h3>{tx(lang, "Publish a Notice", "അറിയിപ്പ് പ്രസിദ്ധീകരിക്കുക", "அறிவிப்பு வெளியிடவும்")}</h3>
              <p>
                {tx(
                  lang,
                  "Published notices immediately appear on the public Notices page.",
                  "പ്രസിദ്ധീകരിക്കുന്ന അറിയിപ്പുകൾ ഉടൻ തന്നെ പൊതു അറിയിപ്പ് പേജിൽ ദൃശ്യമാകും.",
                  "வெளியிடப்படும் அறிவிப்புகள் உடனடியாகப் பொது அறிவிப்புகள் பக்கத்தில் தோன்றும்."
                )}
              </p>
              <div className="ks-field">
                <label>{tx(lang, "Notice Title *", "അറിയിപ്പിന്റെ തലക്കെട്ട് *", "அறிவிப்பு தலைப்பு *")}</label>
                <input
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder={tx(lang, "Enter notice title", "അറിയിപ്പിന്റെ തലക്കെട്ട് നൽകുക", "அறிவிப்பு தலைப்பை உள்ளிடவும்")}
                />
              </div>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>{tx(lang, "Category", "വിഭാഗം", "பிரிவு")}</label>
                  <select
                    value={noticeForm.category}
                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  >
                    <option value="Meetings">{tx(lang, "Meetings", "യോഗങ്ങൾ", "கூட்டங்கள்")}</option>
                    <option value="Campaigns">{tx(lang, "Campaigns", "ക്യാമ്പെയ്‌നുകൾ", "பிரச்சாரங்கள்")}</option>
                    <option value="General">{tx(lang, "General", "പൊതുവായത്", "பொதுவானவை")}</option>
                  </select>
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "Level", "തലം", "நிலை")}</label>
                  <select
                    value={noticeForm.level}
                    onChange={(e) => setNoticeForm({ ...noticeForm, level: e.target.value })}
                  >
                    <option value="state">{tx(lang, "State level", "സംസ്ഥാന തലം", "மாநில நிலை")}</option>
                    <option value="district">{tx(lang, "District level", "ജില്ലാ തലം", "மாவட்ட நிலை")}</option>
                    <option value="meghala">{tx(lang, "Meghala level", "മേഖലാ തലം", "மேகலா நிலை")}</option>
                  </select>
                </div>
              </div>
              {noticeForm.level !== "state" && (
                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>{tx(lang, "District", "ജില്ല", "மாவட்டம்")}</label>
                    <select
                      value={noticeForm.dist}
                      onChange={(e) =>
                        setNoticeForm({
                          ...noticeForm,
                          dist: e.target.value,
                          meghala: PORTAL_AREAS[e.target.value]?.[0] || "",
                        })
                      }
                    >
                      {Object.keys(PORTAL_AREAS).map((d) => (
                        <option key={d} value={d}>
                          {distName(lang, d)}
                        </option>
                      ))}
                    </select>
                  </div>
                  {noticeForm.level === "meghala" && (
                    <div className="ks-field">
                      <label>{tx(lang, "Meghala", "മേഖല", "மேகலா")}</label>
                      <select
                        value={noticeForm.meghala}
                        onChange={(e) => setNoticeForm({ ...noticeForm, meghala: e.target.value })}
                      >
                        {(PORTAL_AREAS[noticeForm.dist] || []).map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}
              <div className="ks-field">
                <label>{tx(lang, "Summary *", "ചുരുക്കം *", "சுருக்கம் *")}</label>
                <textarea
                  required
                  rows={3}
                  value={noticeForm.summary}
                  onChange={(e) => setNoticeForm({ ...noticeForm, summary: e.target.value })}
                  placeholder={tx(lang, "Enter notice summary...", "അറിയിപ്പിന്റെ വിവരണം നൽകുക...", "அறிவிப்பு சுருக்கத்தை உள்ளிடவும்...")}
                />
              </div>
              <label className="ks-check-row">
                <input
                  type="checkbox"
                  checked={noticeForm.important}
                  onChange={(e) => setNoticeForm({ ...noticeForm, important: e.target.checked })}
                />
                <span>{tx(lang, "Mark as important", "പ്രധാനപ്പെട്ടതായി അടയാളപ്പെടുത്തുക", "முக்கியமானதாகக் குறிக்கவும்")}</span>
              </label>
              {noticeSent && (
                <div className="ks-inline-toast" style={{ marginBottom: 12 }}>
                  {tx(lang, "Notice published to the Notices board.", "അറിയിപ്പ് വിജയകരമായി പ്രസിദ്ധീകരിച്ചു.", "அறிவிப்பு வெற்றிகரமாக வெளியிடப்பட்டது.")}
                </div>
              )}
              <button type="submit" className="ks-btn ks-btn-primary ks-btn-sm">
                <FileText size={14} /> {tx(lang, "Publish Notice", "പ്രസിദ്ധീകരിക്കുക", "வெளியிடு")}
              </button>
            </form>
          )}

          {/* REPORTS & ADMIN */}
          {!isMember && activeTab === "reports" && (
            <div className="ks-portal-stack">
              <div className="ks-form-card ks-row-between">
                <div>
                  <h3>{tx(lang, "Membership Fee Setting (2 Years)", "അംഗത്വ ഫീസ് ക്രമീകരണം (2 വർഷം)", "உறுப்பினர் கட்டண அமைப்பு (2 ஆண்டுகள்)")}</h3>
                  <p>{tx(lang, "Applies to newly approved applications across Kerala.", "കേരളത്തിലുടനീളമുള്ള പുതിയ അംഗീകൃത അപേക്ഷകൾക്ക് ബാധകം.", "கேரளா முழுவதும் புதிய ஒப்புதல் விண்ணப்பங்களுக்குப் பொருந்தும்.")}</p>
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
                    <Users size={16} /> {tx(lang, "Audit Log", "പ്രവർത്തന രേഖ", "தணிக்கைப் பதிவு")}
                  </h3>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline ks-btn-sm"
                    onClick={exportCsv}
                  >
                    <Download size={13} /> {tx(lang, "Export CSV", "CSV ഡൗൺലോഡ്", "CSV பதிவிறக்கம்")}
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
                <StatusBadge status={inspectedMember.st} lang={lang} />
                <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0a2542", marginTop: 6 }}>
                  {inspectedMember.name}
                </h3>
                <p style={{ fontSize: 13, color: "#526478" }}>
                  <Building2 size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.biz} ·{" "}
                  <MapPin size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.area}, {distName(lang, inspectedMember.dist)} ·{" "}
                  <Phone size={13} style={{ display: "inline", verticalAlign: "-2px" }} />{" "}
                  {inspectedMember.mobile}
                </p>
              </div>
              <button
                type="button"
                className="ks-modal-close"
                onClick={() => setInspectedMember(null)}
                aria-label={tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
              >
                <X size={18} />
              </button>
            </div>

            {inspectedMember.st === "active" ? (
              <DigitalCard member={inspectedMember} />
            ) : (
              <div className="ks-directory-note">
                {tx(lang, "History:", "നാൾവഴി:", "வரலாறு:")} {(inspectedMember.h || []).join(" → ")}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

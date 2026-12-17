import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link, Navigate, useNavigate } from "react-router-dom";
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
import ChangePassword from "../components/ChangePassword";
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

        {member.no && typeof window !== "undefined" && (
          <div className="ks-cert-qr" title="Scan to verify membership" aria-label="Scan to verify this membership">
            <QRCodeSVG value={`${window.location.origin}/verify?code=${encodeURIComponent(member.verifyCode || "")}`} size={128} level="M" bgColor="#ffffff" fgColor="#0b2344" />
          </div>
        )}

        <p className="ks-cert-body">
          {member.dist} ജില്ലയിലെ {member.area} മേഖലയിലെ {bizLine} എന്ന സ്ഥാപനത്തിലെ
          ശ്രീ/ശ്രീമതി {member.name} കേരള സ്ക്രാപ്പ് മർച്ചന്റ്സ് അസ്സോസിയേഷൻ അംഗമാണ്
        </p>

        <div className="ks-cert-sigs">
          <div>
            <i><img src="/images/signatures/president.png" alt="Signature of State President" /></i>
            <strong>മുഹമ്മദ് ആസിഫ്</strong>
            <span>സംസ്ഥാന പ്രസിഡണ്ട്</span>
          </div>
          <div>
            <i><img src="/images/signatures/secretary.png" alt="Signature of State Secretary" /></i>
            <strong>ഷബീർ പെരുമ്പാവൂർ</strong>
            <span>സംസ്ഥാന സെക്രട്ടറി</span>
          </div>
          <div>
            <i><img src="/images/signatures/treasurer.png" alt="Signature of State Treasurer" /></i>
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
    currentUser, loading, error, clearError, logout, fee, notices, payments, loadPayments, submitPayment, startOnlinePayment,
    onlinePayments, resubmitApplication, switchAccount, updateMemberProfile, uploadMemberPhoto,
  } = usePortal();
  const navigate = useNavigate();

  const isMember = !!currentUser?.memberId;
  const hasConsole = currentUser?.apiRole && currentUser.apiRole !== "member";
  const [tab, setTab] = useState("dash");
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [paymentToast, setPaymentToast] = useState("");
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [payForm, setPayForm] = useState({ mode: "online", reference: "" });
  const [payBusy, setPayBusy] = useState(false);
  const certRef = useRef(null);

  useEffect(() => { if (isMember) loadPayments(); }, [isMember]);

  if (loading) return <section className="ks-section"><div className="ks-container">{tx(lang, "Loading your secure account…", "സുരക്ഷിത അക്കൗണ്ട് തുറക്കുന്നു…", "உங்கள் பாதுகாப்பான கணக்கு திறக்கிறது…")}</div></section>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!isMember) return <Navigate to="/admin" replace />;
  if (currentUser.mustChangePassword) {
    return (
      <section className="ks-section"><div className="ks-container" style={{ maxWidth: 520 }}>
        <ChangePassword lang={lang} forced />
      </div></section>
    );
  }

  const PAYABLE = ["pp", "expiring", "expired", "unknown"];
  const payable = PAYABLE.includes(currentUser.st);
  const myPays = payments.map((p) => ({ ...p, st: { verified: "p_ok", submitted: "p_sub", pending: "p_pending", rejected: "rej", failed: "rej", refunded: "rej" }[p.status] || "p_pending", amt: p.amount_paise / 100, ref: p.reference }));
  const waiting = myPays.some((p) => p.st === "p_sub");
  const hasPendingPay = payable || waiting;
  const hasCard = ["active", "expiring"].includes(currentUser.st);
  const nameLocked = !["pl", "pd", "ps", "corr"].includes(currentUser.st);
  const trackerIdx = { pl: 1, pd: 2, ps: 3, corr: 1, pp: 4 }[currentUser.st];
  const validYear = Number(String(currentUser.valid || "2028").slice(0, 4)) || 2028;

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    setPayBusy(true);
    const ok = await submitPayment(payForm);
    setPayBusy(false);
    if (ok) { setPayForm({ mode: "online", reference: "" }); setPaymentToast(tx(lang, "Online payment reference submitted. Your committee or admin will verify and activate your membership.", "ഓൺലൈൻ പേയ്മെന്റ് റഫറൻസ് സമർപ്പിച്ചു. കമ്മിറ്റി/അഡ്മിൻ പരിശോധിച്ച് അംഗത്വം സജീവമാക്കും.", "ஆன்லைன் கட்டணக் குறிப்பு சமர்ப்பிக்கப்பட்டது. குழு/நிர்வாகி சரிபார்த்து உறுப்பினர் சேர்க்கையை செயல்படுத்துவார்கள்.")); }
  };
  const handleOnline = async () => {
    setPayBusy(true);
    const ok = await startOnlinePayment();
    setPayBusy(false);
    if (ok) setPaymentToast(tx(lang, "Payment successful. Your membership is now active.", "പേയ്മെന്റ് വിജയകരം. അംഗത്വം ഇപ്പോൾ സജീവമാണ്.", "கட்டணம் வெற்றி. உங்கள் உறுப்பினர் இப்போது செயலில் உள்ளது."));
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
        btype: currentUser.btype || "bt5",
        email: currentUser.email || "",
        baddr: currentUser.baddr || "",
        addr: currentUser.addr || "",
        dob: currentUser.dob || "",
        photo: currentUser.photo || "",
      };

  const handleProfilePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
      setPaymentToast(tx(lang, "Choose a JPG, PNG, or WebP image under 5 MB.", "5 MB-ൽ താഴെയുള്ള JPG, PNG അല്ലെങ്കിൽ WebP ചിത്രം തിരഞ്ഞെടുക്കുക.", "5 MB-க்கு குறைவான JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்."));
      e.target.value = "";
      return;
    }
    const photo = await uploadMemberPhoto(file);
    if (photo) {
      setProfileDraft({ ...activeProfile, photo });
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 2600);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const payload = {
      ...(nameLocked ? {} : { name: activeProfile.name.trim() || currentUser.name }),
      biz: activeProfile.biz.trim(),
      btype: activeProfile.btype || "bt5",
      email: activeProfile.email.trim(),
      baddr: activeProfile.baddr.trim(),
      addr: activeProfile.addr.trim(),
      dob: activeProfile.dob,
    };
    const saved = await updateMemberProfile(currentUser.id, payload);
    if (!saved) return;
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2800);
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
    { id: "notif", label: `${tx(lang, "Notices", "അറിയിപ്പുകൾ", "அறிவிப்புகள்")} (${notices.length})` },
    { id: "security", label: tx(lang, "Password", "പാസ്‌വേഡ്", "கடவுச்சொல்") },
  ];

  const tabs = memberTabs;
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
          {error && <div className="ks-error-box" role="alert">{error}<button type="button" className="ks-btn ks-btn-outline ks-btn-sm" onClick={clearError}>{tx(lang, "Dismiss", "അടയ്ക്കുക", "மூடு")}</button></div>}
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
              {hasConsole && (
                <Link to="/admin" className="ks-btn ks-btn-white ks-btn-sm">
                  <ShieldCheck size={13} />{" "}
                  {tx(lang, "Open Admin Console", "അഡ്മിൻ കൺസോൾ തുറക്കുക", "நிர்வாகக் கட்டுப்பாட்டகம்")}
                </Link>
              )}
              {(currentUser.linked || []).map((acc) => (
                <button key={acc.id} type="button" className="ks-btn ks-btn-white ks-btn-sm"
                  onClick={async () => { const u = await switchAccount(acc.id); if (u) navigate(u.role === "member" ? "/portal" : "/admin"); }}>
                  <ArrowLeftRight size={13} />{" "}{acc.role === "member" ? tx(lang, "Member Account", "മെമ്പർ അക്കൗണ്ട്", "உறுப்பினர் கணக்கு") : tx(lang, "Committee Account", "കമ്മിറ്റി അക്കൗണ്ട്", "குழு கணக்கு")}
                </button>
              ))}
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

              {(hasPendingPay && !waiting) && (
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

              {currentUser.st === "corr" && (
                <div className="ks-alert-bar ks-no-print" style={{ background: "#fff7ed", borderColor: "#fdba74" }}>
                  <div className="ks-alert-bar-left">
                    <div>
                      <strong>{tx(lang, "Correction requested by the committee", "കമ്മിറ്റി തിരുത്തൽ ആവശ്യപ്പെട്ടു", "குழு திருத்தம் கோரியுள்ளது")}</strong>
                      <span>{currentUser.statusNote}</span>
                    </div>
                  </div>
                  <div className="ks-row-gap">
                    <button type="button" className="ks-btn ks-btn-outline ks-btn-sm" onClick={() => setTab("profile")}>{tx(lang, "Edit details", "വിവരങ്ങൾ തിരുത്തുക", "விவரங்களைத் திருத்து")}</button>
                    <button type="button" className="ks-btn ks-btn-primary ks-btn-sm" onClick={resubmitApplication}>{tx(lang, "Resubmit application", "അപേക്ഷ വീണ്ടും സമർപ്പിക്കുക", "விண்ணப்பத்தை மீண்டும் சமர்ப்பி")}</button>
                  </div>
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
                    {hasCard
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
                    {notices.length}{" "}
                    {tx(lang, "unread notifications", "വായിക്കാത്ത അറിയിപ്പുകൾ", "படிக்காத அறிவிப்புகள்")}
                  </span>
                </button>
              </div>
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
                      readOnly={nameLocked}
                      title={nameLocked ? tx(lang, "Name is locked after approval. Ask your Meghala Committee to change it.", "അനുമതിക്ക് ശേഷം പേര് മാറ്റാനാവില്ല. മേഖലാ കമ്മിറ്റിയെ ബന്ധപ്പെടുക.", "ஒப்புதலுக்குப் பின் பெயர் மாற்ற முடியாது. மேகலா குழுவைத் தொடர்பு கொள்ளவும்.") : ""}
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

                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>{tx(lang, "Shop / Yard Name", "കടയുടെ / യാർഡിന്റെ പേര്", "கடை / கிடங்கு பெயர்")}</label>
                    <input
                      value={activeProfile.biz}
                      placeholder={tx(lang, "Enter shop or yard name", "സ്ഥാപനത്തിന്റെ പേര് നൽകുക", "கடை அல்லது கிடங்கு பெயரை உள்ளிடவும்")}
                      onChange={(e) =>
                        setProfileDraft({ ...activeProfile, biz: e.target.value })
                      }
                    />
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Business Category", "വ്യാപാര വിഭാഗം", "வணிக வகை")}</label>
                    <select
                      value={activeProfile.btype}
                      onChange={(e) =>
                        setProfileDraft({ ...activeProfile, btype: e.target.value })
                      }
                    >
                      {BUSINESS_TYPES.map((b) => (
                        <option key={b.key} value={b.key}>
                          {pickLang(lang, b)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ks-field">
                  <label>{tx(lang, "Email Address (Optional)", "ഇമെയിൽ (ഐച്ഛികം)", "மின்னஞ்சல் (விருப்பம்)")}</label>
                  <input
                    type="email"
                    value={activeProfile.email}
                    placeholder="merchant@example.com"
                    onChange={(e) =>
                      setProfileDraft({ ...activeProfile, email: e.target.value })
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
              {hasCard ? (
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
                  <div className="ks-alert-bar-left"><div><strong>{paymentToast}</strong></div></div>
                </div>
              )}
              {payable && !waiting && (
                <form className="ks-form-card" onSubmit={handleSubmitPayment}>
                  <div className="ks-row-between">
                    <div>
                      <strong style={{ fontSize: 22 }}>₹{fee}</strong>{" "}
                      <span style={{ fontSize: 12.5, color: "#6b7d92" }}>{currentUser.st === "pp" ? tx(lang, "(KSMA membership fee — valid for 2 years)", "(KSMA അംഗത്വ ഫീസ് — 2 വർഷം)", "(KSMA உறுப்பினர் கட்டணம் — 2 ஆண்டுகள்)") : tx(lang, "(Membership renewal — valid for 2 years)", "(അംഗത്വ പുതുക്കൽ — 2 വർഷം)", "(உறுப்பினர் புதுப்பிப்பு — 2 ஆண்டுகள்)")}</span>
                      <div style={{ marginTop: 8 }}><StatusBadge status={currentUser.st} lang={lang} /></div>
                    </div>
                    {onlinePayments && <button type="button" className="ks-btn ks-btn-primary" disabled={payBusy} onClick={handleOnline}><CreditCard size={14} /> {tx(lang, "Pay online", "ഓൺലൈനായി അടയ്ക്കുക", "ஆன்லைனில் செலுத்து")}</button>}
                  </div>
                  <div className="ks-directory-note" style={{ margin: "14px 0", whiteSpace: "pre-line" }}>
                    {tx(lang, KSMA_ORG.paymentInstructions, KSMA_ORG.paymentInstructionsMl, KSMA_ORG.paymentInstructionsTa)}
                  </div>
                  <div className="ks-form-grid">
                    <div className="ks-field"><label>{tx(lang, "Online Payment Mode", "ഓൺലൈൻ പേയ്മെന്റ് രീതി", "ஆன்லைன் கட்டண முறை")}</label>
                      <select value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })}>
                        <option value="online">{tx(lang, "Online Payment (UPI / Card / NetBanking)", "ഓൺലൈൻ പേയ്മെന്റ് (UPI / കാർഡ് / നെറ്റ്ബാങ്കിംഗ്)", "ஆன்லைன் கட்டணம் (UPI / கார்டு / நெட்பேங்கிங்)")}</option>
                        <option value="upi">UPI</option>
                        <option value="bank_transfer">{tx(lang, "Bank transfer", "ബാങ്ക് ട്രാൻസ്ഫർ", "வங்கிப் பரிமாற்றம்")}</option>
                      </select></div>
                    <div className="ks-field"><label>{tx(lang, "Transaction / UTR reference *", "ഇടപാട് / UTR റഫറൻസ് *", "பரிவர்த்தனை / UTR குறிப்பு *")}</label>
                      <input required minLength={4} value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} /></div>
                  </div>
                  <p style={{ fontSize: 12.5, color: "#6b7d92", margin: "4px 0 12px" }}>{tx(lang, "All payments are accepted online. After paying, submit the transaction reference above or ask your Meghala / District / State admin to update your payment.", "എല്ലാ പേയ്മെന്റുകളും ഓൺലൈൻ വഴിയാണ്. പണമടച്ച ശേഷം ട്രാൻസാക്ഷൻ റഫറൻസ് നൽകുക അല്ലെങ്കിൽ മേഖലാ / ജില്ലാ / സംസ്ഥാന അഡ്മിനുമായി ബന്ധപ്പെടുക.", "அனைத்து கட்டணங்களும் ஆன்லைன் மூலம் மட்டுமே. பணம் செலுத்திய பிறகு பரிவர்த்தனை குறிப்பைச் சமர்ப்பிக்கவும் அல்லது உங்கள் மேகலா / மாவட்ட / மாநில நிர்வாகியிடம் புதுப்பிக்கவும்.")}</p>
                  <button type="submit" className="ks-btn ks-btn-primary" disabled={payBusy}><CheckCircle2 size={14} /> {tx(lang, "Submit payment reference", "പേയ്മെന്റ് റഫറൻസ് സമർപ്പിക്കുക", "கட்டணக் குறிப்பைச் சமர்ப்பி")}</button>
                </form>
              )}
              {waiting && <div className="ks-directory-note">{tx(lang, "Your payment is waiting for verification by the committee.", "നിങ്ങളുടെ പേയ്മെന്റ് കമ്മിറ്റിയുടെ പരിശോധനയ്ക്കായി കാത്തിരിക്കുന്നു.", "உங்கள் கட்டணம் குழுவின் சரிபார்ப்பிற்காகக் காத்திருக்கிறது.")}</div>}
              {myPays.length === 0 && !payable ? (
                <div className="ks-form-card">{tx(lang, "No payment records yet.", "പേയ്മെന്റ് രേഖകളൊന്നുമില്ല.", "கட்டணப் பதிவுகள் எதுவும் இல்லை.")}</div>
              ) : myPays.map((p) => (
                <div key={p.id} className="ks-form-card ks-row-between">
                  <div>
                    <strong style={{ fontSize: 18 }}>₹{p.amt}</strong>{" "}
                    <span style={{ fontSize: 12.5, color: "#6b7d92" }}>{String(p.created_at).slice(0, 10)} · {p.kind === "renewal" ? tx(lang, "Renewal", "പുതുക്കൽ", "புதுப்பிப்பு") : tx(lang, "New membership", "പുതിയ അംഗത്വം", "புதிய உறுப்பினர்")}</span>
                    <div style={{ marginTop: 8 }}>
                      <StatusBadge status={p.st} lang={lang} />
                      {p.ref && <span style={{ fontSize: 12, color: "#526478", marginLeft: 8 }}>{tx(lang, "Ref:", "റഫറൻസ്:", "குறிப்பு:")} {p.ref}</span>}
                      {p.receipt_no && <span style={{ fontSize: 12, color: "#526478", marginLeft: 8 }}>{p.receipt_no}</span>}
                    </div>
                  </div>
                  {p.valid_to && <small>{tx(lang, "Valid until", "കാലാവധി", "செல்லுபடி")} {p.valid_to}</small>}
                </div>
              ))}
            </div>
          )}

          {/* NOTICES TAB */}
          {isMember && activeTab === "notif" && (
            <div className="ks-portal-stack">
              {notices.length === 0 ? <div className="ks-form-card">{tx(lang, "No notices yet.", "അറിയിപ്പുകളൊന്നുമില്ല.", "அறிவிப்புகள் எதுவும் இல்லை.")}</div> : notices.map((n) => (
                <div key={n.id} className="ks-form-card">
                  <span className="ks-eyebrow"><Bell size={12} /> {n.category} · {n.level}{n.is_important ? " · !" : ""}</span>
                  <h3>{n.title}</h3>
                  <p style={{ whiteSpace: "pre-line" }}>{n.summary}</p>
                  <small style={{ color: "#6b7d92" }}>{[n.district, n.meghala, String(n.created_at).slice(0, 10)].filter(Boolean).join(" • ")}</small>
                </div>
              ))}
            </div>
          )}

          {isMember && activeTab === "security" && <div style={{ maxWidth: 520 }}><ChangePassword lang={lang} /></div>}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  HeartHandshake,
  MapPin,
  Phone,
  Recycle,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  ABOUT_KSMA_CONTENT,
  ACTION_GALLERY,
  HERO_PILLARS,
  HERO_SECTION,
  KERALA_DISTRICTS,
  KSMA_ORG,
  NOTICES_LIST,
  OFFICE_BEARERS,
} from "../data/ksmaData";
import { PORTAL_AREAS, usePortal } from "../data/portalStore";
import { buildUnitShowcase, getUnitDisplayName, useScope } from "../data/unitScope";
import { NOTICE_CAT_LABELS, distName, noticeTagLabel, pickLang, tx } from "../data/translations";
import "./Pages.css";

const PILLAR_ICONS = [Users, ShieldCheck, Recycle, HeartHandshake];

const MEMBER_TABS = [
  { key: "Active Unit Leadership", en: "District / Meghala Representatives", ml: "ജില്ലാ / മേഖലാ പ്രതിനിധികൾ", ta: "மாவட்ட / மேகலா பிரதிநிதிகள்" },
  { key: "State office bearers", en: "State office bearers", ml: "സംസ്ഥാന ഭാരവാഹികൾ", ta: "மாநில நிர்வாகிகள்" },
];

const GRIEVANCE_TOPICS = [
  { value: "General Enquiry / Licensing", en: "General Enquiry / Licensing", ml: "പൊതുവായ അന്വേഷണം / ലൈസൻസിംഗ്", ta: "பொது விசாரணை / உரிமம்" },
  { value: "New Membership / ID Card", en: "New Membership / ID Card", ml: "പുതിയ അംഗത്വം / ഐഡി കാർഡ്", ta: "புதிய உறுப்பினர் / அடையாள அட்டை" },
  { value: "Welfare Fund & Education Grant", en: "Welfare Fund & Education Grant", ml: "ക്ഷേമനിധി & വിദ്യാഭ്യാസ സഹായം", ta: "நல நிதி & கல்வி உதவி" },
  { value: "KSPCB / Regulatory Compliance", en: "KSPCB / Regulatory Compliance", ml: "KSPCB / നിയമപരമായ കാര്യങ്ങൾ", ta: "KSPCB / விதிமுறை இணக்கம்" },
  { value: "Merchant Grievance & Legal Aid", en: "Merchant Grievance & Legal Aid", ml: "വ്യാപാരി പരാതി & നിയമ സഹായം", ta: "வணிகர் குறை & சட்ட உதவி" },
];

export default function Home({ lang }) {
  const { customNotices, users, submitInquiry } = usePortal();
  const { scope, setMeghala } = useScope();
  const unit = buildUnitShowcase(scope, lang, users);

  const [noticeTab, setNoticeTab] = useState("All Notices");
  const [memberTab, setMemberTab] = useState(
    scope.level === "state" ? "State office bearers" : "Active Unit Leadership"
  );
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [grievanceDone, setGrievanceDone] = useState(false);
  const [grievanceError, setGrievanceError] = useState("");
  const tickerRef = useRef(null);

  useEffect(() => {
    const el = tickerRef.current;
    if (!el || typeof window === "undefined") return;
    const syncTicker = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--ks-ticker-h", `${h}px`);
    };
    syncTicker();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncTicker) : null;
    ro?.observe(el);
    window.addEventListener("resize", syncTicker);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncTicker);
      document.documentElement.style.setProperty("--ks-ticker-h", "0px");
    };
  }, []);
  const [grievance, setGrievance] = useState({
    name: "",
    phone: "",
    district: scope.district || "Ernakulam",
    topic: "General Enquiry / Licensing",
    message: "",
  });

  useEffect(() => {
    setMemberTab(scope.level === "state" ? "State office bearers" : "Active Unit Leadership");
    setGrievance((prev) => ({ ...prev, district: scope.district || prev.district }));
  }, [scope.level, scope.district, scope.meghala]);

  const rawNotices = unit.generatedNotice
    ? [unit.generatedNotice, ...customNotices, ...NOTICES_LIST]
    : [...customNotices, ...NOTICES_LIST];

  const scopedNotices =
    scope.level === "state"
      ? rawNotices
      : rawNotices.filter((n) => {
          if (n.level === "state") return true;
          if (scope.level === "district") return n.dist === scope.district;
          return n.dist === scope.district && (!n.meghala || n.meghala === scope.meghala);
        });

  const filteredNotices =
    noticeTab === "All Notices"
      ? scopedNotices.slice(0, 3)
      : scopedNotices.filter((n) => n.category === noticeTab).slice(0, 3);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGrievanceError("");
    const result = await submitInquiry(grievance);
    if (result.ok) setGrievanceDone(true);
    else setGrievanceError(result.error);
  };

  const visibleMemberTabs =
    scope.level === "state"
      ? MEMBER_TABS.filter((t) => t.key !== "Active Unit Leadership")
      : MEMBER_TABS;

  const activePillars = HERO_PILLARS.map((p, idx) => {
    const statItem = unit.stats[idx];
    if (scope.level === "state" || !statItem) return p;
    return {
      ...p,
      title: {
        en: `${statItem.value} · ${statItem.label}`,
        ml: `${statItem.value} · ${statItem.label}`,
        ta: `${statItem.value} · ${statItem.label}`,
      },
    };
  });

  return (
    <div className="ks-page">
      {/* NOTICES TICKER */}
      <div className="ks-ticker" ref={tickerRef}>
        <div className="ks-container ks-ticker-in">
          <span className="ks-ticker-badge">
            <span className="ks-ticker-dot" aria-hidden="true" />
            {pickLang(lang, { en: "Notices", ml: "അറിയിപ്പുകൾ", ta: "அறிவிப்புகள்" })}
          </span>
          <div className="ks-ticker-viewport">
            <div className="ks-ticker-track">
              {[...scopedNotices, ...scopedNotices].map((n, idx) => (
                <Link key={`${n.id}-${idx}`} to="/notices">
                  {lang === "ml" && n.titleMl
                    ? n.titleMl
                    : lang === "ta" && n.titleTa
                    ? n.titleTa
                    : n.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* HERO */}
      <section
        className="ks-hero"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          e.currentTarget.style.setProperty("--hx", `${(x * -12).toFixed(1)}px`);
          e.currentTarget.style.setProperty("--hy", `${(y * -8).toFixed(1)}px`);
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.setProperty("--hx", "0px");
          e.currentTarget.style.setProperty("--hy", "0px");
        }}
      >
        <div className="ks-hero-backdrop" aria-hidden="true">
          <img
            src={unit.heroImage || HERO_SECTION.heroImage || "/images/hero-realistic.jpg"}
            alt=""
            loading="eager"
          />
          <span className="ks-hero-sunbeam" />
        </div>
        <div className="ks-hero-scrim" aria-hidden="true" />

        <div className="ks-container ks-hero-inner">
          <div className="ks-hero-copy">
            <div className="ks-hero-unit-pill">
              <span className="ks-unit-dot" />
              {unit.heroEyebrow}
            </div>

            <h1 className="ks-h1">{unit.heroHeading}</h1>
            <p className="ks-hero-tagline">{unit.heroSubline}</p>

            <div className="ks-hero-circles">
              {activePillars.map((p, idx) => {
                const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                return (
                  <div key={p.id} className="ks-hero-circle-item">
                    <span className={`ks-hero-circle ${p.tone}`}>
                      <Icon size={22} />
                    </span>
                    <strong>{pickLang(lang, p.title)}</strong>
                  </div>
                );
              })}
            </div>

            <div className="ks-hero-actions">
              <Link to="/who-we-are" className="ks-btn ks-btn-primary">
                {pickLang(lang, {
                  en: "About KSMA",
                  ml: "കെഎസ്എംഎയെക്കുറിച്ച്",
                  ta: "KSMA பற்றி",
                })}{" "}
                <ArrowRight size={15} />
              </Link>
              <Link to="/activities" className="ks-btn ks-btn-outline">
                {pickLang(lang, {
                  en: "Activities & Events",
                  ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും",
                  ta: "செயல்பாடுகள் & நிகழ்வுகள்",
                })}
              </Link>
            </div>
            <p className="ks-hero-footnote">
              {getUnitDisplayName(scope, lang)} · {tx(lang, "Regd. No.", "രജി. നമ്പർ", "பதிவு எண்")}{" "}
              {KSMA_ORG.regNo} · {tx(lang, "Est.", "സ്ഥാപിതം", "நிறுவப்பட்டது")} {KSMA_ORG.established}
            </p>
          </div>
        </div>
      </section>

      {/* ABOUT KSMA (Adapts to active State/District/Meghala Showcase) */}
      <section className="ks-section">
        <div className="ks-container ks-about-grid">
          <div className="ks-about-photo">
            <img
              src={HERO_SECTION.aboutImage || "/images/about-warehouse.png"}
              alt={tx(lang, "Responsible Scrap Management & Recycling", "ശാസ്ത്രീയ സ്ക്രാപ്പ് പരിപാലനവും പുനരുപയോഗവും", "பொறுப்பான ஸ்கிராப் மேலாண்மை & மறுசுழற்சி")}
            />
            <div className="ks-about-caption">
              <strong>
                {tx(lang, "Responsible Scrap Management & Recycling", "ശാസ്ത്രീയ സ്ക്രാപ്പ് പരിപാലനവും പുനരുപയോഗവും", "பொறுப்பான ஸ்கிராப் மேலாண்மை & மறுசுழற்சி")}
              </strong>
              <span>{getUnitDisplayName(scope, lang)}</span>
            </div>
          </div>

          <div className="ks-about-copy">
            <span className="ks-eyebrow">
              {unit.unitBadge}
            </span>
            <h2 className="ks-h2">
              {scope.level === "state"
                ? pickLang(lang, ABOUT_KSMA_CONTENT.title)
                : unit.unitTitle}
            </h2>
            {unit.aboutLead && (
              <p style={{ fontWeight: 600, color: "#0d3867" }}>{unit.aboutLead}</p>
            )}
            {(ABOUT_KSMA_CONTENT.paragraphs[lang] || ABOUT_KSMA_CONTENT.paragraphs.en)
              .slice(0, unit.aboutLead ? 2 : 3)
              .map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

            <div className="ks-mini-stats">
              <div>
                <span>{tx(lang, "ACTIVE LEVEL", "നിലവിലെ തലം", "செயலில் உள்ள நிலை")}</span>
                <strong>{getUnitDisplayName(scope, lang)}</strong>
              </div>
              <div>
                <span>{tx(lang, "REGISTRATION NO.", "രജിസ്ട്രേഷൻ നമ്പർ", "பதிவு எண்")}</span>
                <strong>{KSMA_ORG.regNo}</strong>
              </div>
              <div>
                <span>{tx(lang, "HEAD OFFICE", "ആസ്ഥാനം", "தலைமை அலுவலகம்")}</span>
                <strong>{tx(lang, KSMA_ORG.headOfficeShort, KSMA_ORG.headOfficeShortMl, KSMA_ORG.headOfficeShortTa)}</strong>
              </div>
            </div>

            <div className="ks-about-actions">
              <Link to="/who-we-are" className="ks-btn ks-btn-primary ks-btn-sm">
                {pickLang(lang, {
                  en: "Learn More About KSMA",
                  ml: "കൂടുതൽ വായിക്കുക",
                  ta: "மேலும் படிக்க",
                })}{" "}
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ACTIVITIES AND EVENTS */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow green">{unit.heroEyebrow}</span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Activities and Events",
                  ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും",
                  ta: "செயல்பாடுகள் மற்றும் நிகழ்வுகள்",
                })}
              </h2>
              <p className="ks-sub">
                {scope.level === "state"
                  ? tx(
                      lang,
                      "Highlighting community clean-up drives, worker safety workshops, and district coordination sessions across Kerala.",
                      "കേരളത്തിലുടനീളമുള്ള ശുചീകരണ യജ്ഞങ്ങൾ, സുരക്ഷാ ശില്പശാലകൾ, ജില്ലാതല ഏകോപന യോഗങ്ങൾ.",
                      "கேரளா முழுவதும் சமூக தூய்மை இயக்கங்கள், தொழிலாளர் பாதுகாப்புப் பயிற்சிகள் மற்றும் மாவட்ட ஒருங்கிணைப்பு அமர்வுகள்."
                    )
                  : tx(
                      lang,
                      `Local clean-up drives, licensing workshops, and member coordination meetings hosted in ${getUnitDisplayName(scope, lang)}.`,
                      `${getUnitDisplayName(scope, lang)} തലത്തിൽ നടക്കുന്ന ശുചീകരണ യജ്ഞങ്ങളും സുരക്ഷാ ശില്പശാലകളും അംഗങ്ങളുടെ യോഗങ്ങളും.`,
                      `${getUnitDisplayName(scope, lang)} அளவில் நடைபெறும் தூய்மை இயக்கங்கள், பாதுகாப்புப் பயிற்சிகள் மற்றும் உறுப்பினர் சந்திப்புகள்.`
                    )}
              </p>
            </div>
            <Link to="/activities" className="ks-btn ks-btn-primary ks-btn-sm">
              {pickLang(lang, {
                en: "View all activities",
                ml: "എല്ലാ പ്രവർത്തനങ്ങളും",
                ta: "அனைத்து செயல்பாடுகள்",
              })}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-cards-3">
            {unit.activities.map((act) => (
              <article key={act.id} className="ks-event-card">
                <div className="ks-event-media">
                  <img src={act.image} alt={pickLang(lang, act.title)} />
                  <div className="ks-date-badge">
                    <strong>{act.day}</strong>
                    <span>{pickLang(lang, act.month)}</span>
                  </div>
                  <span className="ks-media-pill">{pickLang(lang, act.badge)}</span>
                </div>
                <div className="ks-event-body">
                  <h3>{pickLang(lang, act.title)}</h3>
                  <p className="ks-meta-row">
                    <Calendar size={13} /> {pickLang(lang, act.dateText)}
                  </p>
                  <p className="ks-meta-row">
                    <MapPin size={13} /> {pickLang(lang, act.location)}
                  </p>
                  <div className="ks-event-foot">
                    <span className="ks-tag ks-tag-blue">{pickLang(lang, act.tag)}</span>
                    <Link to="/activities" className="ks-circle-arrow" aria-label="Details">
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OUR COMMITTEE */}
      <section className="ks-section">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow">{unit.unitBadge}</span>
              <h2 className="ks-h2">
                {scope.level === "state"
                  ? pickLang(lang, { en: "Our committee", ml: "ഞങ്ങളുടെ കമ്മിറ്റി", ta: "எங்கள் குழு" })
                  : unit.unitTitle}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Meet elected committee office bearers and coordinators guiding policy, unit chapters, and merchant welfare.",
                  "നയരൂപീകരണത്തിനും യൂണിറ്റ് പ്രവർത്തനങ്ങൾക്കും വ്യാപാരി ക്ഷേമത്തിനും നേതൃത്വം നൽകുന്ന ഭാരവാഹികൾ.",
                  "கொள்கைகள், பிரிவு செயல்பாடுகள் மற்றும் வணிகர் நலனை வழிநடத்தும் தேர்ந்தெடுக்கப்பட்ட நிர்வாகிகள்."
                )}
              </p>
            </div>
            <Link to="/committee" className="ks-btn ks-btn-primary ks-btn-sm">
              {pickLang(lang, {
                en: "View all committee members",
                ml: "മുഴുവൻ കമ്മിറ്റി അംഗങ്ങൾ",
                ta: "அனைத்து குழு உறுப்பினர்கள்",
              })}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          {scope.level !== "state" && (
            <div className="ks-pills">
              {visibleMemberTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`ks-pill${memberTab === tab.key ? " active" : ""}`}
                  onClick={() => setMemberTab(tab.key)}
                >
                  {pickLang(lang, tab)}
                </button>
              ))}
            </div>
          )}

          {memberTab === "Active Unit Leadership" && scope.level !== "state" && (
            <>
              <div className="ks-committee-5">
                {unit.bearers.map((m) => (
                  <article
                    key={m.id}
                    className="ks-member-card"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedOfficer(m)}
                  >
                    <div className="ks-member-photo">
                      {m.image ? (
                        <img src={m.image} alt={m.name} />
                      ) : (
                        <div className="ks-member-initials" aria-hidden="true">
                          {m.initials}
                        </div>
                      )}
                      <span className="ks-member-badge">{m.badge}</span>
                    </div>
                    <div className="ks-member-info">
                      <strong>{lang === "ml" && m.nameMl ? m.nameMl : m.name}</strong>
                      <span>
                        {lang === "ml" ? m.roleMl : lang === "ta" ? m.roleTa : m.role}
                      </span>
                      <div className="ks-member-foot">
                        <span>
                          <MapPin size={12} /> {m.location}
                        </span>
                        {m.phone && (
                          <a
                            href={`tel:+91${m.phone.replace(/\s/g, "")}`}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Call ${m.name}`}
                          >
                            <Phone size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {scope.level === "district" && (
                <div style={{ marginTop: 22 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#0d3867", marginBottom: 10 }}>
                    {tx(
                      lang,
                      `Meghala Chapters under ${distName(lang, scope.district)} (Click any Meghala to switch showcase):`,
                      `${distName(lang, scope.district)} ജില്ലയിലെ മേഖലാ യൂണിറ്റുകൾ (ക്ലിക്ക് ചെയ്ത് തിരഞ്ഞെടുക്കാം):`,
                      `${distName(lang, scope.district)} மாவட்ட மேகலா பிரிவுகள் (மாற்ற கிளிக் செய்யவும்):`
                    )}
                  </p>
                  <div className="ks-pills" style={{ marginBottom: 0 }}>
                    {(PORTAL_AREAS[scope.district] || []).map((area) => (
                      <button
                        key={area}
                        type="button"
                        className="ks-pill"
                        onClick={() => setMeghala(area, scope.district)}
                      >
                        <Building2 size={12} /> {area}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {memberTab === "State office bearers" && (
            <div className="ks-committee-5">
              {OFFICE_BEARERS.map((m) => (
                <article
                  key={m.id}
                  className="ks-member-card"
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedOfficer(m)}
                >
                  <div className="ks-member-photo">
                    {m.image ? (
                      <img src={m.image} alt={m.name} />
                    ) : (
                      <div className="ks-member-initials" aria-hidden="true">
                        {m.initials}
                      </div>
                    )}
                    <span className="ks-member-badge">{tx(lang, m.badge, "സംസ്ഥാനം", "மாநிலம்")}</span>
                  </div>
                  <div className="ks-member-info">
                    <strong>{lang === "ml" && m.nameMl ? m.nameMl : m.name}</strong>
                    <span>
                      {lang === "ml" ? m.roleMl : lang === "ta" ? m.roleTa : m.role}
                    </span>
                    <div className="ks-member-foot">
                      <span>
                        <MapPin size={12} /> {m.location}
                      </span>
                      {m.phone && (
                        <a
                          href={`tel:+91${m.phone.replace(/\s/g, "")}`}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Call ${m.name}`}
                        >
                          <Phone size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* NOTICES */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow">{unit.heroEyebrow}</span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Notices",
                  ml: "അറിയിപ്പുകൾ",
                  ta: "அறிவிப்புகள்",
                })}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Announcements, statutory circulars, and updates tailored to your active showcase unit.",
                  "തിരഞ്ഞെടുത്ത യൂണിറ്റിനും സംസ്ഥാനത്തിനുമുള്ള അറിയിപ്പുകളും ഔദ്യോഗിക സർക്കുലറുകളും.",
                  "தேர்ந்தெடுக்கப்பட்ட பிரிவு மற்றும் மாநிலத்திற்கான அறிவிப்புகள் மற்றும் சுற்றறிக்கைகள்."
                )}
              </p>
            </div>
            <Link to="/notices" className="ks-btn ks-btn-outline ks-btn-sm">
              {pickLang(lang, {
                en: "View All",
                ml: "എല്ലാം കാണുക",
                ta: "அனைத்தும் பார்க்க",
              })}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-pills">
            {["All Notices", "Meetings", "Campaigns", "General"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`ks-pill${noticeTab === tab ? " active" : ""}`}
                onClick={() => setNoticeTab(tab)}
              >
                {pickLang(lang, NOTICE_CAT_LABELS[tab] || { en: tab })}
              </button>
            ))}
          </div>

          <div className="ks-cards-3">
            {filteredNotices.map((n) => (
              <article key={n.id} className={`ks-notice-card accent-${n.accent}`}>
                <div className="ks-notice-tags">
                  {n.tags.map((t) => (
                    <span
                      key={t}
                      className={`ks-tag ${
                        t === "Meetings" || t === "Campaigns" ? "ks-tag-blue" : "ks-tag-slate"
                      }`}
                    >
                      {noticeTagLabel(lang, t)}
                    </span>
                  ))}
                </div>
                <h3>
                  {lang === "ml" && n.titleMl
                    ? n.titleMl
                    : lang === "ta" && n.titleTa
                    ? n.titleTa
                    : n.title}
                </h3>
                <p>
                  {lang === "ml" && n.summaryMl
                    ? n.summaryMl
                    : lang === "ta" && n.summaryTa
                    ? n.summaryTa
                    : n.summary}
                </p>
                <div className="ks-notice-foot">
                  <span>
                    <Calendar size={12} /> {n.metaLeft}
                  </span>
                  <Link to="/notices" className="ks-notice-action">
                    <FileText size={12} /> {tx(lang, "View", "കാണുക", "பார்க்க")}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ASSOCIATION IN ACTION */}
      <section className="ks-section">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Association in Action",
                  ml: "സംഘടനയുടെ പ്രവർത്തനങ്ങൾ",
                  ta: "செயல்பாட்டில் சங்கம்",
                })}
              </h2>
            </div>
            <Link to="/gallery" className="ks-text-link">
              {pickLang(lang, {
                en: "Explore Gallery & Media Archive",
                ml: "ഗാലറിയും മീഡിയ ആർക്കൈവും കാണുക",
                ta: "புகைப்படத் தொகுப்பைப் பார்க்க",
              })}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-gallery-4">
            {ACTION_GALLERY.map((g) => (
              <div key={g.id} className="ks-gallery-tile">
                <img src={g.image} alt={pickLang(lang, g.title)} />
                <div className="ks-gallery-overlay">
                  <strong>{pickLang(lang, g.title)}</strong>
                  <span>{pickLang(lang, g.location)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BECOME PART OF KSMA */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-dark-banner">
            <div className="ks-dark-banner-copy">
              <span className="ks-banner-pill">{unit.unitBadge}</span>
              <h2>{pickLang(lang, HERO_SECTION.joinBannerTitle)}</h2>
              <p>{pickLang(lang, HERO_SECTION.joinBannerBody)}</p>
            </div>
            <div className="ks-dark-banner-actions">
              <Link to="/register" className="ks-btn ks-btn-white">
                {pickLang(lang, {
                  en: "Join as a Member",
                  ml: "അംഗമാകൂ",
                  ta: "உறுப்பினராகச் சேருங்கள்",
                })}{" "}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBER HELP & GRIEVANCE FORM */}
      <section className="ks-section">
        <div className="ks-container ks-grievance-grid">
          <div className="ks-grievance-info">
            <span className="ks-eyebrow">{unit.heroEyebrow}</span>
            <h2 className="ks-h2">{pickLang(lang, HERO_SECTION.grievanceHeading)}</h2>
            <p className="ks-sub">
              {tx(
                lang,
                `Reach out to ${unit.officeTitle} for membership support, KSPCB guidance, welfare fund assistance, or legal help.`,
                `അംഗത്വ സഹായം, KSPCB മാർഗ്ഗനിർദ്ദേശം, ക്ഷേമനിധി, നിയമ സഹായം എന്നിവയ്ക്കായി ${unit.officeTitle}-മായി ബന്ധപ്പെടുക.`,
                `உறுப்பினர் உதவி, KSPCB வழிகாட்டுதல் மற்றும் சட்ட உதவிக்காக ${unit.officeTitle} உடன் தொடர்பு கொள்ளவும்.`
              )}
            </p>

            <div className="ks-info-stack">
              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <small>{tx(lang, "HELPLINE & UNIT DESK", "ഹെൽപ്പ്‌ലൈൻ & യൂണിറ്റ് ഡെസ്ക്", "உதவி எண் & பிரிவு மையம்")}</small>
                  <strong>
                    {KSMA_ORG.helpline} · {unit.officeTitle}
                  </strong>
                </div>
              </div>
            </div>

            <Link to="/contact" className="ks-green-link">
              {tx(
                lang,
                "Open Full Unit Contact Desk & Map",
                "യൂണിറ്റ് കോൺടാക്റ്റ് ഡെസ്കും മാപ്പും തുറക്കുക",
                "பிரிவு தொடர்பு மையம் & வரைபடத்தைத் திறக்க"
              )}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-form-card">
            <h3>{tx(lang, "Member Help & Grievance Redressal", "അംഗത്വ സഹായ & പരാതി പരിഹാര ഫോം", "உறுப்பினர் உதவி & குறைதீர்ப்பு படிவம்")}</h3>
            <p>
              {tx(
                lang,
                "Submit your query — routed directly to your Meghala, District & State Desk.",
                "നിങ്ങളുടെ സംശയമോ പരാതിയോ സമർപ്പിക്കുക — മേഖലാ, ജില്ലാ, സംസ്ഥാന ഡെസ്കിലേക്ക് നേരിട്ട് എത്തും.",
                "உங்கள் கேள்வியைச் சமர்ப்பிக்கவும் — உங்கள் மேகலா, மாவட்ட & மாநில பிரிவுக்கு நேரடியாக அனுப்பப்படும்."
              )}
            </p>

            {grievanceDone ? (
              <div className="ks-form-success">
                <CheckCircle2 size={38} color="#158049" />
                <h4>{tx(lang, "Enquiry Submitted Successfully", "അന്വേഷണം വിജയകരമായി സമർപ്പിച്ചു", "விசாரணை வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது")}</h4>
                <p>
                  {tx(
                    lang,
                    `Thank you, ${grievance.name}. The ${grievance.district} coordination team will contact you shortly on ${grievance.phone}.`,
                    `നന്ദി, ${grievance.name}. ${distName(lang, grievance.district)} ഏകോപന സമിതി ഉടൻ ${grievance.phone} നമ്പറിൽ ബന്ധപ്പെടുന്നതാണ്.`,
                    `நன்றி, ${grievance.name}. ${distName(lang, grievance.district)} ஒருங்கிணைப்புக் குழு விரைவில் ${grievance.phone} எண்ணில் தொடர்பு கொள்ளும்.`
                  )}
                </p>
                <button
                  type="button"
                  className="ks-btn ks-btn-outline ks-btn-sm"
                  onClick={() => setGrievanceDone(false)}
                >
                  {tx(lang, "Submit Another Enquiry", "മറ്റൊരു അന്വേഷണം സമർപ്പിക്കുക", "மற்றொரு விசாரணை அனுப்புக")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {grievanceError && <p className="ks-form-error" role="alert">{grievanceError}</p>}
                <div className="ks-field">
                  <label>{tx(lang, "Full Name *", "മുഴുവൻ പേര് *", "முழுப் பெயர் *")}</label>
                  <input
                    required
                    placeholder={tx(lang, "Enter your name or yard name", "പേരോ സ്ഥാപനത്തിന്റെ പേരോ നൽകുക", "உங்கள் பெயர் அல்லது கிடங்கு பெயரை உள்ளிடவும்")}
                    value={grievance.name}
                    onChange={(e) => setGrievance({ ...grievance, name: e.target.value })}
                  />
                </div>

                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>{tx(lang, "Phone Number *", "ഫോൺ നമ്പർ *", "தொலைபேசி எண் *")}</label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 98460 XXXXX"
                      value={grievance.phone}
                      onChange={(e) => setGrievance({ ...grievance, phone: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Select District *", "ജില്ല തിരഞ്ഞെടുക്കുക *", "மாவட்டத்தைத் தேர்ந்தெடுக்கவும் *")}</label>
                    <select
                      value={grievance.district}
                      onChange={(e) => setGrievance({ ...grievance, district: e.target.value })}
                    >
                      {KERALA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {distName(lang, d)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ks-field">
                  <label>{tx(lang, "Topic / Issue Category", "വിഷയം / വിഭാഗം", "தலைப்பு / பிரிவு")}</label>
                  <select
                    value={grievance.topic}
                    onChange={(e) => setGrievance({ ...grievance, topic: e.target.value })}
                  >
                    {GRIEVANCE_TOPICS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {pickLang(lang, t)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ks-field">
                  <label>{tx(lang, "Your Message *", "നിങ്ങളുടെ സന്ദേശം *", "உங்கள் செய்தி *")}</label>
                  <textarea
                    required
                    rows={3}
                    placeholder={tx(
                      lang,
                      "Describe your query, district chapter, or grievance briefly...",
                      "നിങ്ങളുടെ സംശയമോ പരാതിയോ ചുരുക്കി വിവരിക്കുക...",
                      "உங்கள் கேள்வி அல்லது குறையைச் சுருக்கமாக விவரிக்கவும்..."
                    )}
                    value={grievance.message}
                    onChange={(e) => setGrievance({ ...grievance, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%" }}>
                  <Send size={14} />{" "}
                  {tx(lang, "Submit Enquiry to KSMA Secretariat", "KSMA സെക്രട്ടേറിയറ്റിലേക്ക് സമർപ്പിക്കുക", "KSMA செயலகத்திற்குச் சமர்ப்பிக்கவும்")}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {selectedOfficer && (
        <div
          className="ks-modal-backdrop"
          onClick={() => setSelectedOfficer(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="ks-modal" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <div>
                <span className="ks-eyebrow">{selectedOfficer.badge || unit.unitBadge}</span>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0a2542" }}>
                  {lang === "ml" && selectedOfficer.nameMl
                    ? selectedOfficer.nameMl
                    : selectedOfficer.name}
                </h3>
                <p style={{ fontSize: 13, color: "#526478" }}>
                  {lang === "ml"
                    ? selectedOfficer.roleMl
                    : lang === "ta"
                    ? selectedOfficer.roleTa
                    : selectedOfficer.role}
                </p>
              </div>
              <button
                type="button"
                className="ks-modal-close"
                onClick={() => setSelectedOfficer(null)}
                aria-label={tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ borderRadius: 12, overflow: "hidden", height: 260, marginBottom: 16 }}>
              {selectedOfficer.image ? (
                <img
                  src={selectedOfficer.image}
                  alt={selectedOfficer.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div className="ks-member-initials" style={{ fontSize: 56 }}>
                  {selectedOfficer.initials}
                </div>
              )}
            </div>
            {selectedOfficer.phone && (
              <a
                href={`tel:+91${selectedOfficer.phone}`}
                className="ks-btn ks-btn-primary"
                style={{ width: "100%" }}
              >
                <Phone size={15} /> {tx(lang, "Call", "വിളിക്കുക", "அழைக்கவும்")} {selectedOfficer.phone}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

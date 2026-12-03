import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  HeartHandshake,
  Mail,
  MapPin,
  MessageSquareQuote,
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
  CLIENT_TESTIMONIALS,
  EXECUTIVE_MEMBERS,
  HERO_PILLARS,
  HOME_ACTIVITIES,
  KERALA_DISTRICTS,
  KSMA_ORG,
  NOTICES_LIST,
  OFFICE_BEARERS,
  STEERING_MEMBERS,
} from "../data/ksmaData";
import { PORTAL_AREAS, usePortal } from "../data/portalStore";
import { NOTICE_CAT_LABELS, distName, noticeTagLabel, pickLang, tx } from "../data/translations";
import "./Pages.css";

const PILLAR_ICONS = [Users, ShieldCheck, Recycle, HeartHandshake];

const MEMBER_TABS = [
  { key: "State office bearers", en: "State office bearers", ml: "സംസ്ഥാന ഭാരവാഹികൾ", ta: "மாநில நிர்வாகிகள்" },
  { key: "State steering committee", en: "State steering committee", ml: "സംസ്ഥാന സ്റ്റിയറിംഗ് കമ്മിറ്റി", ta: "மாநில வழிகாட்டுதல் குழு" },
  { key: "State executive committee", en: "State executive committee", ml: "സംസ്ഥാന എക്സിക്യൂട്ടീവ് കമ്മിറ്റി", ta: "மாநில செயற்குழு" },
  { key: "District committee", en: "District committee", ml: "ജില്ലാ കമ്മിറ്റി", ta: "மாவட்ட குழு" },
  { key: "Meghala committee", en: "Meghala committee", ml: "മേഖലാ കമ്മിറ്റി", ta: "மேகலா குழு" },
];

const GRIEVANCE_TOPICS = [
  { value: "General Enquiry / Licensing", en: "General Enquiry / Licensing", ml: "പൊതുവായ അന്വേഷണം / ലൈസൻസിംഗ്", ta: "பொது விசாரணை / உரிமம்" },
  { value: "New Membership / ID Card", en: "New Membership / ID Card", ml: "പുതിയ അംഗത്വം / ഐഡി കാർഡ്", ta: "புதிய உறுப்பினர் / அடையாள அட்டை" },
  { value: "Welfare Fund & Education Grant", en: "Welfare Fund & Education Grant", ml: "ക്ഷേമനിധി & വിദ്യാഭ്യാസ സഹായം", ta: "நல நிதி & கல்வி உதவி" },
  { value: "KSPCB / Regulatory Compliance", en: "KSPCB / Regulatory Compliance", ml: "KSPCB / നിയമപരമായ കാര്യങ്ങൾ", ta: "KSPCB / விதிமுறை இணக்கம்" },
  { value: "Merchant Grievance & Legal Aid", en: "Merchant Grievance & Legal Aid", ml: "വ്യാപാരി പരാതി & നിയമ സഹായം", ta: "வணிகர் குறை & சட்ட உதவி" },
];

export default function Home({ lang }) {
  const { customNotices } = usePortal();
  const [noticeTab, setNoticeTab] = useState("All Notices");
  const [memberTab, setMemberTab] = useState("State office bearers");
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [grievanceDone, setGrievanceDone] = useState(false);
  const [grievance, setGrievance] = useState({
    name: "",
    phone: "",
    district: "Ernakulam",
    topic: "General Enquiry / Licensing",
    message: "",
  });

  const allNotices = [...customNotices, ...NOTICES_LIST];
  const filteredNotices =
    noticeTab === "All Notices"
      ? allNotices.slice(0, 3)
      : allNotices.filter((n) => n.category === noticeTab).slice(0, 3);

  const handleSubmit = (e) => {
    e.preventDefault();
    setGrievanceDone(true);
  };

  return (
    <div className="ks-page">
      {/* NOTICES TICKER */}
      <div className="ks-ticker">
        <div className="ks-container ks-ticker-in">
          <span className="ks-ticker-badge">
            <span className="ks-ticker-dot" aria-hidden="true" />
            {pickLang(lang, { en: "Notices", ml: "അറിയിപ്പുകൾ", ta: "அறிவிப்புகள்" })}
          </span>
          <div className="ks-ticker-viewport">
            <div className="ks-ticker-track">
              {[...allNotices, ...allNotices].map((n, idx) => (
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
      <section className="ks-hero">
        <div className="ks-hero-backdrop" aria-hidden="true">
          <img
            src="/images/hero-realistic.jpg"
            alt=""
            loading="eager"
          />
        </div>
        <div className="ks-hero-scrim" aria-hidden="true" />

        <div className="ks-container ks-hero-inner">
          <div className="ks-hero-copy">
            <span className="ks-eyebrow green">
              <ShieldCheck size={12} />{" "}
              {tx(
                lang,
                "Kerala Scrap Merchants Association · Est. 2017",
                "കേരള സ്ക്രാപ്പ് മർച്ചന്റ്സ് അസ്സോസിയേഷൻ · 2017",
                "கேரள ஸ்கிராப் வணிகர்கள் சங்கம் · 2017"
              )}
            </span>
            <h1 className="ks-h1">
              {pickLang(lang, {
                en: "Recycle for a better planet",
                ml: "ഭൂമിയെ സംരക്ഷിക്കാൻ കൈ കോർക്കൂ പുനരുപയോഗത്തിലൂടെ",
                ta: "பூமியை காக்க கைகோருங்கள் மறுபயன்பாடு மூலம்",
              })}
            </h1>
            <p className="ks-hero-desc">
              {pickLang(lang, {
                en: "KSMA is a registered welfare association working for scrap merchants across Kerala. Join the association as a member and manage your membership online.",
                ml: "കേരളത്തിലെ സ്ക്രാപ്പ് വ്യാപാരികളുടെ ക്ഷേമത്തിനായി പ്രവർത്തിക്കുന്ന രജിസ്റ്റർ ചെയ്ത സംഘടനയാണ് KSMA. അസോസിയേഷനിൽ അംഗമായി ചേർന്ന് അംഗത്വം ഓൺലൈനായി കൈകാര്യം ചെയ്യുക.",
                ta: "KSMA என்பது கேரளாவின் ஸ்க்ராப் வணிகர்களின் நலனுக்காகப் பணியாற்றும் பதிவு செய்யப்பட்ட சங்கம். சங்கத்தில் உறுப்பினராகச் சேர்ந்து உங்கள் உறுப்பினர் பதிவை ஆன்லைனில் நிர்வகியுங்கள்.",
              })}
            </p>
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
              Regd. No. {KSMA_ORG.regNo} · Established {KSMA_ORG.established} · {KSMA_ORG.headOfficeShort}
            </p>
          </div>
        </div>

        {/* Floating 4-pillar summary card strip */}
        <div className="ks-container ks-hero-pillars">
          <div className="ks-pillar-bar">
            {HERO_PILLARS.map((p, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <div key={p.id} className="ks-pillar-item">
                  <span className={`ks-pillar-icon ${p.tone}`}>
                    <Icon size={18} />
                  </span>
                  <div>
                    <strong>{pickLang(lang, p.title)}</strong>
                    <span>{pickLang(lang, p.sub)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT KSMA */}
      <section className="ks-section">
        <div className="ks-container ks-about-grid">
          <div className="ks-about-photo">
            <img
              src="/images/about-warehouse.png"
              alt={tx(lang, "Responsible Scrap Management & Recycling", "ശാസ്ത്രീയ സ്ക്രാപ്പ് പരിപാലനവും പുനരുപയോഗവും", "பொறுப்பான ஸ்கிராப் மேலாண்மை & மறுசுழற்சி")}
            />
            <div className="ks-about-caption">
              <strong>
                {tx(lang, "Responsible Scrap Management & Recycling", "ശാസ്ത്രീയ സ്ക്രാപ്പ് പരിപാലനവും പുനരുപയോഗവും", "பொறுப்பான ஸ்கிராப் மேலாண்மை & மறுசுழற்சி")}
              </strong>
              <span>{tx(lang, "14 Districts Connected", "14 ജില്ലകളുമായി ബന്ധിപ്പിച്ചിരിക്കുന്നു", "14 மாவட்டங்கள் இணைக்கப்பட்டுள்ளன")}</span>
            </div>
          </div>

          <div className="ks-about-copy">
            <span className="ks-eyebrow">
              {tx(lang, KSMA_ORG.fullName, KSMA_ORG.fullNameMl, KSMA_ORG.fullNameTa)}
            </span>
            <h2 className="ks-h2">{pickLang(lang, ABOUT_KSMA_CONTENT.title)}</h2>
            {(ABOUT_KSMA_CONTENT.paragraphs[lang] || ABOUT_KSMA_CONTENT.paragraphs.en).map(
              (para, idx) => (
                <p key={idx}>{para}</p>
              )
            )}

            <div className="ks-mini-stats">
              <div>
                <span>{tx(lang, "REGISTRATION NO.", "രജിസ്ട്രേഷൻ നമ്പർ", "பதிவு எண்")}</span>
                <strong>{KSMA_ORG.regNo}</strong>
              </div>
              <div>
                <span>{tx(lang, "ESTABLISHED", "സ്ഥാപിതം", "நிறுவப்பட்டது")}</span>
                <strong>{KSMA_ORG.established}</strong>
              </div>
              <div>
                <span>{tx(lang, "HEAD OFFICE", "ആസ്ഥാനം", "தலைமை அலுவலகம்")}</span>
                <strong>{tx(lang, KSMA_ORG.headOfficeShort, KSMA_ORG.headOfficeShortMl, KSMA_ORG.headOfficeShortTa)}</strong>
              </div>
            </div>

            <div className="ks-about-actions">
              <Link to="/who-we-are" className="ks-btn ks-btn-primary ks-btn-sm">
                {pickLang(lang, {
                  en: "Read more",
                  ml: "കൂടുതൽ വായിക്കുക",
                  ta: "மேலும் படிக்க",
                })}
              </Link>
              <Link to="/about-aakrikada" className="ks-btn ks-btn-outline ks-btn-sm">
                {pickLang(lang, {
                  en: "About Aakrikada",
                  ml: "ആക്രിക്കടയെക്കുറിച്ച്",
                  ta: "அக்ரிகடா பற்றி",
                })}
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
              <span className="ks-eyebrow green">
                {tx(lang, "Statewide Programmes", "സംസ്ഥാനതല പരിപാടികൾ", "மாநில அளவிலான திட்டங்கள்")}
              </span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Activities and Events",
                  ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും",
                  ta: "செயல்பாடுகள் மற்றும் நிகழ்வுகள்",
                })}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Highlighting community clean-up drives, worker safety workshops, and district coordination sessions across Kerala.",
                  "കേരളത്തിലുടനീളമുള്ള ശുചീകരണ യജ്ഞങ്ങൾ, സുരക്ഷാ ശില്പശാലകൾ, ജില്ലാതല ഏകോപന യോഗങ്ങൾ.",
                  "கேரளா முழுவதும் சமூக தூய்மை இயக்கங்கள், தொழிலாளர் பாதுகாப்புப் பயிற்சிகள் மற்றும் மாவட்ட ஒருங்கிணைப்பு அமர்வுகள்."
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
            {HOME_ACTIVITIES.map((act) => (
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
              <span className="ks-eyebrow">{tx(lang, "State Office Bearers", "സംസ്ഥാന ഭാരവാഹികൾ", "மாநில நிர்வாகிகள்")}</span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Our committee",
                  ml: "ഞങ്ങളുടെ കമ്മിറ്റി",
                  ta: "எங்கள் குழு",
                })}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Meet the elected state committee office bearers guiding KSMA policy, district chapters, and merchant welfare initiatives.",
                  "KSMA നയങ്ങൾ, ജില്ലാ യൂണിറ്റുകൾ, വ്യാപാരി ക്ഷേമ പദ്ധതികൾ എന്നിവയ്ക്ക് നേതൃത്വം നൽകുന്ന ഭാരവാഹികൾ.",
                  "KSMA கொள்கைகள், மாவட்டப் பிரிவுகள் மற்றும் வணிகர் நலத் திட்டங்களை வழிநடத்தும் தேர்ந்தெடுக்கப்பட்ட மாநில நிர்வாகிகள்."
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

          <div className="ks-pills">
            {MEMBER_TABS.map((tab) => (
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

          {memberTab === "State steering committee" && (
            <div className="ks-roster-4">
              {STEERING_MEMBERS.map((m, idx) => (
                <div key={idx} className="ks-roster-item">
                  {m.image ? (
                    <img src={m.image} alt={m.name} />
                  ) : (
                    <span className="ks-avatar-ph">
                      {m.initials || <Users size={14} />}
                    </span>
                  )}
                  <div>
                    <strong>
                      {lang === "ml" && m.nameMl
                        ? m.nameMl
                        : lang === "ta" && m.nameTa
                        ? m.nameTa
                        : m.name}
                    </strong>
                    <small>
                      {lang === "ml" ? m.roleMl : lang === "ta" ? m.roleTa : m.role}
                    </small>
                    {m.phone && <span>{m.phone}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {memberTab === "State executive committee" && (
            <div className="ks-roster-4">
              {EXECUTIVE_MEMBERS.map((m) => (
                <div key={m.id} className="ks-roster-item">
                  <span className="ks-avatar-ph">
                    <Users size={14} />
                  </span>
                  <div>
                    <strong>
                      {lang === "ml" ? m.nameMl : lang === "ta" ? m.nameTa : m.name}
                    </strong>
                    <small>
                      {lang === "ml" ? m.roleMl : lang === "ta" ? m.roleTa : m.role}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}

          {memberTab === "District committee" && (
            <div className="ks-roster-4">
              {KERALA_DISTRICTS.map((dist) => (
                <div key={dist} className="ks-roster-item">
                  <span className="ks-avatar-ph">{dist.slice(0, 2).toUpperCase()}</span>
                  <div>
                    <strong>
                      {tx(lang, `KSMA ${dist} Unit`, `KSMA ${distName(lang, dist)} യൂണിറ്റ്`, `KSMA ${distName(lang, dist)} பிரிவு`)}
                    </strong>
                    <small>{tx(lang, "District Committee Active", "ജില്ലാ കമ്മിറ്റി സജീവം", "மாவட்ட குழு செயலில்")}</small>
                    <span>
                      {(PORTAL_AREAS[dist] || []).length}{" "}
                      {tx(lang, "Meghala Chapters", "മേഖലാ യൂണിറ്റുകൾ", "மேகலா பிரிவுகள்")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {memberTab === "Meghala committee" && (
            <div className="ks-roster-4">
              {Object.entries(PORTAL_AREAS).map(([dist, units]) => (
                <div key={dist} className="ks-roster-item">
                  <span className="ks-avatar-ph">{dist.slice(0, 2).toUpperCase()}</span>
                  <div>
                    <strong>
                      {distName(lang, dist)} {tx(lang, "Meghalas", "മേഖലകൾ", "மேகலாக்கள்")} ({units.length})
                    </strong>
                    <small>{units.join(" · ")}</small>
                  </div>
                </div>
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
                  "Announcements, statutory circulars, and updates for members and district units.",
                  "അംഗങ്ങൾക്കും ജില്ലാ യൂണിറ്റുകൾക്കുമുള്ള അറിയിപ്പുകളും ഔദ്യോഗിക സർക്കുലറുകളും.",
                  "உறுப்பினர்கள் மற்றும் மாவட்டப் பிரிவுகளுக்கான அறிவிப்புகள் மற்றும் சுற்றறிக்கைகள்."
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

          <div className="ks-alert-bar">
            <div className="ks-alert-bar-left">
              <span className="ks-alert-icon">
                <Bell size={17} />
              </span>
              <div>
                <strong>
                  {tx(
                    lang,
                    "Need official circulars or district chapter updates?",
                    "ഔദ്യോഗിക സർക്കുലറുകളോ ജില്ലാ യൂണിറ്റ് വിവരങ്ങളോ ആവശ്യമുണ്ടോ?",
                    "அதிகாரப்பூர்வ சுற்றறிக்கைகள் அல்லது மாவட்டப் பிரிவு தகவல்கள் வேண்டுமா?"
                  )}
                </strong>
                <span>
                  {tx(
                    lang,
                    "Get State Committee notices and regulatory circulars on WhatsApp.",
                    "സംസ്ഥാന കമ്മിറ്റി അറിയിപ്പുകളും സർക്കുലറുകളും വാട്സാപ്പിൽ നേടുക.",
                    "மாநில குழு அறிவிப்புகள் மற்றும் சுற்றறிக்கைகளை வாட்ஸ்அப்பில் பெறுங்கள்."
                  )}
                </span>
              </div>
            </div>
            <a
              href={`https://wa.me/${KSMA_ORG.whatsapp}?text=${encodeURIComponent(
                "Hi KSMA Secretariat, please subscribe me to official KSMA Circulars & Notice alerts."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="ks-btn ks-btn-primary ks-btn-sm"
            >
              {tx(lang, "Subscribe to WhatsApp Alerts", "വാട്സാപ്പ് അറിയിപ്പുകൾ നേടുക", "வாட்ஸ்அப் அறிவிப்புகளில் சேரவும்")}
            </a>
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

      {/* BECOME PART OF KSMA + SATISFIED CLIENTS */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-dark-banner" style={{ marginBottom: 44 }}>
            <div className="ks-dark-banner-copy">
              <span className="ks-banner-pill">
                {tx(lang, "KSMA KERALA MEMBERSHIP", "KSMA കേരള അംഗത്വം", "KSMA கேரளா உறுப்பினர் சேர்க்கை")}
              </span>
              <h2>
                {pickLang(lang, {
                  en: "Become part of KSMA",
                  ml: "KSMA യുടെ ഭാഗമാകൂ",
                  ta: "KSMA-வின் ஒரு பகுதியாகுங்கள்",
                })}
              </h2>
              <p>
                {pickLang(lang, {
                  en: "Join KSMA, track your application, get your digital membership card, pay and renew online, and read notices from your committee.",
                  ml: "KSMA-യിൽ ചേരുക, അപേക്ഷയുടെ നില അറിയുക, ഡിജിറ്റൽ അംഗത്വ കാർഡ് നേടുക, ഓൺലൈനായി പണമടച്ച് പുതുക്കുക, കമ്മിറ്റിയുടെ അറിയിപ്പുകൾ വായിക്കുക.",
                  ta: "KSMA-இல் சேருங்கள், விண்ணப்ப நிலையைக் கண்காணியுங்கள், டிஜிட்டல் உறுப்பினர் அட்டையைப் பெறுங்கள், ஆன்லைனில் கட்டணம் செலுத்திப் புதுப்பியுங்கள், குழு அறிவிப்புகளைப் படியுங்கள்.",
                })}
              </p>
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

          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow green">
                {tx(lang, "Aakrikada Client Voices", "ആക്രിക്കട ഉപഭോക്തൃ അനുഭവങ്ങൾ", "அக்ரிகடா வாடிக்கையாளர் கருத்துகள்")}
              </span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Meet our satisfied clients",
                  ml: "ഞങ്ങളുടെ സംതൃപ്തരായ ഉപഭോക്താക്കളെ കണ്ടുമുട്ടുക",
                  ta: "எங்கள் திருப்திகரமான வாடிக்கையாளர்களை சந்திக்கவும்",
                })}
              </h2>
            </div>
            <Link to="/about-aakrikada" className="ks-text-link">
              {pickLang(lang, {
                en: "About Aakrikada",
                ml: "ആക്രിക്കടയെക്കുറിച്ച്",
                ta: "அக்ரிகடா பற்றி",
              })}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-quotes-2">
            {CLIENT_TESTIMONIALS.map((item) => (
              <blockquote key={item.id} className="ks-quote-card">
                <span className="ks-quote-icon">
                  <MessageSquareQuote size={20} />
                </span>
                <p>“{pickLang(lang, item.quote)}”</p>
                <footer>
                  <CheckCircle2 size={14} color="#158049" />
                  <strong>{pickLang(lang, item.name)}</strong>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* MEMBER HELP & GRIEVANCE FORM */}
      <section className="ks-section">
        <div className="ks-container ks-grievance-grid">
          <div className="ks-grievance-info">
            <h2 className="ks-h2">
              {pickLang(lang, {
                en: "We Are Here to Protect and Guide Every Scrap Merchant in Kerala",
                ml: "കേരളത്തിലെ ഓരോ ആക്രി വ്യാപാരിയെയും സംരക്ഷിക്കാനും വഴികാട്ടാനും ഞങ്ങളുണ്ട്",
                ta: "கேரளாவில் உள்ள ஒவ்வொரு பழைய பொருட்கள் வியாபாரியையும் பாதுகாக்கவும் வழிகாட்டவும் நாங்கள் உள்ளோம்",
              })}
            </h2>
            <p className="ks-sub">
              {tx(
                lang,
                "Reach out to our State Secretariat or nearest District Coordinator for membership support, KSPCB guidance, welfare fund assistance, or legal help.",
                "അംഗത്വ സഹായം, KSPCB മാർഗ്ഗനിർദ്ദേശം, ക്ഷേമനിധി സഹായം, നിയമ സഹായം എന്നിവയ്ക്കായി സംസ്ഥാന സെക്രട്ടേറിയറ്റുമായോ ജില്ലാ കോഓർഡിനേറ്ററുമായോ ബന്ധപ്പെടുക.",
                "உறுப்பினர் உதவி, KSPCB வழிகாட்டுதல், நல நிதி உதவி அல்லது சட்ட உதவிக்காக எங்கள் மாநில செயலகம் அல்லது மாவட்ட ஒருங்கிணைப்பாளரைத் தொடர்பு கொள்ளவும்."
              )}
            </p>

            <div className="ks-info-stack">
              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <small>{tx(lang, "STATE HELPLINE & AAKRI KADA CARE", "സംസ്ഥാന ഹെൽപ്പ്‌ലൈൻ & ആക്രിക്കട കെയർ", "மாநில உதவி எண் & அக்ரிகடா சேவை")}</small>
                  <strong>
                    {KSMA_ORG.helpline} / {KSMA_ORG.secondaryPhone}
                  </strong>
                </div>
              </div>

              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Mail size={18} />
                </span>
                <div>
                  <small>{tx(lang, "OFFICIAL SECRETARIAT EMAIL", "ഔദ്യോഗിക സെക്രട്ടേറിയറ്റ് ഇമെയിൽ", "அதிகாரப்பூர்வ செயலக மின்னஞ்சல்")}</small>
                  <strong>{KSMA_ORG.email}</strong>
                </div>
              </div>

              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Building2 size={18} />
                </span>
                <div>
                  <small>{tx(lang, "HEAD OFFICE (ALUVA, ERNAKULAM)", "സംസ്ഥാന ആസ്ഥാനം (ആലുവ, എറണാകുളം)", "தலைமை அலுவலகம் (ஆலுவா, எர்ணாகுளம்)")}</small>
                  <strong>{tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa)}</strong>
                </div>
              </div>
            </div>

            <Link to="/contact" className="ks-green-link">
              {tx(
                lang,
                "Find All District Offices & Contacts on Map",
                "എല്ലാ ജില്ലാ ഓഫീസുകളും ഫോൺ നമ്പറുകളും മാപ്പിൽ കാണുക",
                "அனைத்து மாவட்ட அலுவலகங்கள் & தொடர்புகளை வரைபடத்தில் காண்க"
              )}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-form-card">
            <h3>{tx(lang, "Member Help & Grievance Redressal", "അംഗത്വ സഹായ & പരാതി പരിഹാര ഫോം", "உறுப்பினர் உதவி & குறைதீர்ப்பு படிவம்")}</h3>
            <p>
              {tx(
                lang,
                "Submit your query — routed directly to your District & State Desk.",
                "നിങ്ങളുടെ സംശയമോ പരാതിയോ സമർപ്പിക്കുക — ജില്ലാ, സംസ്ഥാന ഡെസ്കിലേക്ക് നേരിട്ട് എത്തും.",
                "உங்கள் கேள்வியைச் சமர்ப்பிக்கவும் — உங்கள் மாவட்ட & மாநில பிரிவுக்கு நேரடியாக அனுப்பப்படும்."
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
                <span className="ks-eyebrow">{tx(lang, selectedOfficer.badge, "സംസ്ഥാനം", "மாநிலம்")}</span>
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
            <div style={{ borderRadius: 12, overflow: "hidden", height: 280, marginBottom: 16 }}>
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

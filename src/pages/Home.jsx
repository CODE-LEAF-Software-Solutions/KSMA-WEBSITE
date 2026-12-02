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
import { pickLang } from "../data/translations";
import "./Pages.css";

const PILLAR_ICONS = [Users, ShieldCheck, Recycle, HeartHandshake];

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
            src="/images/hero-kerala.png"
            alt=""
          />
        </div>
        <div className="ks-hero-scrim" aria-hidden="true" />

        <div className="ks-container ks-hero-inner">
          <div className="ks-hero-copy">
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
                    <strong>{p.title}</strong>
                    <span>{p.sub}</span>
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
              alt="Responsible Scrap Management & Recycling"
            />
            <div className="ks-about-caption">
              <strong>Responsible Scrap Management &amp; Recycling</strong>
              <span>14 Districts Connected</span>
            </div>
          </div>

          <div className="ks-about-copy">
            <span className="ks-eyebrow">Kerala Scrap Merchants Association</span>
            <h2 className="ks-h2">{pickLang(lang, ABOUT_KSMA_CONTENT.title)}</h2>
            {(ABOUT_KSMA_CONTENT.paragraphs[lang] || ABOUT_KSMA_CONTENT.paragraphs.en).map(
              (para, idx) => (
                <p key={idx}>{para}</p>
              )
            )}

            <div className="ks-mini-stats">
              <div>
                <span>REGISTRATION NO.</span>
                <strong>{KSMA_ORG.regNo}</strong>
              </div>
              <div>
                <span>ESTABLISHED</span>
                <strong>{KSMA_ORG.established}</strong>
              </div>
              <div>
                <span>HEAD OFFICE</span>
                <strong>{KSMA_ORG.headOfficeShort}</strong>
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
              <span className="ks-eyebrow green">Statewide Programmes</span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Activities and Events",
                  ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും",
                  ta: "செயல்பாடுகள் மற்றும் நிகழ்வுகள்",
                })}
              </h2>
              <p className="ks-sub">
                Highlighting community clean-up drives, worker safety workshops, and
                district coordination sessions across Kerala.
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
                  <img src={act.image} alt={act.title} />
                  <div className="ks-date-badge">
                    <strong>{act.day}</strong>
                    <span>{act.month}</span>
                  </div>
                  <span className="ks-media-pill">{act.badge}</span>
                </div>
                <div className="ks-event-body">
                  <h3>{act.title}</h3>
                  <p className="ks-meta-row">
                    <Calendar size={13} /> {act.dateText}
                  </p>
                  <p className="ks-meta-row">
                    <MapPin size={13} /> {act.location}
                  </p>
                  <div className="ks-event-foot">
                    <span className="ks-tag ks-tag-blue">{act.tag}</span>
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
              <span className="ks-eyebrow">State Office Bearers</span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Our committee",
                  ml: "ഞങ്ങളുടെ കമ്മിറ്റി",
                  ta: "எங்கள் குழு",
                })}
              </h2>
              <p className="ks-sub">
                Meet the elected state committee office bearers guiding KSMA policy,
                district chapters, and merchant welfare initiatives.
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
            {[
              "State office bearers",
              "State steering committee",
              "State executive committee",
              "District committee",
              "Meghala committee",
            ].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`ks-pill${memberTab === tab ? " active" : ""}`}
                onClick={() => setMemberTab(tab)}
              >
                {tab}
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
                    <strong>KSMA {dist} Unit</strong>
                    <small>District Committee Active</small>
                    <span>{(PORTAL_AREAS[dist] || []).length} Meghala Chapters</span>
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
                    <strong>{dist} Meghalas ({units.length})</strong>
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
                Announcements, statutory circulars, and updates for members and district
                units.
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
            {["All Notices", "Meetings", "Campaigns", "General"].map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`ks-pill${noticeTab === tab ? " active" : ""}`}
                  onClick={() => setNoticeTab(tab)}
                >
                  {tab}
                </button>
              )
            )}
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
                      {t}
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
                    <FileText size={12} /> {n.action}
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
                <strong>Need official circulars or district chapter updates?</strong>
                <span>Get State Committee notices and regulatory circulars on WhatsApp.</span>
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
              Subscribe to WhatsApp Alerts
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
                <img src={g.image} alt={g.title} />
                <div className="ks-gallery-overlay">
                  <strong>{g.title}</strong>
                  <span>{g.location}</span>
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
              <span className="ks-banner-pill">KSMA KERALA MEMBERSHIP</span>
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
              <span className="ks-eyebrow green">Aakrikada Client Voices</span>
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
              Reach out to our State Secretariat or nearest District Coordinator for
              membership support, KSPCB guidance, welfare fund assistance, or legal help.
            </p>

            <div className="ks-info-stack">
              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <small>STATE HELPLINE &amp; AAKRI KADA CARE</small>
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
                  <small>OFFICIAL SECRETARIAT EMAIL</small>
                  <strong>{KSMA_ORG.email}</strong>
                </div>
              </div>

              <div className="ks-info-card">
                <span className="ks-info-icon">
                  <Building2 size={18} />
                </span>
                <div>
                  <small>HEAD OFFICE (ALUVA, ERNAKULAM)</small>
                  <strong>{KSMA_ORG.officeAddress}</strong>
                </div>
              </div>
            </div>

            <Link to="/contact" className="ks-green-link">
              Find All District Offices &amp; Contacts on Map <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ks-form-card">
            <h3>Member Help &amp; Grievance Redressal</h3>
            <p>Submit your query — routed directly to your District &amp; State Desk.</p>

            {grievanceDone ? (
              <div className="ks-form-success">
                <CheckCircle2 size={38} color="#158049" />
                <h4>Enquiry Submitted Successfully</h4>
                <p>
                  Thank you, {grievance.name}. The {grievance.district} coordination team will
                  contact you shortly on {grievance.phone}.
                </p>
                <button
                  type="button"
                  className="ks-btn ks-btn-outline ks-btn-sm"
                  onClick={() => setGrievanceDone(false)}
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="ks-field">
                  <label>Full Name *</label>
                  <input
                    required
                    placeholder="Enter your name or yard name"
                    value={grievance.name}
                    onChange={(e) => setGrievance({ ...grievance, name: e.target.value })}
                  />
                </div>

                <div className="ks-form-grid">
                  <div className="ks-field">
                    <label>Phone Number *</label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 98460 XXXXX"
                      value={grievance.phone}
                      onChange={(e) => setGrievance({ ...grievance, phone: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>Select District *</label>
                    <select
                      value={grievance.district}
                      onChange={(e) => setGrievance({ ...grievance, district: e.target.value })}
                    >
                      {KERALA_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ks-field">
                  <label>Topic / Issue Category</label>
                  <select
                    value={grievance.topic}
                    onChange={(e) => setGrievance({ ...grievance, topic: e.target.value })}
                  >
                    <option>General Enquiry / Licensing</option>
                    <option>New Membership / ID Card</option>
                    <option>Welfare Fund &amp; Education Grant</option>
                    <option>KSPCB / Regulatory Compliance</option>
                    <option>Merchant Grievance &amp; Legal Aid</option>
                  </select>
                </div>

                <div className="ks-field">
                  <label>Your Message *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your query, district chapter, or grievance briefly..."
                    value={grievance.message}
                    onChange={(e) => setGrievance({ ...grievance, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%" }}>
                  <Send size={14} /> Submit Enquiry to KSMA Secretariat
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
                <span className="ks-eyebrow">{selectedOfficer.badge}</span>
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
                aria-label="Close"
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
                <Phone size={15} /> Call {selectedOfficer.phone}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

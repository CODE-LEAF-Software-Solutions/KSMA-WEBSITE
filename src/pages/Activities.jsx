import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Download, MapPin, Recycle, Users } from "lucide-react";
import { EVENTS_MEETINGS, FLAGSHIP_DRIVES } from "../data/ksmaData";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

const ACTIVITY_TABS = [
  { key: "All Activities", en: "All Activities", ml: "എല്ലാ പ്രവർത്തനങ്ങളും", ta: "அனைத்து செயல்பாடுகள்" },
  { key: "Awareness Campaigns", en: "Awareness Campaigns", ml: "ബോധവൽക്കരണ ക്യാമ്പെയ്‌നുകൾ", ta: "விழிப்புணர்வு இயக்கங்கள்" },
  { key: "Workshops & Safety Training", en: "Workshops & Safety Training", ml: "സുരക്ഷാ ശില്പശാലകൾ", ta: "பாதுகாப்புப் பயிற்சிகள்" },
  { key: "Welfare & Relief Camps", en: "Welfare & Relief Camps", ml: "ക്ഷേമ & ദുരിതാശ്വാസ ക്യാമ്പുകൾ", ta: "நலன்புரி & நிவாரண முகாம்கள்" },
  { key: "Executive & Delegate Meetings", en: "Executive & Delegate Meetings", ml: "നേതൃത്വ & പ്രതിനിധി യോഗങ്ങൾ", ta: "செயற்குழு & பிரதிநிதிகள் கூட்டங்கள்" },
];

const EVENT_TABS = [
  { key: "All Events", en: "All Events", ml: "എല്ലാ പരിപാടികളും", ta: "அனைத்து நிகழ்வுகள்" },
  { key: "Delegate Conventions", en: "Delegate Conventions", ml: "പ്രതിനിധി സമ്മേളനങ്ങൾ", ta: "பிரதிநிதி மாநாடுகள்" },
  { key: "Awareness Campaigns", en: "Awareness Campaigns", ml: "ബോധവൽക്കരണ ക്യാമ്പെയ്‌നുകൾ", ta: "விழிப்புணர்வு இயக்கங்கள்" },
  { key: "District Meets", en: "District Meets", ml: "ജില്ലാ യോഗങ്ങൾ", ta: "மாவட்ட சந்திப்புகள்" },
];

export default function Activities({ lang = "en" }) {
  const [actTab, setActTab] = useState("All Activities");
  const [evtTab, setEvtTab] = useState("All Events");
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3200);
  };

  const visibleDrives =
    actTab === "All Activities"
      ? FLAGSHIP_DRIVES
      : FLAGSHIP_DRIVES.filter((d) => d.category === actTab);

  const visibleEvents =
    evtTab === "All Events"
      ? EVENTS_MEETINGS
      : EVENTS_MEETINGS.filter((e) => e.category === evtTab);

  return (
    <div className="ks-page">
      {/* Header Banner */}
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-act-hero">
            <div>
              <span className="ks-eyebrow">
                {tx(lang, "Circular Economy & Social Responsibility", "ചാക്രിക സമ്പദ്‌വ്യവസ്ഥയും സാമൂഹിക ഉത്തരവാദിത്തവും", "சுழற்சிப் பொருளாதாரம் & சமூகப் பொறுப்பு")}
              </span>
              <h1 className="ks-h1">
                {pickLang(lang, {
                  en: "Activities, Programmes & Community Initiatives",
                  ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും സാമൂഹിക സംരംഭങ്ങളും",
                  ta: "செயல்பாடுகள், திட்டங்கள் & சமூக முயற்சிகள்",
                })}
              </h1>
              <p className="ks-sub">
                {pickLang(lang, {
                  en: "Empowering 12,500+ licensed scrap recyclers, scrap dealers, and local sanitation workers through educational awareness campaigns, occupational safety camps, and environmental drives across all 14 districts of Kerala.",
                  ml: "കേരളത്തിലെ 14 ജില്ലകളിലെയും 12,500-ലധികം വ്യാപാരികളെയും തൊഴിലാളികളെയും ബോധവൽക്കരണ ക്യാമ്പെയ്‌നുകളിലൂടെയും സുരക്ഷാ ക്യാമ്പുകളിലൂടെയും ശാക്തീകരിക്കുന്നു.",
                  ta: "கேரளாவின் 14 மாவட்டங்களிலும் உள்ள 12,500+ உரிமம் பெற்ற மறுசுழற்சியாளர்கள், பழைய பொருட்கள் வியாபாரிகள் மற்றும் தொழிலாளர்களை விழிப்புணர்வு முகாம்கள் மற்றும் பாதுகாப்புப் பயிற்சிகள் மூலம் மேம்படுத்துகிறது.",
                })}
              </p>
            </div>

            <div className="ks-act-counter">
              <span className="ks-counter-icon">
                <Recycle size={20} />
              </span>
              <div>
                <strong>340+</strong>
                <span>{tx(lang, "Active Initiatives Across Kerala", "കേരളത്തിലുടനീളമുള്ള സജീവ സംരംഭങ്ങൾ", "கேரளா முழுவதும் செயலில் உள்ள முயற்சிகள்")}</span>
              </div>
            </div>
          </div>

          <div className="ks-pills" style={{ marginTop: 24, marginBottom: 0 }}>
            {ACTIVITY_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`ks-pill${actTab === t.key ? " active" : ""}`}
                onClick={() => setActTab(t.key)}
              >
                {pickLang(lang, t)}
              </button>
            ))}
          </div>

          {toast && <div className="ks-inline-toast">{toast}</div>}
        </div>
      </section>

      {/* Flagship Statewide Drives */}
      <section className="ks-section" style={{ paddingTop: 28 }}>
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow green">
                {tx(lang, "Featured Flagship Initiatives", "പ്രധാന സംസ്ഥാനതല സംരംഭങ്ങൾ", "முக்கிய மாநில முயற்சிகள்")}
              </span>
              <h2 className="ks-h2">
                {tx(lang, "Flagship Statewide Drives", "സംസ്ഥാനതല പ്രധാന പരിപാടികൾ", "மாநில அளவிலான முக்கிய இயக்கங்கள்")}
              </h2>
            </div>
            <span className="ks-muted-note">
              {tx(lang, "Active Across 14 Kerala District Chapters", "കേരളത്തിലെ 14 ജില്ലാ യൂണിറ്റുകളിലും സജീവം", "கேரளாவின் 14 மாவட்ட பிரிவுகளிலும் செயலில்")}
            </span>
          </div>

          <div className="ks-cards-2">
            {(visibleDrives.length ? visibleDrives : FLAGSHIP_DRIVES).map((drive) => (
              <article key={drive.id} className="ks-flag-card">
                <div className="ks-flag-media">
                  <img src={drive.image} alt={pickLang(lang, drive.title)} />
                  <div className="ks-flag-badges">
                    <span className="ks-flag-badge blue">{pickLang(lang, drive.badge)}</span>
                    <span className="ks-flag-badge dark">{pickLang(lang, drive.subBadge)}</span>
                  </div>
                  <span className="ks-flag-date">{pickLang(lang, drive.dateText)}</span>
                </div>

                <div className="ks-flag-body">
                  <h3>{pickLang(lang, drive.title)}</h3>
                  <p>{pickLang(lang, drive.summary)}</p>

                  <div className="ks-flag-metrics">
                    {drive.metrics.map((m, idx) => (
                      <div key={idx}>
                        <strong>{typeof m.value === "string" ? m.value : pickLang(lang, m.value)}</strong>
                        <span>{pickLang(lang, m.label)}</span>
                      </div>
                    ))}
                  </div>

                  {drive.id === "flag-2" ? (
                    <Link to="/contact" className="ks-btn ks-btn-outline ks-btn-sm">
                      {pickLang(lang, drive.ctaLabel)}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline ks-btn-sm"
                      onClick={() =>
                        notify(
                          tx(
                            lang,
                            `Campaign details copied for "${pickLang(lang, drive.title)}".`,
                            `"${pickLang(lang, drive.title)}" ക്യാമ്പെയ്ൻ വിവരങ്ങൾ പകർത്തി.`,
                            `"${pickLang(lang, drive.title)}" இயக்க விவரங்கள் நகலெடுக்கப்பட்டன.`
                          )
                        )
                      }
                    >
                      {pickLang(lang, drive.ctaLabel)}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Events and Meetings */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <h2 className="ks-h2">
                {tx(lang, "Events and meetings", "പരിപാടികളും യോഗങ്ങളും", "நிகழ்வுகள் & கூட்டங்கள்")}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Conferences, district awareness programmes, and leadership coordination sessions organized across Kerala.",
                  "കേരളത്തിലുടനീളം സംഘടിപ്പിക്കുന്ന സമ്മേളനങ്ങൾ, ജില്ലാ ബോധവൽക്കരണ പരിപാടികൾ, നേതൃത്വ യോഗങ്ങൾ.",
                  "கேரளா முழுவதும் நடத்தப்படும் மாநாடுகள், மாவட்ட விழிப்புணர்வு நிகழ்ச்சிகள் மற்றும் தலைமை ஒருங்கிணைப்பு அமர்வுகள்."
                )}
              </p>
            </div>
            <div className="ks-row-gap">
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() =>
                  notify(
                    tx(
                      lang,
                      "2026 KSMA Annual Calendar schedule opened.",
                      "2026 KSMA വാർഷിക കലണ്ടർ പട്ടിക തുറന്നു.",
                      "2026 KSMA வருடாந்திர கால அட்டவணை திறக்கப்பட்டது."
                    )
                  )
                }
              >
                <Download size={13} /> {tx(lang, "Download Annual Calendar", "വാർഷിക കലണ്ടർ", "வருடாந்திர காலண்டர்")}
              </button>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setEvtTab("All Events")}
              >
                <Users size={13} /> {tx(lang, "Meetings Archive", "യോഗങ്ങളുടെ ശേഖരം", "கூட்டங்கள் ஆவணம்")}
              </button>
            </div>
          </div>

          <div className="ks-pills">
            {EVENT_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`ks-pill${evtTab === t.key ? " active" : ""}`}
                onClick={() => setEvtTab(t.key)}
              >
                {pickLang(lang, t)}
              </button>
            ))}
          </div>

          <div className="ks-cards-3">
            {visibleEvents.map((ev) => (
              <article key={ev.id} className="ks-event-card">
                <div className="ks-event-media">
                  <img src={ev.image} alt={pickLang(lang, ev.title)} />
                  <span className="ks-media-pill left">{pickLang(lang, ev.badge)}</span>
                </div>
                <div className="ks-event-body">
                  <p className="ks-meta-row" style={{ color: "#158049", fontWeight: 700 }}>
                    <Calendar size={12} /> {pickLang(lang, ev.dateText)}
                  </p>
                  <h3>{pickLang(lang, ev.title)}</h3>
                  <p className="ks-meta-row">
                    <MapPin size={12} /> {pickLang(lang, ev.venue)}
                  </p>
                  <p className="ks-event-desc">{pickLang(lang, ev.desc)}</p>
                  <div className="ks-event-chip">
                    <span className="ks-tag ks-tag-blue">{pickLang(lang, ev.chip)}</span>
                  </div>
                  <Link
                    to="/contact"
                    className="ks-btn ks-btn-primary ks-btn-sm"
                    style={{ width: "100%", marginTop: 12 }}
                  >
                    {pickLang(lang, ev.cta)}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

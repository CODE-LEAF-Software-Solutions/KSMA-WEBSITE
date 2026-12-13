import { useState } from "react";
import { Calendar, Download, MapPin, Recycle, Users, X } from "lucide-react";
import { EVENTS_MEETINGS, FLAGSHIP_DRIVES } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { buildUnitShowcase, getUnitDisplayName, useScope } from "../data/unitScope";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

const ACTIVITY_TABS = [
  { key: "All Activities", en: "All Activities", ml: "എല്ലാ പ്രവർത്തനങ്ങളും", ta: "அனைத்து செயல்பாடுகள்" },
  { key: "Awareness Campaigns", en: "Awareness Campaigns", ml: "ബോധവൽക്കരണ ക്യാമ്പെയ്‌നുകൾ", ta: "விழிப்புணர்வு இயக்கங்கள்" },
  { key: "Workshops & Safety Training", en: "Workshops & Safety Training", ml: "സുരക്ഷാ ശില്പശാലകൾ", ta: "பாதுகாப்புப் பயிற்சிகள்" },
  { key: "Executive & Delegate Meetings", en: "Executive & Delegate Meetings", ml: "നേതൃത്വ & പ്രതിനിധി യോഗങ്ങൾ", ta: "செயற்குழு & பிரதிநிதிகள் கூட்டங்கள்" },
];

const EVENT_TABS = [
  { key: "All Events", en: "All Events", ml: "എല്ലാ പരിപാടികളും", ta: "அனைத்து நிகழ்வுகள்" },
  { key: "Delegate Conventions", en: "Delegate Conventions", ml: "പ്രതിനിധി സമ്മേളനങ്ങൾ", ta: "பிரதிநிதி மாநாடுகள்" },
  { key: "Awareness Campaigns", en: "Awareness Campaigns", ml: "ബോധവൽക്കരണ ക്യാമ്പെയ്‌നുകൾ", ta: "விழிப்புணர்வு இயக்கங்கள்" },
  { key: "District Meets", en: "District Meets", ml: "ജില്ലാ യോഗങ്ങൾ", ta: "மாவட்ட சந்திப்புகள்" },
];

export default function Activities({ lang = "en" }) {
  const { users } = usePortal();
  const { scope } = useScope();
  const unit = buildUnitShowcase(scope, lang, users);

  const [actTab, setActTab] = useState("All Activities");
  const [evtTab, setEvtTab] = useState("All Events");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const sourceDrives = scope.level === "state" ? FLAGSHIP_DRIVES : unit.flagship;
  const sourceEvents = scope.level === "state" ? EVENTS_MEETINGS : unit.events;

  const visibleDrives =
    actTab === "All Activities"
      ? sourceDrives
      : sourceDrives.filter((d) => d.category === actTab);

  const visibleEvents =
    evtTab === "All Events"
      ? sourceEvents
      : sourceEvents.filter((e) => e.category === evtTab);

  return (
    <div className="ks-page">
      {/* Header Banner */}
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-act-hero">
            <div>
              <span className="ks-eyebrow">{unit.unitBadge}</span>
              <h1 className="ks-h1">
                {scope.level === "state"
                  ? pickLang(lang, {
                      en: "Activities, Programmes & Community Initiatives",
                      ml: "പ്രവർത്തനങ്ങളും പരിപാടികളും സാമൂഹിക സംരംഭങ്ങളും",
                      ta: "செயல்பாடுகள், திட்டங்கள் & சமூக முயற்சிகள்",
                    })
                  : `${getUnitDisplayName(scope, lang)} · ${tx(
                      lang,
                      "Activities & Initiatives",
                      "പ്രവർത്തനങ്ങളും സംരംഭങ്ങളും",
                      "செயல்பாடுகள் & முயற்சிகள்"
                    )}`}
              </h1>
              <p className="ks-sub">
                {scope.level === "state"
                  ? pickLang(lang, {
                      en: "KSMA activities support scrap merchants, recycling workers, and local communities through awareness, occupational safety, and environmental initiatives.",
                      ml: "ബോധവൽക്കരണം, തൊഴിൽസുരക്ഷ, പരിസ്ഥിതി പ്രവർത്തനങ്ങൾ എന്നിവയിലൂടെ വ്യാപാരികൾക്കും പുനരുപയോഗ തൊഴിലാളികൾക്കും പ്രാദേശിക സമൂഹങ്ങൾക്കും KSMA പിന്തുണ നൽകുന്നു.",
                      ta: "விழிப்புணர்வு, தொழிலாளர் பாதுகாப்பு மற்றும் சுற்றுச்சூழல் முயற்சிகள் மூலம் வணிகர்கள், மறுசுழற்சி தொழிலாளர்கள் மற்றும் உள்ளூர் சமூகங்களுக்கு KSMA ஆதரவு அளிக்கிறது.",
                    })
                  : unit.aboutLead}
              </p>
            </div>

            <div className="ks-act-counter">
              <span className="ks-counter-icon">
                <Recycle size={20} />
              </span>
              <div>
                <strong>{unit.stats[2]?.value || "340+"}</strong>
                <span>{unit.stats[2]?.label || tx(lang, "Active Initiatives", "സജീവ സംരംഭങ്ങൾ", "செயலில் உள்ள முயற்சிகள்")}</span>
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
        </div>
      </section>

      {/* Flagship Drives */}
      <section className="ks-section" style={{ paddingTop: 28 }}>
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow green">{unit.heroEyebrow}</span>
              <h2 className="ks-h2">
                {scope.level === "state"
                  ? tx(lang, "Flagship Statewide Drives", "സംസ്ഥാനതല പ്രധാന പരിപാടികൾ", "மாநில அளவிலான முக்கிய இயக்கங்கள்")
                  : tx(lang, "Featured Unit Programmes", "പ്രധാന യൂണിറ്റ് പരിപാടികൾ", "முக்கிய பிரிவுத் திட்டங்கள்")}
              </h2>
            </div>
            <span className="ks-muted-note">{getUnitDisplayName(scope, lang)}</span>
          </div>

          <div className="ks-cards-2">
            {(visibleDrives.length ? visibleDrives : sourceDrives).map((drive) => (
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
                  `Conferences, awareness programmes, and leadership sessions for ${getUnitDisplayName(scope, lang)}.`,
                  `${getUnitDisplayName(scope, lang)} തലത്തിൽ നടക്കുന്ന സമ്മേളനങ്ങളും ബോധവൽക്കരണ പരിപാടികളും നേതൃത്വ യോഗങ്ങളും.`,
                  `${getUnitDisplayName(scope, lang)} அளவில் நடத்தப்படும் மாநாடுகள், விழிப்புணர்வு நிகழ்ச்சிகள் மற்றும் தலைமை அமர்வுகள்.`
                )}
              </p>
            </div>
            <div className="ks-row-gap">
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setCalendarOpen(true)}
              >
                <Download size={13} /> {tx(lang, "Annual Calendar", "വാർഷിക കലണ്ടർ", "வருடாந்திர காலண்டர்")}
              </button>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setEvtTab("All Events")}
              >
                <Users size={13} /> {tx(lang, "All Events", "എല്ലാ പരിപാടികളും", "அனைத்து நிகழ்வுகள்")}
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
            {(visibleEvents.length ? visibleEvents : sourceEvents).map((ev) => (
              <article
                key={ev.id}
                className="ks-event-card"
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedEvent(ev)}
              >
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
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Animated Event Detail Popup */}
      {selectedEvent && (
        <div className="ks-modal-backdrop" onClick={() => setSelectedEvent(null)} role="dialog" aria-modal="true">
          <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <div>
                <span className="ks-eyebrow green">{pickLang(lang, selectedEvent.badge)}</span>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0a2542" }}>
                  {pickLang(lang, selectedEvent.title)}
                </h3>
              </div>
              <button type="button" className="ks-modal-close" onClick={() => setSelectedEvent(null)}>
                <X size={18} />
              </button>
            </div>
            <img
              src={selectedEvent.image}
              alt={pickLang(lang, selectedEvent.title)}
              style={{ width: "100%", height: 210, objectFit: "cover", borderRadius: 12, marginBottom: 14 }}
            />
            <p className="ks-meta-row" style={{ marginBottom: 6, fontWeight: 700, color: "#158049" }}>
              <Calendar size={14} /> {pickLang(lang, selectedEvent.dateText)}
            </p>
            <p className="ks-meta-row" style={{ marginBottom: 12 }}>
              <MapPin size={14} /> {pickLang(lang, selectedEvent.venue)}
            </p>
            <p style={{ fontSize: 14, color: "#334155", lineHeight: 1.65 }}>
              {pickLang(lang, selectedEvent.desc)}
            </p>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="ks-btn ks-btn-primary ks-btn-sm" onClick={() => setSelectedEvent(null)}>
                {tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animated Annual Calendar Popup */}
      {calendarOpen && (
        <div className="ks-modal-backdrop" onClick={() => setCalendarOpen(false)} role="dialog" aria-modal="true">
          <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <div>
                <span className="ks-eyebrow">{getUnitDisplayName(scope, lang)}</span>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0a2542" }}>
                  {tx(lang, "2026–2027 Annual Calendar", "2026–2027 വാർഷിക കലണ്ടർ", "2026–2027 வருடாந்திர காலண்டர்")}
                </h3>
              </div>
              <button type="button" className="ks-modal-close" onClick={() => setCalendarOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="ks-help-steps">
              {sourceEvents.map((ev) => (
                <div key={ev.id} className="ks-help-step">
                  <span className="ks-help-icon blue">
                    <Calendar size={16} />
                  </span>
                  <div>
                    <strong>{pickLang(lang, ev.title)}</strong>
                    <p>
                      {pickLang(lang, ev.dateText)} · {pickLang(lang, ev.venue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="ks-btn ks-btn-primary ks-btn-sm" onClick={() => setCalendarOpen(false)}>
                {tx(lang, "Done", "ശരി", "சரி")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

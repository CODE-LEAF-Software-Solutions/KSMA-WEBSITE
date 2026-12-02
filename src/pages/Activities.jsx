import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Download, MapPin, Recycle, Users } from "lucide-react";
import { EVENTS_MEETINGS, FLAGSHIP_DRIVES } from "../data/ksmaData";
import { pickLang } from "../data/translations";
import "./Pages.css";

const ACTIVITY_TABS = [
  "All Activities",
  "Awareness Campaigns",
  "Workshops & Safety Training",
  "Welfare & Relief Camps",
  "Executive & Delegate Meetings",
];

const EVENT_TABS = [
  "All Events",
  "Delegate Conventions",
  "Awareness Campaigns",
  "District Meets",
];

export default function Activities({ lang = "en", onOpenMembership }) {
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
              <span className="ks-eyebrow">Circular Economy &amp; Social Responsibility</span>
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
                <span>Active Initiatives Across Kerala</span>
              </div>
            </div>
          </div>

          <div className="ks-pills" style={{ marginTop: 24, marginBottom: 0 }}>
            {ACTIVITY_TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`ks-pill${actTab === t ? " active" : ""}`}
                onClick={() => setActTab(t)}
              >
                {t}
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
              <span className="ks-eyebrow green">Featured Flagship Initiatives</span>
              <h2 className="ks-h2">Flagship Statewide Drives</h2>
            </div>
            <span className="ks-muted-note">Active Across 14 Kerala District Chapters</span>
          </div>

          <div className="ks-cards-2">
            {(visibleDrives.length ? visibleDrives : FLAGSHIP_DRIVES).map((drive) => (
              <article key={drive.id} className="ks-flag-card">
                <div className="ks-flag-media">
                  <img src={drive.image} alt={drive.title} />
                  <div className="ks-flag-badges">
                    <span className="ks-flag-badge blue">{drive.badge}</span>
                    <span className="ks-flag-badge dark">{drive.subBadge}</span>
                  </div>
                  <span className="ks-flag-date">{drive.dateText}</span>
                </div>

                <div className="ks-flag-body">
                  <h3>{drive.title}</h3>
                  <p>{drive.summary}</p>

                  <div className="ks-flag-metrics">
                    {drive.metrics.map((m) => (
                      <div key={m.label}>
                        <strong>{m.value}</strong>
                        <span>{m.label}</span>
                      </div>
                    ))}
                  </div>

                  {drive.ctaLabel === "Enroll Worker" ? (
                    <Link to="/contact" className="ks-btn ks-btn-outline ks-btn-sm">
                      {drive.ctaLabel}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="ks-btn ks-btn-outline ks-btn-sm"
                      onClick={() => notify(`Campaign details copied for "${drive.title}".`)}
                    >
                      {drive.ctaLabel}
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
              <h2 className="ks-h2">Events and meetings</h2>
              <p className="ks-sub">
                Conferences, district awareness programmes, and leadership coordination
                sessions organized across Kerala.
              </p>
            </div>
            <div className="ks-row-gap">
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => notify("2026 KSMA Annual Calendar schedule opened.")}
              >
                <Download size={13} /> Download Annual Calendar
              </button>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setEvtTab("All Events")}
              >
                <Users size={13} /> Meetings Archive
              </button>
            </div>
          </div>

          <div className="ks-pills">
            {EVENT_TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`ks-pill${evtTab === t ? " active" : ""}`}
                onClick={() => setEvtTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="ks-cards-3">
            {visibleEvents.map((ev) => (
              <article key={ev.id} className="ks-event-card">
                <div className="ks-event-media">
                  <img src={ev.image} alt={ev.title} />
                  <span className="ks-media-pill left">{ev.badge}</span>
                </div>
                <div className="ks-event-body">
                  <p className="ks-meta-row" style={{ color: "#158049", fontWeight: 700 }}>
                    <Calendar size={12} /> {ev.dateText}
                  </p>
                  <h3>{ev.title}</h3>
                  <p className="ks-meta-row">
                    <MapPin size={12} /> {ev.venue}
                  </p>
                  <p className="ks-event-desc">{ev.desc}</p>
                  <div className="ks-event-chip">
                    <span className="ks-tag ks-tag-blue">{ev.chip}</span>
                  </div>
                  <Link
                    to="/contact"
                    className="ks-btn ks-btn-primary ks-btn-sm"
                    style={{ width: "100%", marginTop: 12 }}
                  >
                    {ev.cta}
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

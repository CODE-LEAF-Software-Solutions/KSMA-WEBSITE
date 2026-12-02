import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  EXECUTIVE_MEMBERS,
  KERALA_DISTRICTS,
  OFFICE_BEARERS,
  STEERING_MEMBERS,
} from "../data/ksmaData";
import { PORTAL_AREAS } from "../data/portalStore";
import { pickLang } from "../data/translations";
import "./Pages.css";

const MEGHALA_COUNT = Object.values(PORTAL_AREAS).reduce((sum, list) => sum + list.length, 0);

const STATS = [
  { num: "5", label: "State Office Bearers" },
  { num: "14", label: "State Steering Committee" },
  { num: "28", label: "State Executive Committee" },
  { num: `${MEGHALA_COUNT}`, label: "Meghala Units (14 Districts)" },
];

export default function Committee({ lang = "en" }) {
  const [openAccordions, setOpenAccordions] = useState({
    steering: true,
    executive: true,
    district: false,
    meghala: false,
  });

  const toggle = (key) =>
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="ks-page">
      {/* Header + 4 Stat Cards */}
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <span className="ks-eyebrow">Statewide Representation &amp; Unit Leadership</span>
          <h1 className="ks-h1">
            {pickLang(lang, {
              en: "KSMA Committee Directory & Leadership Structure",
              ml: "KSMA കമ്മിറ്റി ഡയറക്ടറിയും നേതൃത്വ ഘടനയും",
              ta: "KSMA குழு பட்டியல் & தலைமை அமைப்பு",
            })}
          </h1>
          <p className="ks-sub">
            {pickLang(lang, {
              en: "KSMA operates through state, district, and Meghala levels. Committee members and their statutory coordination roles are listed below.",
              ml: "സംസ്ഥാന, ജില്ലാ, മേഖലാ തലങ്ങളിലാണ് KSMA പ്രവർത്തിക്കുന്നത്. കമ്മിറ്റി അംഗങ്ങളുടെ വിവരങ്ങൾ താഴെ നൽകുന്നു.",
              ta: "KSMA மாநில, மாவட்ட மற்றும் மேகலா நிலைகளில் செயல்படுகிறது. குழு உறுப்பினர்கள் மற்றும் அவர்களின் ஒருங்கிணைப்புப் பொறுப்புகள் கீழே பட்டியலிடப்பட்டுள்ளன.",
            })}
          </p>

          <div className="ks-dir-stats">
            {STATS.map((s) => (
              <div key={s.label} className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <Building2 size={16} />
                </span>
                <div>
                  <strong>{s.num}</strong>
                  <span>{s.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* State Office Bearers */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <h2 className="ks-h2">State office bearers</h2>
              <p className="ks-sub">
                Elected leaders overseeing policy, member advocacy, regulatory compliance,
                and merchant welfare initiatives.
              </p>
            </div>
            <span className="ks-muted-note">Official State Executive Roles of KSMA</span>
          </div>

          <div className="ks-committee-5">
            {OFFICE_BEARERS.map((m) => (
              <article key={m.id} className="ks-member-card">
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
                  <span>{lang === "ml" ? m.roleMl : lang === "ta" ? m.roleTa : m.role}</span>
                  <div className="ks-member-foot">
                    <span>
                      <MapPin size={12} /> {m.location}
                    </span>
                    {m.phone && (
                      <a href={`tel:+91${m.phone.replace(/\s/g, "")}`} aria-label={`Call ${m.name}`}>
                        <Phone size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* State Committees Accordions */}
      <section className="ks-section">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <h2 className="ks-h2">State committees</h2>
              <p className="ks-sub">
                Governance councils coordinating district committees, trade guidance, and
                welfare programmes across Kerala.
              </p>
            </div>
            <span className="ks-muted-note">Click a committee below to view roster details</span>
          </div>

          <div className="ks-accordions">
            {/* State steering committee */}
            <div className="ks-acc-box">
              <button
                type="button"
                className="ks-acc-head"
                onClick={() => toggle("steering")}
                aria-expanded={openAccordions.steering}
              >
                <div className="ks-acc-title">
                  <ShieldCheck size={16} color="#0d3867" />
                  <strong>State steering committee</strong>
                </div>
                <div className="ks-acc-right">
                  <span className="ks-count-badge">{STEERING_MEMBERS.length}</span>
                  {openAccordions.steering ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {openAccordions.steering && (
                <div className="ks-acc-body">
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
                </div>
              )}
            </div>

            {/* State executive committee */}
            <div className="ks-acc-box">
              <button
                type="button"
                className="ks-acc-head"
                onClick={() => toggle("executive")}
                aria-expanded={openAccordions.executive}
              >
                <div className="ks-acc-title">
                  <Users size={16} color="#0d3867" />
                  <strong>State executive committee</strong>
                </div>
                <div className="ks-acc-right">
                  <span className="ks-count-badge">{EXECUTIVE_MEMBERS.length}</span>
                  {openAccordions.executive ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {openAccordions.executive && (
                <div className="ks-acc-body">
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
                </div>
              )}
            </div>

            {/* District committees */}
            <div className="ks-acc-box">
              <button
                type="button"
                className="ks-acc-head"
                onClick={() => toggle("district")}
                aria-expanded={openAccordions.district}
              >
                <div className="ks-acc-title">
                  <MapPin size={16} color="#0d3867" />
                  <strong>District committees</strong>
                </div>
                <div className="ks-acc-right">
                  <span className="ks-count-badge">14</span>
                  {openAccordions.district ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {openAccordions.district && (
                <div className="ks-acc-body">
                  <div className="ks-roster-4">
                    {KERALA_DISTRICTS.map((dist) => (
                      <div key={dist} className="ks-roster-item">
                        <span className="ks-avatar-ph">{dist.slice(0, 2).toUpperCase()}</span>
                        <div>
                          <strong>KSMA {dist} Unit</strong>
                          <small>District Committee Active</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Meghala committees */}
            <div className="ks-acc-box">
              <button
                type="button"
                className="ks-acc-head"
                onClick={() => toggle("meghala")}
                aria-expanded={openAccordions.meghala}
              >
                <div className="ks-acc-title">
                  <Building2 size={16} color="#0d3867" />
                  <strong>Meghala committees</strong>
                </div>
                <div className="ks-acc-right">
                  <span className="ks-count-badge">{MEGHALA_COUNT}</span>
                  {openAccordions.meghala ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {openAccordions.meghala && (
                <div className="ks-acc-body">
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
                </div>
              )}
            </div>
          </div>

          <div className="ks-directory-note">
            <Info size={15} />
            <span>
              {pickLang(lang, {
                en: "Entries marked “Name to be added” will be filled in when the association supplies the list.",
                ml: "അസോസിയേഷൻ പട്ടിക നൽകുമ്പോൾ “പേര് ചേർക്കും” എന്ന് കാണുന്നവ പൂരിപ്പിക്കും.",
                ta: "சங்கம் பட்டியலை வழங்கும்போது “பெயர் சேர்க்கப்படும்” எனக் காணப்படுபவை நிரப்பப்படும்.",
              })}
            </span>
          </div>

          <div className="ks-dark-banner" style={{ marginTop: 30 }}>
            <div className="ks-dark-banner-copy">
              <span className="ks-banner-pill">OFFICIAL SECRETARIAT COORDINATION</span>
              <h2>Need to Connect with Your District Committee or State Secretariat?</h2>
              <p>
                Find your nearest KSMA coordinator for membership approvals, welfare ID
                applications, and regulatory support.
              </p>
            </div>
            <div className="ks-dark-banner-actions">
              <Link to="/contact" className="ks-btn ks-btn-white">
                <Mail size={14} /> Contact State Secretariat
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

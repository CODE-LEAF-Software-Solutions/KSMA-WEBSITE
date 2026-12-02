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
import { distName, pickLang, tx } from "../data/translations";
import "./Pages.css";

const MEGHALA_COUNT = Object.values(PORTAL_AREAS).reduce((sum, list) => sum + list.length, 0);

const STATS = [
  { num: "5", label: { en: "State Office Bearers", ml: "സംസ്ഥാന ഭാരവാഹികൾ", ta: "மாநில நிர்வாகிகள்" } },
  { num: "14", label: { en: "State Steering Committee", ml: "സംസ്ഥാന സ്റ്റിയറിംഗ് കമ്മിറ്റി", ta: "மாநில வழிகாட்டுதல் குழு" } },
  { num: "28", label: { en: "State Executive Committee", ml: "സംസ്ഥാന എക്സിക്യൂട്ടീവ്", ta: "மாநில செயற்குழு" } },
  { num: `${MEGHALA_COUNT}`, label: { en: "Meghala Units (14 Districts)", ml: "മേഖലാ യൂണിറ്റുകൾ (14 ജില്ലകൾ)", ta: "மேகலா பிரிவுகள் (14 மாவட்டங்கள்)" } },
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
          <span className="ks-eyebrow">
            {tx(lang, "Statewide Representation & Unit Leadership", "സംസ്ഥാനതല പ്രാതിനിധ്യവും യൂണിറ്റ് നേതൃത്വവും", "மாநில பிரதிநிதித்துவம் & பிரிவு தலைமை")}
          </span>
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
              <div key={s.label.en} className="ks-dir-stat">
                <span className="ks-dir-icon">
                  <Building2 size={16} />
                </span>
                <div>
                  <strong>{s.num}</strong>
                  <span>{pickLang(lang, s.label)}</span>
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
              <h2 className="ks-h2">{tx(lang, "State office bearers", "സംസ്ഥാന ഭാരവാഹികൾ", "மாநில நிர்வாகிகள்")}</h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Elected leaders overseeing policy, member advocacy, regulatory compliance, and merchant welfare initiatives.",
                  "നയരൂപീകരണം, അംഗത്വ സംരക്ഷണം, നിയമാനുസൃത പ്രവർത്തനം, വ്യാപാരി ക്ഷേമം എന്നിവയ്ക്ക് നേതൃത്വം നൽകുന്ന ഭാരവാഹികൾ.",
                  "கொள்கை, உறுப்பினர் ஆதரவு, விதிமுறை இணக்கம் மற்றும் வணிகர் நலத் திட்டங்களை மேற்பார்வையிடும் தேர்ந்தெடுக்கப்பட்ட தலைவர்கள்."
                )}
              </p>
            </div>
            <span className="ks-muted-note">
              {tx(lang, "Official State Executive Roles of KSMA", "KSMA സംസ്ഥാന ഔദ്യോഗിക ഭാരവാഹികൾ", "KSMA அதிகாரப்பூர்வ மாநில நிர்வாகப் பொறுப்புகள்")}
            </span>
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
                  <span className="ks-member-badge">{tx(lang, m.badge, "സംസ്ഥാനം", "மாநிலம்")}</span>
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
              <h2 className="ks-h2">{tx(lang, "State committees", "സംസ്ഥാന കമ്മിറ്റികൾ", "மாநில குழுக்கள்")}</h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Governance councils coordinating district committees, trade guidance, and welfare programmes across Kerala.",
                  "ജില്ലാ കമ്മിറ്റികളെയും വ്യാപാര മാർഗ്ഗനിർദ്ദേശങ്ങളെയും ക്ഷേമ പദ്ധതികളെയും ഏകോപിപ്പിക്കുന്ന സമിതികൾ.",
                  "கேரளா முழுவதும் மாவட்ட குழுக்கள், வணிக வழிகாட்டுதல் மற்றும் நலத்திட்டங்களை ஒருங்கிணைக்கும் சபைகள்."
                )}
              </p>
            </div>
            <span className="ks-muted-note">
              {tx(lang, "Click a committee below to view roster details", "പട്ടിക കാണാൻ താഴെ കൊടുത്ത കമ്മിറ്റിയിൽ ക്ലിക്ക് ചെയ്യുക", "பட்டியலைப் பார்க்க கீழே உள்ள குழுவை கிளிக் செய்யவும்")}
            </span>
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
                  <strong>{tx(lang, "State steering committee", "സംസ്ഥാന സ്റ്റിയറിംഗ് കമ്മിറ്റി", "மாநில வழிகாட்டுதல் குழு")}</strong>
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
                  <strong>{tx(lang, "State executive committee", "സംസ്ഥാന എക്സിക്യൂട്ടീവ് കമ്മിറ്റി", "மாநில செயற்குழு")}</strong>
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
                  <strong>{tx(lang, "District committees", "ജില്ലാ കമ്മിറ്റികൾ", "மாவட்ட குழுக்கள்")}</strong>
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
                          <strong>
                            {tx(lang, `KSMA ${dist} Unit`, `KSMA ${distName(lang, dist)} യൂണിറ്റ്`, `KSMA ${distName(lang, dist)} பிரிவு`)}
                          </strong>
                          <small>{tx(lang, "District Committee Active", "ജില്ലാ കമ്മിറ്റി സജീവം", "மாவட்ட குழு செயலில்")}</small>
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
                  <strong>{tx(lang, "Meghala committees", "മേഖലാ കമ്മിറ്റികൾ", "மேகலா குழுக்கள்")}</strong>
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
                          <strong>
                            {distName(lang, dist)} {tx(lang, "Meghalas", "മേഖലകൾ", "மேகலாக்கள்")} ({units.length})
                          </strong>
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
              <span className="ks-banner-pill">
                {tx(lang, "OFFICIAL SECRETARIAT COORDINATION", "ഔദ്യോഗിക സെക്രട്ടേറിയറ്റ് ഏകോപനം", "அதிகாரப்பூர்வ செயலக ஒருங்கிணைப்பு")}
              </span>
              <h2>
                {tx(
                  lang,
                  "Need to Connect with Your District Committee or State Secretariat?",
                  "ജില്ലാ കമ്മിറ്റിയുമായോ സംസ്ഥാന സെക്രട്ടേറിയറ്റുമായോ ബന്ധപ്പെടണോ?",
                  "உங்கள் மாவட்ட குழு அல்லது மாநில செயலகத்தைத் தொடர்பு கொள்ள வேண்டுமா?"
                )}
              </h2>
              <p>
                {tx(
                  lang,
                  "Find your nearest KSMA coordinator for membership approvals, welfare ID applications, and regulatory support.",
                  "അംഗത്വ അനുമതി, ഐഡി കാർഡ്, നിയമ സഹായം എന്നിവയ്ക്കായി അടുത്തുള്ള KSMA കോഓർഡിനേറ്ററുമായി ബന്ധപ്പെടുക.",
                  "உறுப்பினர் ஒப்புதல், அடையாள அட்டை விண்ணப்பங்கள் மற்றும் சட்ட உதவிகளுக்கு அருகிலுள்ள KSMA ஒருங்கிணைப்பாளரைத் தொடர்பு கொள்ளுங்கள்."
                )}
              </p>
            </div>
            <div className="ks-dark-banner-actions">
              <Link to="/contact" className="ks-btn ks-btn-white">
                <Mail size={14} /> {tx(lang, "Contact State Secretariat", "സംസ്ഥാന സെക്രട്ടേറിയറ്റുമായി ബന്ധപ്പെടുക", "மாநில செயலகத்தைத் தொடர்பு கொள்ளவும்")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

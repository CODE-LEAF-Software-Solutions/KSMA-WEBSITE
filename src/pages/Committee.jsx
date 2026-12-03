import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  Mail,
  MapPin,
  Phone,
  Search,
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

const KNOWN_MEGHALA_LEADERS = {
  "Ernakulam::Perumbavoor": {
    name: "Shabeer Perumbavoor",
    nameMl: "ഷബീർ പെരുമ്പാവൂർ",
    role: { en: "State Secretary & Unit Leader", ml: "സംസ്ഥാന സെക്രട്ടറി & മേഖലാ നേതാവ്", ta: "மாநிலச் செயலாளர் & பிரிவு தலைவர்" },
    phone: "9446964444",
    image: "/images/committee/photo-3.jpg",
  },
  "Palakkad::Pattambi": {
    name: "Moidu Pattambi",
    nameMl: "Moidu Pattambi",
    role: { en: "State Working President & Unit Leader", ml: "വർക്കിംഗ് പ്രസിഡണ്ട് & മേഖലാ നേതാവ്", ta: "செயல் தலைவர் & பிரிவு தலைவர்" },
    phone: "9846304141",
    image: "/images/committee/photo-4.jpg",
  },
  "Kannur::Kannur": {
    name: "Arshad Kannur",
    nameMl: "Arshad Kannur",
    role: { en: "State Chief Patron & Unit Leader", ml: "ചീഫ് പേട്രൺ & മേഖലാ നേതാവ്", ta: "தலைமைப் புரவலர் & பிரிவு தலைவர்" },
    phone: "",
    image: "/images/committee/photo-5.jpg",
  },
};

export default function Committee({ lang = "en" }) {
  const [openAccordions, setOpenAccordions] = useState({
    steering: true,
    executive: false,
  });
  const [selectedDistrict, setSelectedDistrict] = useState("Ernakulam");
  const [selectedMeghala, setSelectedMeghala] = useState("all");
  const [query, setQuery] = useState("");

  const toggle = (key) =>
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleDistrictSelect = (dist) => {
    setSelectedDistrict(dist);
    setSelectedMeghala("all");
  };

  const meghalaOptions =
    selectedDistrict !== "all" ? PORTAL_AREAS[selectedDistrict] || [] : [];

  const filteredDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KERALA_DISTRICTS.filter((d) => {
      if (selectedDistrict !== "all" && d !== selectedDistrict) return false;
      const units = PORTAL_AREAS[d] || [];
      if (!q) return true;
      const dMatch =
        d.toLowerCase().includes(q) ||
        distName(lang, d).toLowerCase().includes(q);
      const uMatch = units.some((u) => {
        const known = KNOWN_MEGHALA_LEADERS[`${d}::${u}`];
        return (
          u.toLowerCase().includes(q) ||
          known?.name?.toLowerCase().includes(q) ||
          known?.nameMl?.toLowerCase().includes(q)
        );
      });
      return dMatch || uMatch;
    });
  }, [selectedDistrict, query, lang]);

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
              en: "KSMA operates through state, district, and Meghala levels. Browse state leaders and district-wise / Meghala-wise committees below.",
              ml: "സംസ്ഥാന, ജില്ലാ, മേഖലാ തലങ്ങളിലാണ് KSMA പ്രവർത്തിക്കുന്നത്. സംസ്ഥാന, ജില്ലാ, മേഖലാ കമ്മിറ്റി അംഗങ്ങളെ താഴെ തിരഞ്ഞെടുത്ത് കാണാം.",
              ta: "KSMA மாநில, மாவட்ட மற்றும் மேகலா நிலைகளில் செயல்படுகிறது. மாநில, மாவட்ட மற்றும் மேகலா குழு உறுப்பினர்களைக் கீழே காணலாம்.",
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
          </div>
        </div>
      </section>

      {/* District-wise & Meghala-wise Committees Browser */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow green">
                <MapPin size={12} />{" "}
                {tx(lang, "14 Districts · 76 Meghalas", "14 ജില്ലകൾ · 76 മേഖലകൾ", "14 மாவட்டங்கள் · 76 மேகலாக்கள்")}
              </span>
              <h2 className="ks-h2">
                {tx(
                  lang,
                  "District-wise & Meghala-wise Committees",
                  "ജില്ലാതല & മേഖലാ കമ്മിറ്റികൾ",
                  "மாவட்ட & மேகலா வாரியான குழுக்கள்"
                )}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Select a district and Meghala chapter below to view District Office Bearers and Meghala Committee members.",
                  "ജില്ലാ ഭാരവാഹികളെയും മേഖലാ കമ്മിറ്റി അംഗങ്ങളെയും കാണാൻ താഴെ നിന്ന് ജില്ലയും മേഖലയും തിരഞ്ഞെടുക്കുക.",
                  "மாவட்ட நிர்வாகிகள் மற்றும் மேகலா குழு உறுப்பினர்களைப் பார்க்க கீழே உள்ள மாவட்டம் மற்றும் மேகலாவைத் தேர்ந்தெடுக்கவும்."
                )}
              </p>
            </div>
          </div>

          <div className="ks-filter-panel">
            <div className="ks-filter-controls">
              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "Select District", "ജില്ല തിരഞ്ഞെടുക്കുക", "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்")}</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictSelect(e.target.value)}
                >
                  <option value="all">{tx(lang, "All 14 Districts", "എല്ലാ 14 ജില്ലകളും", "அனைத்து 14 மாவட்டங்களும்")}</option>
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {distName(lang, d)} ({(PORTAL_AREAS[d] || []).length})
                    </option>
                  ))}
                </select>
              </div>

              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "Filter by Meghala", "മേഖല തിരഞ്ഞെടുക്കുക", "மேகலா மூலம் வடிகட்டு")}</label>
                <select
                  value={selectedMeghala}
                  disabled={selectedDistrict === "all"}
                  onChange={(e) => setSelectedMeghala(e.target.value)}
                >
                  <option value="all">
                    {selectedDistrict === "all"
                      ? tx(lang, "Select a district first", "ആദ്യം ജില്ല തിരഞ്ഞെടുക്കുക", "முதலில் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்")
                      : tx(lang, `All Meghalas (${meghalaOptions.length})`, `എല്ലാ മേഖലകളും (${meghalaOptions.length})`, `அனைத்து மேகலாக்கள் (${meghalaOptions.length})`)}
                  </option>
                  {meghalaOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "Search Chapter or Leader", "മേഖലയോ നേതാവോ തിരയുക", "பிரிவு அல்லது தலைவரைத் தேடு")}</label>
                <div className="ks-search-box">
                  <Search size={15} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={tx(
                      lang,
                      "Search district, Meghala, or name...",
                      "ജില്ല, മേഖല, അല്ലെങ്കിൽ പേര്...",
                      "மாவட்டம், மேகலா அல்லது பெயர்..."
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Quick District Pills */}
            <div className="ks-pills" style={{ margin: "14px 0 0" }}>
              <button
                type="button"
                className={`ks-pill${selectedDistrict === "all" ? " active" : ""}`}
                onClick={() => handleDistrictSelect("all")}
              >
                {tx(lang, "All Districts", "എല്ലാ ജില്ലകളും", "அனைத்து மாவட்டங்கள்")}
              </button>
              {KERALA_DISTRICTS.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`ks-pill${selectedDistrict === d ? " active" : ""}`}
                  onClick={() => handleDistrictSelect(d)}
                >
                  {distName(lang, d)}
                </button>
              ))}
            </div>
          </div>

          <div className="ks-dist-stack">
            {filteredDistricts.length === 0 ? (
              <div className="ks-form-card" style={{ textAlign: "center" }}>
                <p style={{ marginBottom: 12 }}>
                  {tx(
                    lang,
                    "No matching district or Meghala committee found.",
                    "തിരഞ്ഞ ജില്ലയോ മേഖലാ കമ്മിറ്റിയോ കണ്ടെത്തിയില്ല.",
                    "பொருந்தக்கூடிய மாவட்டம் அல்லது மேகலா குழு இல்லை."
                  )}
                </p>
                <button
                  type="button"
                  className="ks-btn ks-btn-outline ks-btn-sm"
                  onClick={() => {
                    setSelectedDistrict("all");
                    setSelectedMeghala("all");
                    setQuery("");
                  }}
                >
                  {tx(lang, "Reset Filters", "ഫിൽട്ടർ മാറ്റുക", "வடிகட்டிகளை மீட்டமை")}
                </button>
              </div>
            ) : (
              filteredDistricts.map((dist) => {
                const units = PORTAL_AREAS[dist] || [];
                const q = query.trim().toLowerCase();
                const visibleUnits = units.filter((u) => {
                  if (selectedMeghala !== "all" && u !== selectedMeghala) return false;
                  if (!q) return true;
                  if (
                    dist.toLowerCase().includes(q) ||
                    distName(lang, dist).toLowerCase().includes(q)
                  ) {
                    return true;
                  }
                  const known = KNOWN_MEGHALA_LEADERS[`${dist}::${u}`];
                  return (
                    u.toLowerCase().includes(q) ||
                    known?.name?.toLowerCase().includes(q) ||
                    known?.nameMl?.toLowerCase().includes(q)
                  );
                });

                const districtRoles = [
                  {
                    role: tx(lang, "District President", "ജില്ലാ പ്രസിഡണ്ട്", "மாவட்டத் தலைவர்"),
                    code: "DP",
                  },
                  {
                    role: tx(lang, "District Secretary", "ജില്ലാ സെക്രട്ടറി", "மாவட்டச் செயலாளர்"),
                    code: "DS",
                  },
                  {
                    role: tx(lang, "District Treasurer", "ജില്ലാ ട്രഷറർ", "மாவட்டப் பொருளாளர்"),
                    code: "DT",
                  },
                ];

                return (
                  <article key={dist} className="ks-dist-block">
                    <div className="ks-dist-head">
                      <div>
                        <span className="ks-tag ks-tag-blue">
                          {tx(lang, "District Committee", "ജില്ലാ കമ്മിറ്റി", "மாவட்ட குழு")}
                        </span>
                        <h3>
                          {tx(
                            lang,
                            `KSMA ${dist} District Committee`,
                            `KSMA ${distName(lang, dist)} ജില്ലാ കമ്മിറ്റി`,
                            `KSMA ${distName(lang, dist)} மாவட்ட குழு`
                          )}
                        </h3>
                      </div>
                      <span className="ks-count-badge">
                        {units.length} {tx(lang, "Meghalas", "മേഖലകൾ", "மேகலாக்கள்")}
                      </span>
                    </div>

                    {/* District Office Bearer Slots */}
                    <div className="ks-roster-4" style={{ marginBottom: 18 }}>
                      {districtRoles.map((dr) => (
                        <div key={dr.code} className="ks-roster-item">
                          <span className="ks-avatar-ph">{dist.slice(0, 2).toUpperCase()}</span>
                          <div>
                            <strong>{dr.role}</strong>
                            <small>
                              {tx(lang, "Name to be updated", "പേര് ഉടൻ ചേർക്കും", "பெயர் விரைவில் சேர்க்கப்படும்")}
                            </small>
                            <span>{distName(lang, dist)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Meghala-wise Chapters inside this District */}
                    <div className="ks-meghala-subhead">
                      <strong>
                        {tx(
                          lang,
                          `Meghala Committees in ${dist}`,
                          `${distName(lang, dist)} ജില്ലയിലെ മേഖലാ കമ്മിറ്റികൾ`,
                          `${distName(lang, dist)} மாவட்ட மேகலா குழுக்கள்`
                        )}{" "}
                        ({visibleUnits.length})
                      </strong>
                      {selectedDistrict === dist && selectedMeghala !== "all" && (
                        <button
                          type="button"
                          className="ks-text-link"
                          onClick={() => setSelectedMeghala("all")}
                        >
                          {tx(lang, "Show all Meghalas", "എല്ലാ മേഖലകളും കാണിക്കുക", "அனைத்து மேகலாக்களையும் காட்டு")}
                        </button>
                      )}
                    </div>

                    <div className="ks-roster-4">
                      {visibleUnits.map((unit) => {
                        const known = KNOWN_MEGHALA_LEADERS[`${dist}::${unit}`];
                        return (
                          <div key={unit} className="ks-roster-item">
                            {known?.image ? (
                              <img src={known.image} alt={known.name} />
                            ) : (
                              <span className="ks-avatar-ph">
                                {unit.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            <div>
                              <strong>
                                {unit} {tx(lang, "Meghala", "മേഖല", "மேகலா")}
                              </strong>
                              <small>
                                {known
                                  ? lang === "ml" && known.nameMl
                                    ? known.nameMl
                                    : known.name
                                  : tx(
                                      lang,
                                      "President · Secretary · Treasurer (to be added)",
                                      "പ്രസിഡണ്ട് · സെക്രട്ടറി · ട്രഷറർ (ചേർക്കാനുണ്ട്)",
                                      "தலைவர் · செயலாளர் · பொருளாளர் (சேர்க்கப்படும்)"
                                    )}
                              </small>
                              <span>
                                {known
                                  ? pickLang(lang, known.role)
                                  : `${distName(lang, dist)} · ${tx(lang, "Active Unit", "സജീവ യൂണിറ്റ്", "செயலில் உள்ள பிரிவு")}`}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <div className="ks-directory-note" style={{ marginTop: 22 }}>
            <Info size={15} />
            <span>
              {pickLang(lang, {
                en: "District and Meghala committee rosters marked to be added will populate automatically once verified by the respective district secretaries.",
                ml: "ജില്ലാ, മേഖലാ കമ്മിറ്റികളിലെ ബാക്കിയുള്ള ഭാരവാഹികളുടെ പേരുകൾ അതത് ജില്ലാ സെക്രട്ടറിമാർ സ്ഥിരീകരിക്കുമ്പോൾ സ്വയം അപ്‌ഡേറ്റ് ആകും.",
                ta: "மாவட்ட மற்றும் மேகலா குழுக்களில் சேர்க்கப்பட வேண்டிய நிர்வாகிகளின் பெயர்கள் சம்பந்தப்பட்ட மாவட்டச் செயலாளர்கள் உறுதிப்படுத்தியதும் புதுப்பிக்கப்படும்.",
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

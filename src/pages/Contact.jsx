import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  Users,
} from "lucide-react";
import { KSMA_ORG } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { buildUnitShowcase, getUnitDisplayName, useScope } from "../data/unitScope";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

const TOPICS = [
  {
    value: "Membership Application & Verification",
    en: "Membership Application & Verification",
    ml: "അംഗത്വ അപേക്ഷ & പരിശോധന",
    ta: "உறுப்பினர் விண்ணப்பம் & சரிபார்ப்பு",
  },
  {
    value: "District / Meghala Committee Support",
    en: "District / Meghala Committee Support",
    ml: "ജില്ലാ / മേഖലാ കമ്മിറ്റി സഹായം",
    ta: "மாவட்ட / மேகலா குழு உதவி",
  },
  {
    value: "KSPCB / Licensing Inquiry",
    en: "KSPCB / Licensing Inquiry",
    ml: "KSPCB / ലൈസൻസിംഗ് അന്വേഷണം",
    ta: "KSPCB / உரிமம் விசாரணை",
  },
  {
    value: "Grievance Redressal",
    en: "Grievance Redressal",
    ml: "പരാതി പരിഹാരം",
    ta: "குறை தீர்ப்பு",
  },
];

export default function Contact({ lang = "en" }) {
  const { users, submitInquiry } = usePortal();
  const { scope } = useScope();
  const unit = buildUnitShowcase(scope, lang, users);

  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    topic: "",
    message: "",
    confirm: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    const result = await submitInquiry({
      name: form.name,
      phone: form.mobile,
      district: scope.district || "Ernakulam",
      topic: form.topic,
      message: form.message,
      meghala: scope.level === "meghala" ? scope.meghala : "",
    });
    if (result.ok) setSent(true);
    else setSubmitError(result.error);
  };

  const activeMapUrl =
    "https://www.openstreetmap.org/export/embed.html?bbox=76.332%2C10.088%2C76.418%2C10.135&layer=mapnik&marker=10.111%2C76.375";

  return (
    <div className="ks-page">
      {/* Top Header + Right Badges */}
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-contact-head">
            <div>
              <span className="ks-eyebrow">{unit.unitBadge}</span>
              <h1 className="ks-h1">
                {scope.level === "state"
                  ? pickLang(lang, {
                      en: "Contact Us",
                      ml: "ഞങ്ങളുമായി ബന്ധപ്പെടുക",
                      ta: "எங்களைத் தொடர்பு கொள்ள",
                    })
                  : `${tx(lang, "Contact", "ബന്ധപ്പെടുക", "தொடர்பு")} · ${getUnitDisplayName(scope, lang)}`}
              </h1>
              <p className="ks-sub">
                {tx(
                  lang,
                  `Reach out directly to ${unit.officeTitle} or our State Secretariat for membership verification, legal aid, and unit coordination.`,
                  `അംഗത്വ പരിശോധന, നിയമ സഹായം, യൂണിറ്റ് ഏകോപനം എന്നിവയ്ക്കായി ${unit.officeTitle}-മായോ സംസ്ഥാന സെക്രട്ടേറിയറ്റുമായോ ബന്ധപ്പെടുക.`,
                  `உறுப்பினர் சரிபார்ப்பு, சட்ட உதவி மற்றும் பிரிவு ஒருங்கிணைப்புக்காக ${unit.officeTitle} அல்லது மாநில செயலகத்தைத் தொடர்பு கொள்ளவும்.`
                )}
              </p>
            </div>

            <div className="ks-contact-badges">
              <div className="ks-cbadge">
                <Clock size={16} color="#158049" />
                <div>
                  <small>{tx(lang, "OFFICE HOURS", "പ്രവർത്തന സമയം", "அலுவலக நேரம்")}</small>
                  <strong>
                    {tx(lang, KSMA_ORG.officeHours, KSMA_ORG.officeHoursMl, KSMA_ORG.officeHoursTa)}
                  </strong>
                </div>
              </div>
              <div className="ks-cbadge">
                <Phone size={16} color="#0d3867" />
                <div>
                  <small>{tx(lang, "UNIT HELPLINE", "യൂണിറ്റ് ഹെൽപ്പ്‌ലൈൻ", "பிரிவு உதவி எண்")}</small>
                  <strong>{KSMA_ORG.grievancePhone}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Col Office Cards + Form */}
          <div className="ks-contact-grid">
            <div className="ks-office-stack">
              <div className="ks-office-card">
                <div className="ks-office-top">
                  <span className="ks-office-icon">
                    <Building2 size={18} />
                  </span>
                  <span className="ks-tag ks-tag-blue">{getUnitDisplayName(scope, lang)}</span>
                </div>
                <h3>{unit.officeTitle}</h3>
                {unit.primaryLeader && (
                  <p style={{ fontWeight: 700, color: "#0d3867" }}>
                    <Users size={13} />{" "}
                    {lang === "ml" && unit.primaryLeader.nameMl
                      ? unit.primaryLeader.nameMl
                      : unit.primaryLeader.name}{" "}
                    ({lang === "ml" ? unit.primaryLeader.roleMl : lang === "ta" ? unit.primaryLeader.roleTa : unit.primaryLeader.role})
                  </p>
                )}
                <p>
                  <MapPin size={13} /> {unit.officeAddress}
                </p>
                <p>
                  <Phone size={13} /> {unit.primaryLeader?.phone || KSMA_ORG.grievancePhone} (
                  {tx(lang, "Official Helpline", "ഔദ്യോഗിക ഹെൽപ്പ്‌ലൈൻ", "அதிகாரப்பூர்வ உதவி எண்")})
                </p>
                <p>
                  <Mail size={13} /> {KSMA_ORG.email}
                </p>
              </div>

              <div className="ks-wa-card">
                <div className="ks-wa-copy">
                  <MessageCircle size={20} />
                  <div>
                    <strong>{tx(lang, "WhatsApp us", "വാട്സാപ്പ് ചെയ്യുക", "வாட்ஸ்அப் செய்யுங்கள்")}</strong>
                    <span>
                      {tx(
                        lang,
                        `Fast response for ${getUnitDisplayName(scope, lang)} queries & circulars`,
                        `${getUnitDisplayName(scope, lang)} അന്വേഷണങ്ങൾക്ക് വേഗത്തിലുള്ള മറുപടി`,
                        `${getUnitDisplayName(scope, lang)} கேள்விகளுக்கு விரைவான பதில்`
                      )}
                    </span>
                  </div>
                </div>
                <a
                  href={`https://wa.me/${KSMA_ORG.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ks-btn ks-btn-green ks-btn-sm"
                >
                  {tx(lang, "Start WhatsApp Chat", "വാട്സാപ്പ് ചാറ്റ് തുടങ്ങുക", "வாட்ஸ்அப் சாட் தொடங்கவும்")}{" "}
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <div className="ks-form-card">
              <span className="ks-eyebrow">
                {tx(lang, "Direct Dispatch", "നേരിട്ടുള്ള സന്ദേശം", "நேரடி தகவல்")} · {getUnitDisplayName(scope, lang)}
              </span>
              <h3>
                {tx(
                  lang,
                  `Send a Message to ${unit.officeTitle}`,
                  `${unit.officeTitle}-ലേക്ക് സന്ദേശം അയയ്ക്കുക`,
                  `${unit.officeTitle} பிரிவுக்கு செய்தி அனுப்பவும்`
                )}
              </h3>
              <p>
                {tx(
                  lang,
                  "Inquiries are acknowledged within 24 working hours under official KSMA protocol.",
                  "ഔദ്യോഗിക KSMA മാനദണ്ഡം അനുസരിച്ച് 24 പ്രവൃത്തി മണിക്കൂറിനുള്ളിൽ മറുപടി നൽകുന്നതാണ്.",
                  "அதிகாரப்பூர்வ KSMA நடைமுறையின் கீழ் 24 வேலை மணி நேரத்திற்குள் பதில் அளிக்கப்படும்."
                )}
              </p>

              {sent ? (
                <div className="ks-form-success">
                  <CheckCircle2 size={38} color="#158049" />
                  <h4>
                    {tx(
                      lang,
                      `Message Routed to ${getUnitDisplayName(scope, lang)} Desk`,
                      `${getUnitDisplayName(scope, lang)} ഡെസ്കിലേക്ക് സന്ദേശം അയച്ചു`,
                      `${getUnitDisplayName(scope, lang)} பிரிவுக்கு செய்தி அனுப்பப்பட்டது`
                    )}
                  </h4>
                  <p>
                    {tx(
                      lang,
                      `Thank you, ${form.name}. Our team will get back to you on ${form.mobile}.`,
                      `നന്ദി, ${form.name}. ഞങ്ങളുടെ ടീം നിങ്ങളെ ഉടൻ ${form.mobile} എന്ന നമ്പറിൽ ബന്ധപ്പെടുന്നതാണ്.`,
                      `நன்றி, ${form.name}. எங்கள் குழு விரைவில் ${form.mobile} எண்ணில் உங்களைத் தொடர்பு கொள்ளும்.`
                    )}
                  </p>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline ks-btn-sm"
                    onClick={() => setSent(false)}
                  >
                    {tx(lang, "Send Another Message", "മറ്റൊരു സന്ദേശം അയയ്ക്കുക", "மற்றொரு செய்தி அனுப்புக")}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {submitError && <p className="ks-form-error" role="alert">{submitError}</p>}
                  <div className="ks-field">
                    <label>{tx(lang, "Your Name *", "നിങ്ങളുടെ പേര് *", "உங்கள் பெயர் *")}</label>
                    <input
                      required
                      placeholder={tx(lang, "Enter your full name", "മുഴുവൻ പേര് നൽകുക", "உங்கள் முழுப் பெயரை உள்ளிடவும்")}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Mobile Number *", "മൊബൈൽ നമ്പർ *", "மொபைல் எண் *")}</label>
                    <input
                      required
                      type="tel"
                      placeholder={tx(lang, "+91 Enter 10-digit mobile number", "+91 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക", "+91 10 இலக்க மொபைல் எண்")}
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Subject / Topic *", "വിഷയം *", "பொருள் / தலைப்பு *")}</label>
                    <select
                      required
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option value="">
                        {tx(lang, "Select topic of inquiry...", "വിഷയം തിരഞ്ഞെടുക്കുക...", "விசாரணைத் தலைப்பைத் தேர்ந்தெடுக்கவும்...")}
                      </option>
                      {TOPICS.map((t) => (
                        <option key={t.value} value={t.value}>
                          {pickLang(lang, t)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="ks-field">
                    <label>{tx(lang, "Message *", "സന്ദേശം *", "செய்தி *")}</label>
                    <textarea
                      required
                      rows={4}
                      placeholder={tx(
                        lang,
                        "Write your message or inquiry here...",
                        "നിങ്ങളുടെ സന്ദേശമോ അന്വേഷണമോ ഇവിടെ എഴുതുക...",
                        "உங்கள் செய்தி அல்லது விசாரணையை இங்கே எழுதவும்..."
                      )}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                  <label className="ks-check-row">
                    <input
                      type="checkbox"
                      required
                      checked={form.confirm}
                      onChange={(e) => setForm({ ...form, confirm: e.target.checked })}
                    />
                    <span>
                      {tx(
                        lang,
                        "I confirm this inquiry is genuine regarding scrap merchant welfare or public service coordination with KSMA Kerala.",
                        "ഈ അന്വേഷണം KSMA കേരളയുമായുള്ള വ്യാപാരി ക്ഷേമത്തെയോ പൊതുസേവനത്തെയോ സംബന്ധിച്ച യഥാർത്ഥ വിഷയമാണെന്ന് ഉറപ്പുനൽകുന്നു.",
                        "இந்த விசாரணை KSMA கேரளாவுடன் வணிகர் நலன் அல்லது பொதுச் சேவை தொடர்பான உண்மையான தகவல் என உறுதிசெய்கிறேன்."
                      )}
                    </span>
                  </label>
                  <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%" }}>
                    <Send size={14} /> {tx(lang, "Send message", "സന്ദേശം അയയ്ക്കുക", "செய்தி அனுப்புக")}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow">
                {tx(lang, "Geographic Reach", "ഭൂമിശാസ്ത്രപരമായ സാന്നിധ്യം", "புவியியல் அணுகல்")}
              </span>
              <h2 className="ks-h2">
                {tx(lang, "Find State Head Office on Map", "സംസ്ഥാന ആസ്ഥാനം മാപ്പിൽ കണ്ടെത്തുക", "வரைபடத்தில் மாநில தலைமை அலுவலகம்")}
              </h2>
              <p className="ks-sub">
                {tx(
                  lang,
                  "Central administrative hub in Ernakulam District coordinating all 14 districts & 76 Meghalas.",
                  "14 ജില്ലകളെയും 76 മേഖലകളെയും ഏകോപിപ്പിക്കുന്ന എറണാകുളം ജില്ലയിലെ പ്രധാന സംസ്ഥാന ഭരണ കേന്ദ്രം.",
                  "14 மாவட்டங்கள் மற்றும் 76 மேகலாக்களை ஒருங்கிணைக்கும் எர்ணாகுளம் மைய மாநில நிர்வாக அலுவலகம்."
                )}
              </p>
            </div>
          </div>

          <div className="ks-map-wrap">
            <iframe
              title="KSMA Office Location Map"
              src={activeMapUrl}
              loading="lazy"
            />
            <div className="ks-map-float">
              <div className="ks-map-float-title">
                <Building2 size={16} color="#0d3867" />
                <div>
                  <strong>
                    {tx(lang, "KSMA State Committee Office", "KSMA സംസ്ഥാന കമ്മിറ്റി ഓഫീസ്", "KSMA மாநில குழு அலுவலகம்")}
                  </strong>
                  <span>
                    {tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa)}
                  </span>
                </div>
              </div>
              <div className="ks-map-links">
                <a
                  href="https://maps.google.com/?q=Marampally+Aluva+Ernakulam+Kerala"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tx(lang, "Open in Google Maps", "ഗൂഗിൾ മാപ്പിൽ തുറക്കുക", "கூகுள் மேப்பில் திறக்க")} <ExternalLink size={11} />
                </a>
                <a
                  href="https://maps.google.com/?daddr=Aluva+Ernakulam+Kerala"
                  target="_blank"
                  rel="noreferrer"
                >
                  {tx(lang, "Driving Directions", "വഴി കാണുക", "வழித்தடம்")} <ExternalLink size={11} />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom 3 Desks */}
          <div className="ks-cards-3" style={{ marginTop: 28 }}>
            <article className="ks-desk-card">
              <ShieldAlert size={18} color="#0d3867" />
              <h3>{tx(lang, "State Grievance Cell", "സംസ്ഥാന പരാതി പരിഹാര സെൽ", "மாநில குறைதீர்ப்புப் பிரிவு")}</h3>
              <p>
                {tx(
                  lang,
                  "Arbitration and resolution desk for inter-merchant disputes, police coordination, and statutory roadside intercepts.",
                  "വ്യാപാര തർക്ക പരിഹാരം, പോലീസ് ഏകോപനം, റോഡ് പരിശോധനാ സഹായം എന്നിവയ്ക്കുള്ള ഡെസ്ക്.",
                  "வணிகர் தகராறு தீர்வு, காவல்துறை ஒருங்கிணைப்பு மற்றும் சட்ட உதவிகளுக்கான பிரிவு."
                )}
              </p>
              <div className="ks-desk-links">
                <span><Phone size={12} /> {KSMA_ORG.grievancePhone}</span>
                <span><Mail size={12} /> {KSMA_ORG.grievanceEmail}</span>
              </div>
            </article>

            <article className="ks-desk-card">
              <Users size={18} color="#158049" />
              <h3>{tx(lang, "Membership & Welfare Desk", "അംഗത്വ & ക്ഷേമ ഡെസ്ക്", "உறுப்பினர் & நலன்புரி பிரிவு")}</h3>
              <p>
                {tx(
                  lang,
                  "New member registration, annual renewals, ID card issuance, and medical / accidental insurance coverage filings.",
                  "പുതിയ അംഗത്വ രജിസ്ട്രേഷൻ, പുതുക്കൽ, ഐഡി കാർഡ് വിതരണം, മെഡിക്കൽ / അപകട ഇൻഷുറൻസ് സഹായം.",
                  "புதிய உறுப்பினர் பதிவு, புதுப்பித்தல், அடையாள அட்டை மற்றும் மருத்துவ / விபத்துக் காப்பீட்டு உதவி."
                )}
              </p>
              <div className="ks-desk-links">
                <span><Phone size={12} /> {KSMA_ORG.helpline}</span>
                <span><Mail size={12} /> {KSMA_ORG.membershipEmail}</span>
              </div>
            </article>

            <article className="ks-desk-card">
              <MapPin size={18} color="#165999" />
              <h3>{tx(lang, "Statutory & Govt. Liaison", "നിയമ & സർക്കാർ ഏകോപന ഡെസ്ക്", "சட்ட & அரசு தொடர்புப் பிரிவு")}</h3>
              <p>
                {tx(
                  lang,
                  "Directives for Pollution Control Board instructions, Local Self Government (LSG) scrap management accords, and press inquiries.",
                  "മലിനീകരണ നിയന്ത്രണ ബോർഡ് നിർദ്ദേശങ്ങൾ, തദ്ദേശ സ്വയംഭരണ (LSG) കരാറുകൾ, മാധ്യമ വിവരങ്ങൾ എന്നിവയ്ക്കായി.",
                  "மாசு கட்டுப்பாட்டு வாரிய வழிகாட்டுதல்கள், உள்ளாட்சி அமைப்பு (LSG) ஒப்பந்தங்கள் மற்றும் ஊடகத் தகவல்கள்."
                )}
              </p>
              <div className="ks-desk-links">
                <span><Building2 size={12} /> {tx(lang, "Public Relations Cell", "പബ്ലിക് റിലേഷൻസ് സെൽ", "மக்கள் தொடர்புப் பிரிவு")}</span>
                <span><Mail size={12} /> {KSMA_ORG.email}</span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}

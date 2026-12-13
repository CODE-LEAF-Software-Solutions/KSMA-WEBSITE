import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Building2,
  HelpCircle,
  Lock,
  MapPin,
  Menu,
  Phone,
  Recycle,
  ShieldCheck,
  X,
} from "lucide-react";
import { KERALA_DISTRICTS, KSMA_ORG } from "../data/ksmaData";
import { PORTAL_AREAS, usePortal } from "../data/portalStore";
import { getUnitDisplayName, useScope } from "../data/unitScope";
import { distName, pickLang, tx } from "../data/translations";
import { AakriKadaMark, KsmaCrest } from "./BrandMarks";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", en: "Home", ml: "ഹോം", ta: "முகப்பு", end: true },
  { to: "/who-we-are", en: "About KSMA", ml: "കെഎസ്എംഎ", ta: "KSMA பற்றி" },
  { to: "/committee", en: "Committee", ml: "കമ്മിറ്റി", ta: "குழு" },
  { to: "/activities", en: "Activities", ml: "പ്രവർത്തനങ്ങൾ", ta: "செயல்பாடுகள்" },
  { to: "/gallery", en: "Gallery", ml: "ഗാലറി", ta: "தொகுப்பு" },
  { to: "/notices", en: "Notices", ml: "അറിയിപ്പുകൾ", ta: "அறிவிப்புகள்" },
  { to: "/contact", en: "Contact", ml: "ബന്ധപ്പെടുക", ta: "தொடர்பு" },
];

export default function Navbar({ lang, setLang, onOpenHelp }) {
  const { currentUser } = usePortal();
  const { scope, setLevel, setDistrict, setMeghala } = useScope();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meghalaList = PORTAL_AREAS[scope.district] || [];
  const meghalaCount = Object.values(PORTAL_AREAS).reduce((n, l) => n + l.length, 0);
  const activeUnitText = getUnitDisplayName(scope, lang);

  return (
    <header className="ks-header">
      {/* Brand bar — KSMA + Aakri Kada Logo ALWAYS visible + How It Works button */}
      <div className="ks-brandbar">
        <div className="ks-container ks-brandbar-in">
          <Link to="/" className="ks-brand-logo" onClick={() => setMobileOpen(false)}>
            <KsmaCrest size={54} />
            <div>
              <div className="ks-brand-title">
                <strong>KSMA</strong>
                <span>
                  {scope.level === "state"
                    ? tx(lang, "KERALA", "കേരളം", "கேரளா")
                    : activeUnitText}
                </span>
              </div>
              <p className="ks-brand-sub">
                {tx(
                  lang,
                  "KERALA SCRAP MERCHANTS ASSOCIATION",
                  "കേരള സ്ക്രാപ്പ് മർച്ചന്റ്സ് അസ്സോസിയേഷൻ",
                  "கேரள ஸ்கிராப் வணிகர்கள் சங்கம்"
                )}
              </p>
            </div>
          </Link>

          <div className="ks-brandbar-right">
            <a className="ks-helpline-link" href={`tel:${KSMA_ORG.helpline.replace(/\s/g, "")}`}>
              <Phone size={14} />
              <span>{KSMA_ORG.helpline}</span>
            </a>
            <button
              type="button"
              className="ks-help-pill ks-help-icon"
              onClick={onOpenHelp}
              aria-label={tx(lang, "How It Works / Help", "സഹായം / ഉപയോഗരീതി", "உதவி / வழிமுறை")}
            >
              <HelpCircle size={20} />
            </button>

            <Link
              to="/"
              className="ks-aakri-top-link"
              title="Aakri Kada — Recycle for a Better Planet"
              onClick={() => setMobileOpen(false)}
            >
              <AakriKadaMark />
            </Link>

            <button
              type="button"
              className="ks-mobile-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={tx(lang, "Toggle menu", "മെനു", "மெனு")}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
            <div className="ks-lang-toggle ks-lang-brand" role="group" aria-label="Language toggle">
              <button
                type="button"
                className={lang === "en" ? "active" : ""}
                onClick={() => setLang("en")}
              >
                ENG
              </button>
              <span>|</span>
              <button
                type="button"
                className={lang === "ml" ? "active" : ""}
                onClick={() => setLang("ml")}
              >
                മലയാളം
              </button>
              <span>|</span>
              <button
                type="button"
                className={lang === "ta" ? "active" : ""}
                onClick={() => setLang("ta")}
              >
                தமிழ்
              </button>
            </div>
        </div>
      </div>

      {/* Primary Navigation bar */}
      <nav className={`ks-navbar${mobileOpen ? " open" : ""}`} aria-label="Primary">
        <div className="ks-container ks-navbar-in">
          <ul className="ks-nav-links">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                >
                  {pickLang(lang, item)}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="ks-nav-actions">
            <div className="ks-lang-toggle ks-lang-nav" role="group" aria-label="Language toggle">
              <button
                type="button"
                className={lang === "en" ? "active" : ""}
                onClick={() => setLang("en")}
              >
                ENG
              </button>
              <span>|</span>
              <button
                type="button"
                className={lang === "ml" ? "active" : ""}
                onClick={() => setLang("ml")}
              >
                മലയാളം
              </button>
              <span>|</span>
              <button
                type="button"
                className={lang === "ta" ? "active" : ""}
                onClick={() => setLang("ta")}
              >
                தமிழ்
              </button>
            </div>
            <Link
              to={currentUser ? "/portal" : "/login"}
              className="ks-nav-login"
              onClick={() => setMobileOpen(false)}
            >
              <Lock size={13} />
              {currentUser
                ? pickLang(lang, {
                    en: "Dashboard",
                    ml: "ഡാഷ്ബോർഡ്",
                    ta: "முகப்புப் பக்கம்",
                  })
                : pickLang(lang, {
                    en: "Member Login",
                    ml: "മെമ്പർ ലോഗിൻ",
                    ta: "உறுப்பினர் உள்நுழைவு",
                  })}
            </Link>
            <Link
              to="/register"
              className="ks-nav-cta"
              onClick={() => setMobileOpen(false)}
            >
              <Recycle size={14} />
              {pickLang(lang, {
                en: "Join as a Member",
                ml: "അംഗമാകൂ",
                ta: "உறுப்பினராகுங்கள்",
              })}
            </Link>
          </div>
        </div>
      </nav>

      {/* Interactive Unit Level Switcher Bar (State / District / Meghala) */}
      <div className="ks-scope-bar">
        <div className="ks-container ks-scope-bar-in">
          <div className="ks-scope-modes" role="group" aria-label={tx(lang, "Unit showcase level", "തലം തിരഞ്ഞെടുക്കുക", "பிரிவு நிலை")}>
            <button
              type="button"
              className={`ks-mode-btn${scope.level === "state" ? " active" : ""}`}
              onClick={() => setLevel("state")}
            >
              <ShieldCheck size={13} />
              {tx(lang, "State", "സംസ്ഥാനം", "மாநிலம்")}
            </button>

            <button
              type="button"
              className={`ks-mode-btn${scope.level === "district" ? " active" : ""}`}
              onClick={() => setLevel("district")}
            >
              <MapPin size={13} />
              {tx(lang, "District", "ജില്ല", "மாவட்டம்")}
            </button>

            <button
              type="button"
              className={`ks-mode-btn${scope.level === "meghala" ? " active" : ""}`}
              onClick={() => setLevel("meghala")}
            >
              <Building2 size={13} />
              {tx(lang, "Meghala", "മേഖല", "மேகலா")}
            </button>
          </div>

          <div className="ks-scope-pickers">
            {scope.level === "state" ? (
              <div className="ks-scope-summary">
                <span>
                  {tx(
                    lang,
                    `All 14 Districts · ${meghalaCount} Meghalas`,
                    `14 ജില്ലകൾ · ${meghalaCount} മേഖലകൾ`,
                    `14 மாவட்டங்கள் · ${meghalaCount} மேகலாக்கள்`
                  )}
                </span>
                <button
                  type="button"
                  className="ks-scope-switch-hint"
                  onClick={() => setLevel("district")}
                >
                  {tx(lang, "Choose District →", "ജില്ല തിരഞ്ഞെടുക്കൂ →", "மாவட்டம் தேர்வு →")}
                </button>
              </div>
            ) : (
              <div className="ks-scope-selects">
                <select
                  aria-label={tx(lang, "Select District", "ജില്ല തിരഞ്ഞെടുക്കുക", "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்")}
                  value={scope.district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {distName(lang, d)}
                    </option>
                  ))}
                </select>

                {scope.level === "meghala" && (
                  <select
                    aria-label={tx(lang, "Select Meghala", "മേഖല തിരഞ്ഞെടുക്കുക", "மேகலா பிரிவைத் தேர்ந்தெடுக்கவும்")}
                    value={scope.meghala}
                    onChange={(e) => setMeghala(e.target.value)}
                  >
                    {meghalaList.map((m) => (
                      <option key={m} value={m}>
                        {m} {tx(lang, "Meghala", "മേഖല", "மேகலா")}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

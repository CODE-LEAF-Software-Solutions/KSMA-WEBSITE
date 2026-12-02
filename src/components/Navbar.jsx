import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Lock, Menu, Phone, MapPin, Recycle, X } from "lucide-react";
import { KSMA_ORG } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { pickLang, tx } from "../data/translations";
import { AakriKadaMark, KsmaCrest } from "./BrandMarks";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", en: "Home", ml: "ഹോം", ta: "முகப்பு", end: true },
  { to: "/who-we-are", en: "About KSMA", ml: "കെഎസ്എംഎ", ta: "KSMA பற்றி" },
  { to: "/committee", en: "Committee", ml: "കമ്മിറ്റി", ta: "குழு" },
  { to: "/activities", en: "Activities", ml: "പ്രവർത്തനങ്ങൾ", ta: "செயல்பாடுகள்" },
  { to: "/gallery", en: "Gallery", ml: "ഗാലറി", ta: "தொகுப்பு" },
  { to: "/notices", en: "Notices", ml: "അറിയിപ്പുകൾ", ta: "அறிவிப்புகள்" },
  { to: "/about-aakrikada", en: "Aakrikada", ml: "ആക്രിക്കട", ta: "அக்ரிகடா" },
  { to: "/contact", en: "Contact", ml: "ബന്ധപ്പെടുക", ta: "தொடர்பு" },
];

export default function Navbar({ lang, setLang }) {
  const { currentUser } = usePortal();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="ks-header">
      {/* Top utility bar */}
      <div className="ks-utility">
        <div className="ks-container ks-utility-in">
          <div className="ks-utility-left">
            <a href={`tel:${KSMA_ORG.helpline.replace(/\s/g, "")}`}>
              <Phone size={12} /> {tx(lang, "Helpline:", "ഹെൽപ്പ്‌ലൈൻ:", "உதவி எண்:")} {KSMA_ORG.helpline}
            </a>
            <span className="ks-hide-sm">
              <MapPin size={12} /> {tx(lang, "State HQ:", "സംസ്ഥാന ആസ്ഥാനം:", "மாநில தலைமையகம்:")}{" "}
              {tx(lang, KSMA_ORG.headOfficeShort, KSMA_ORG.headOfficeShortMl, KSMA_ORG.headOfficeShortTa)}
            </span>
          </div>
          <div className="ks-utility-right">
            <span className="ks-hide-sm">
              {tx(lang, "Govt. Reg. No:", "രജി. നമ്പർ:", "அரசு பதிவு எண்:")} {KSMA_ORG.topRegNo}
            </span>
            <div className="ks-lang-toggle" role="group" aria-label="Language toggle">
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
      </div>

      {/* Brand bar */}
      <div className="ks-brandbar">
        <div className="ks-container ks-brandbar-in">
          <Link to="/" className="ks-brand-logo">
            <KsmaCrest size={48} />
            <div>
              <div className="ks-brand-title">
                <strong>KSMA</strong>
                <span>KERALA</span>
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
            <Link to="/about-aakrikada" className="ks-hide-sm">
              <AakriKadaMark />
            </Link>
            <button
              type="button"
              className="ks-mobile-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation bar */}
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
    </header>
  );
}

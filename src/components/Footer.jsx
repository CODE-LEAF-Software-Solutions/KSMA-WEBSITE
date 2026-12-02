import { Link } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { KSMA_ORG } from "../data/ksmaData";
import { pickLang, tx } from "../data/translations";
import { AakriKadaMark, KsmaCrest } from "./BrandMarks";
import "./Footer.css";

export default function Footer({ lang = "en" }) {
  return (
    <footer className="ks-footer">
      <div className="ks-container">
        {/* Top Support Row */}
        <div className="ks-footer-top">
          <div>
            <h2 className="ks-footer-heading">
              {pickLang(lang, {
                en: "Contact us",
                ml: "ഞങ്ങളുമായി ബന്ധപ്പെടുക",
                ta: "எங்களைத் தொடர்பு கொள்ள",
              })}
            </h2>
            <p className="ks-footer-lead">
              {pickLang(lang, {
                en: "We are happy to help with your questions.",
                ml: "നിങ്ങളുടെ ചോദ്യങ്ങൾക്ക് മറുപടി നൽകാൻ ഞങ്ങൾ സദാ സന്നദ്ധരാണ്.",
                ta: "உங்கள் கேள்விகளுக்கு உதவ நாங்கள் மகிழ்ச்சியடைகிறோம்.",
              })}
            </p>

            <div className="ks-footer-offices">
              <div>
                <strong>{tx(lang, "KSMA State Committee office", "KSMA സംസ്ഥാന കമ്മിറ്റി ഓഫീസ്", "KSMA மாநில குழு அலுவலகம்")}</strong>
                <p>{tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa)}</p>
                <a href={`mailto:${KSMA_ORG.email}`}>{KSMA_ORG.email}</a>
              </div>
              <div>
                <strong>{tx(lang, "Aakri Kada customer care", "ആക്രിക്കട കസ്റ്റമർ കെയർ", "அக்ரிகடா வாடிக்கையாளர் சேவை")}</strong>
                <a href={`tel:${KSMA_ORG.aakriCare.replace(/\s/g, "")}`} className="ks-footer-phone">
                  {KSMA_ORG.aakriCare}
                </a>
              </div>
            </div>
          </div>

          <div className="ks-support-card">
            <h3>
              {pickLang(lang, {
                en: "Need a support",
                ml: "സഹായം ആവശ്യമുണ്ടോ",
                ta: "உதவி தேவையா",
              })}
            </h3>
            <p>
              {pickLang(lang, {
                en: "Connect with our customer care executive for your queries",
                ml: "നിങ്ങളുടെ സംശയങ്ങൾക്കായി ഞങ്ങളുടെ കസ്റ്റമർ കെയർ എക്സിക്യൂട്ടീവുമായി ബന്ധപ്പെടുക",
                ta: "உங்கள் கேள்விகளுக்கு எங்கள் வாடிக்கையாளர் சேவை அதிகாரியுடன் இணையுங்கள்",
              })}
            </p>
            <div className="ks-support-actions">
              <a
                href={`tel:+91${KSMA_ORG.supportPhone.replace(/\s/g, "")}`}
                className="ks-btn ks-btn-primary ks-btn-sm"
              >
                <Phone size={13} />{" "}
                {pickLang(lang, {
                  en: "Call Now",
                  ml: "വിളിക്കുക",
                  ta: "அழைக்கவும்",
                })}
              </a>
              <a
                href={`https://wa.me/${KSMA_ORG.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="ks-btn ks-btn-outline ks-btn-sm"
              >
                <MessageCircle size={13} />{" "}
                {pickLang(lang, {
                  en: "WhatsApp us",
                  ml: "വാട്സാപ്പ് ചെയ്യുക",
                  ta: "வாட்ஸ்அப்",
                })}
              </a>
            </div>
          </div>
        </div>

        {/* Divider + Sitemap Row */}
        <div className="ks-footer-bottom">
          <div className="ks-footer-brand">
            <div className="ks-footer-seals">
              <KsmaCrest size={42} />
              <AakriKadaMark compact />
            </div>
            <strong>
              {tx(lang, KSMA_ORG.fullName, KSMA_ORG.fullNameMl, KSMA_ORG.fullNameTa)} ({KSMA_ORG.shortName})
            </strong>
            <span className="ks-footer-reg">
              {tx(lang, "Reg. No.", "രജി. നമ്പർ", "பதிவு எண்")} {KSMA_ORG.regNo}
            </span>
            <p className="ks-footer-ml">
              {lang === "ta" ? KSMA_ORG.taglineTa : KSMA_ORG.taglineMl}
            </p>
          </div>

          <div className="ks-footer-links">
            <h4>
              {pickLang(lang, {
                en: "Useful links",
                ml: "ഉപയോഗപ്രദമായ ലിങ്കുകൾ",
                ta: "பயனுள்ள இணைப்புகள்",
              })}
            </h4>
            <ul>
              <li><Link to="/">{pickLang(lang, { en: "Home", ml: "ഹോം", ta: "முகப்பு" })}</Link></li>
              <li><Link to="/who-we-are">{pickLang(lang, { en: "About KSMA", ml: "കെഎസ്എംഎയെക്കുറിച്ച്", ta: "KSMA பற்றி" })}</Link></li>
              <li><Link to="/committee">{pickLang(lang, { en: "Our Committee", ml: "കമ്മിറ്റി", ta: "எங்கள் குழு" })}</Link></li>
              <li><Link to="/activities">{pickLang(lang, { en: "Activities", ml: "പ്രവർത്തനങ്ങൾ", ta: "செயல்பாடுகள்" })}</Link></li>
              <li><Link to="/gallery">{pickLang(lang, { en: "Photo Gallery", ml: "ഫോട്ടോ ഗാലറി", ta: "புகைப்படத் தொகுப்பு" })}</Link></li>
              <li><Link to="/notices">{pickLang(lang, { en: "Notices", ml: "അറിയിപ്പുകൾ", ta: "அறிவிப்புகள்" })}</Link></li>
              <li><Link to="/about-aakrikada">{pickLang(lang, { en: "About Aakrikada", ml: "ആക്രിക്കടയെക്കുറിച്ച്", ta: "அக்ரிகடா பற்றி" })}</Link></li>
              <li><Link to="/contact">{pickLang(lang, { en: "Contact", ml: "ബന്ധപ്പെടുക", ta: "தொடர்பு" })}</Link></li>
            </ul>
          </div>

          <div className="ks-footer-addr">
            <h4>{tx(lang, "KSMA State Committee office", "KSMA സംസ്ഥാന കമ്മിറ്റി ഓഫീസ്", "KSMA மாநில குழு அலுவலகம்")}</h4>
            <p>{tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa)}</p>
            <a href={`mailto:${KSMA_ORG.email}`}>{KSMA_ORG.email}</a>
          </div>
        </div>

        <div className="ks-footer-copy">
          © 2026 {KSMA_ORG.shortName} · {KSMA_ORG.fullName} ({KSMA_ORG.shortName}) · Reg. No. {KSMA_ORG.regNo}
        </div>
      </div>
    </footer>
  );
}

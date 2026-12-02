import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MessageSquareQuote, Phone, Recycle, Users } from "lucide-react";
import {
  ABOUT_AAKRIKADA_CONTENT,
  CLIENT_TESTIMONIALS,
  KSMA_ORG,
} from "../data/ksmaData";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

export default function AboutAakrikada({ lang = "en" }) {
  const paras = ABOUT_AAKRIKADA_CONTENT.paragraphs[lang] || ABOUT_AAKRIKADA_CONTENT.paragraphs.en;

  return (
    <div className="ks-page">
      {/* Split Intro */}
      <section className="ks-section">
        <div className="ks-container ks-about-grid">
          <div className="ks-about-copy">
            <span className="ks-eyebrow green">
              <Recycle size={12} />{" "}
              {pickLang(lang, {
                en: "KSMA Recycling Initiative",
                ml: "KSMA പുനരുപയോഗ സംരംഭം",
                ta: "KSMA மறுசுழற்சி முயற்சி",
              })}
            </span>
            <h1 className="ks-h1">{pickLang(lang, ABOUT_AAKRIKADA_CONTENT.title)}</h1>
            <p className="ks-sub" style={{ fontWeight: 700, color: "#0f2137" }}>
              {pickLang(lang, ABOUT_AAKRIKADA_CONTENT.subtitle)}
            </p>

            {paras.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}

            <div className="ks-mini-stats">
              <div>
                <span>{tx(lang, "CUSTOMER CARE", "കസ്റ്റമർ കെയർ", "வாடிக்கையாளர் சேவை")}</span>
                <strong>{KSMA_ORG.aakriCare}</strong>
              </div>
              <div>
                <span>{tx(lang, "HUB", "കേന്ദ്രം", "மையம்")}</span>
                <strong>{tx(lang, "South Kalamassery", "സൗത്ത് കളമശ്ശേരി", "தெற்கு களமச்சேரி")}</strong>
              </div>
              <div>
                <span>{tx(lang, "PARENT BODY", "മാതൃസംഘടന", "தாய் அமைப்பு")}</span>
                <strong>{tx(lang, "KSMA Kerala", "KSMA കേരളം", "KSMA கேரளா")}</strong>
              </div>
            </div>

            <div className="ks-about-actions">
              <Link to="/who-we-are" className="ks-btn ks-btn-primary ks-btn-sm">
                {pickLang(lang, {
                  en: "About KSMA",
                  ml: "കെഎസ്എംഎയെക്കുറിച്ച്",
                  ta: "KSMA பற்றி",
                })}{" "}
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/contact"
                className="ks-btn ks-btn-outline ks-btn-sm"
              >
                {pickLang(lang, {
                  en: "Contact Us",
                  ml: "ബന്ധപ്പെടുക",
                  ta: "தொடர்பு கொள்ள",
                })}
              </Link>
            </div>
          </div>

          <div className="ks-about-photo">
            <img
              src="/images/about-warehouse.png"
              alt={tx(lang, "Aakri Kada Organized Scrap Collection & Recycling", "ആക്രിക്കട ശാസ്ത്രീയ സ്ക്രാപ്പ് ശേഖരണവും റീസൈക്ലിംഗും", "அக்ரிகடா ஒழுங்கமைக்கப்பட்ட ஸ்கிராப் சேகரிப்பு & மறுசுழற்சி")}
            />
            <div className="ks-about-caption">
              <strong>
                {tx(lang, "Aakri Kada — Recycle for a Better Planet", "ആക്രിക്കട — പുനരുപയോഗത്തിലൂടെ ഭൂമിയെ സംരക്ഷിക്കാം", "அக்ரிகடா — சிறந்த பூமிக்காக மறுசுழற்சி")}
              </strong>
              <span>{tx(lang, "KSMA Initiative", "KSMA സംരംഭം", "KSMA முயற்சி")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our Satisfied Clients */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow">
                <Users size={12} />{" "}
                {pickLang(lang, {
                  en: "Client Voices",
                  ml: "ഉപഭോക്തൃ അനുഭവങ്ങൾ",
                  ta: "வாடிக்கையாளர் கருத்துகள்",
                })}
              </span>
              <h2 className="ks-h2">
                {pickLang(lang, {
                  en: "Meet our satisfied clients",
                  ml: "ഞങ്ങളുടെ സംതൃപ്തരായ ഉപഭോക്താക്കളെ കണ്ടുമുട്ടുക",
                  ta: "எங்கள் திருப்திகரமான வாடிக்கையாளர்களை சந்திக்கவும்",
                })}
              </h2>
            </div>
            <a
              href={`tel:${KSMA_ORG.aakriCare.replace(/\s/g, "")}`}
              className="ks-btn ks-btn-primary ks-btn-sm"
            >
              <Phone size={13} /> {KSMA_ORG.aakriCare}
            </a>
          </div>

          <div className="ks-quotes-2">
            {CLIENT_TESTIMONIALS.map((item) => (
              <blockquote key={item.id} className="ks-quote-card">
                <span className="ks-quote-icon">
                  <MessageSquareQuote size={20} />
                </span>
                <p>“{pickLang(lang, item.quote)}”</p>
                <footer>
                  <CheckCircle2 size={14} color="#158049" />
                  <strong>{pickLang(lang, item.name)}</strong>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

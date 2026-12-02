import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MessageSquareQuote, Phone, Recycle, Users } from "lucide-react";
import {
  ABOUT_AAKRIKADA_CONTENT,
  CLIENT_TESTIMONIALS,
  KSMA_ORG,
} from "../data/ksmaData";
import { pickLang } from "../data/translations";
import "./Pages.css";

export default function AboutAakrikada({ lang = "en", onOpenMembership }) {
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
                <span>CUSTOMER CARE</span>
                <strong>{KSMA_ORG.aakriCare}</strong>
              </div>
              <div>
                <span>HUB</span>
                <strong>South Kalamassery</strong>
              </div>
              <div>
                <span>PARENT BODY</span>
                <strong>KSMA Kerala</strong>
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
              alt="Aakri Kada Organized Scrap Collection & Recycling"
            />
            <div className="ks-about-caption">
              <strong>Aakri Kada — Recycle for a Better Planet</strong>
              <span>KSMA Initiative</span>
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

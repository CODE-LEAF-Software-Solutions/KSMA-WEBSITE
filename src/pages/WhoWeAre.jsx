import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Eye,
  HeartHandshake,
  Leaf,
  Mail,
  Scale,
  ShieldCheck,
  Target,
  UserPlus,
} from "lucide-react";
import { ABOUT_KSMA_CONTENT, CORE_VALUES, KSMA_ORG } from "../data/ksmaData";
import { pickLang } from "../data/translations";
import "./Pages.css";

const VALUE_ICONS = [ShieldCheck, Leaf, Scale, HeartHandshake];

export default function WhoWeAre({ lang = "en", onOpenMembership }) {
  const paras = ABOUT_KSMA_CONTENT.paragraphs[lang] || ABOUT_KSMA_CONTENT.paragraphs.en;

  return (
    <div className="ks-page">
      {/* Split Intro */}
      <section className="ks-section">
        <div className="ks-container ks-about-grid">
          <div className="ks-about-photo tall">
            <img
              src="/images/about-crane.jpg"
              alt="KSMA Organized Scrap Yards"
            />
          </div>

          <div className="ks-about-copy">
            <h1 className="ks-h1">{pickLang(lang, ABOUT_KSMA_CONTENT.title)}</h1>
            <span className="ks-subhead-cap">{KSMA_ORG.fullName}</span>

            <p style={{ fontWeight: 700, color: "#0f2137" }}>{paras[0]}</p>
            {paras.slice(1).map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}

            <div className="ks-mini-stats">
              <div>
                <span>REGISTRATION NO.</span>
                <strong>{KSMA_ORG.regNo}</strong>
              </div>
              <div>
                <span>ESTABLISHED</span>
                <strong>{KSMA_ORG.established}</strong>
              </div>
              <div>
                <span>HEAD OFFICE</span>
                <strong>{KSMA_ORG.headOfficeShort}</strong>
              </div>
            </div>

            <div className="ks-about-actions">
              <Link to="/committee" className="ks-btn ks-btn-primary ks-btn-sm">
                {pickLang(lang, {
                  en: "Our Committee",
                  ml: "ഞങ്ങളുടെ കമ്മിറ്റി",
                  ta: "எங்கள் குழு",
                })}
              </Link>
              <Link to="/about-aakrikada" className="ks-btn ks-btn-outline ks-btn-sm">
                {pickLang(lang, {
                  en: "About Aakrikada",
                  ml: "ആക്രിക്കടയെക്കുറിച്ച്",
                  ta: "அக்ரிகடா பற்றி",
                })}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Guiding Tenets */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-center-head">
            <span className="ks-eyebrow">Guiding Tenets</span>
            <h2 className="ks-h2">Mission, Vision &amp; Foundational Ethics</h2>
            <p className="ks-sub" style={{ marginInline: "auto" }}>
              Driven by a solemn commitment to environmental sustainability, legal
              empowerment, and democratic merchant brotherhood.
            </p>
          </div>

          <div className="ks-vm-grid">
            <article className="ks-vm-card top-blue">
              <span className="ks-vm-icon blue">
                <Eye size={18} />
              </span>
              <h3>Our Vision</h3>
              <p>
                To build a modern, zero-landfill Kerala where recycling professionals are
                recognized as essential civic conservationists, equipped with dignified
                workplace standards, fair commodity benchmark rates, and state-backed
                social protection.
              </p>
              <div className="ks-vm-foot">
                <CheckCircle2 size={14} color="#0d3867" />
                <span>Zero-waste Kerala by 2030 through circular trade integration.</span>
              </div>
            </article>

            <article className="ks-vm-card top-green">
              <span className="ks-vm-icon green">
                <Target size={18} />
              </span>
              <h3>Our Mission</h3>
              <p>
                To organize, formalize, and defend every scrap yard owner and collection
                entrepreneur across Kerala&apos;s 14 districts via prompt legal aid,
                continuous environmental compliance training, health coverage, and clean
                technological infrastructure.
              </p>
              <div className="ks-vm-foot">
                <CheckCircle2 size={14} color="#158049" />
                <span>Comprehensive legal advocacy &amp; worker-first social benefits.</span>
              </div>
            </article>
          </div>

          <div className="ks-values-4">
            {CORE_VALUES.map((v, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
              return (
                <article key={v.id} className="ks-value-card">
                  <div className="ks-value-head">
                    <span className={`ks-value-icon ${v.tone}`}>
                      <Icon size={15} />
                    </span>
                    <h4>{v.title}</h4>
                  </div>
                  <span className={`ks-ml-pill ${v.tone}`}>{v.ml}</span>
                  <p>{v.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark CTA Banner */}
      <section className="ks-section">
        <div className="ks-container">
          <div className="ks-dark-banner">
            <div className="ks-dark-banner-copy">
              <span className="ks-banner-pill">UNITED FOR MERCHANT DIGNITY &amp; PROSPERITY</span>
              <h2>Are You Operating a Scrap Yard or Recycling Unit in Kerala?</h2>
              <p>
                Join 12,500+ licensed fellow merchants. Gain legal protection against
                harassment, access our low-cost welfare insurance scheme, and receive
                official daily rate updates straight to your mobile.
              </p>
              <div className="ks-banner-chips">
                <span>District Verification Support</span>
                <span>Instant Merchant ID Card</span>
                <span>Legal Cell Helpline Access</span>
              </div>
            </div>

            <div className="ks-dark-banner-actions">
              <button
                type="button"
                className="ks-btn ks-btn-white"
                onClick={onOpenMembership}
              >
                <UserPlus size={15} /> Apply for KSMA Membership
              </button>
              <Link to="/contact" className="ks-btn ks-btn-dark-ghost">
                <Mail size={15} /> Contact District Secretary
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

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
import { pickLang, tx } from "../data/translations";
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
              alt={tx(lang, "KSMA Organized Scrap Yards", "KSMA സംഘടിത സ്ക്രാപ്പ് യാർഡുകൾ", "KSMA ஒழுங்கமைக்கப்பட்ட ஸ்கிராப் கிடங்குகள்")}
            />
          </div>

          <div className="ks-about-copy">
            <h1 className="ks-h1">{pickLang(lang, ABOUT_KSMA_CONTENT.title)}</h1>
            <span className="ks-subhead-cap">
              {tx(lang, KSMA_ORG.fullName, KSMA_ORG.fullNameMl, KSMA_ORG.fullNameTa)}
            </span>

            <p style={{ fontWeight: 700, color: "#0f2137" }}>{paras[0]}</p>
            {paras.slice(1).map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}

            <div className="ks-mini-stats">
              <div>
                <span>{tx(lang, "REGISTRATION NO.", "രജിസ്ട്രേഷൻ നമ്പർ", "பதிவு எண்")}</span>
                <strong>{KSMA_ORG.regNo}</strong>
              </div>
              <div>
                <span>{tx(lang, "ESTABLISHED", "സ്ഥാപിതം", "நிறுவப்பட்டது")}</span>
                <strong>{KSMA_ORG.established}</strong>
              </div>
              <div>
                <span>{tx(lang, "HEAD OFFICE", "ആസ്ഥാനം", "தலைமை அலுவலகம்")}</span>
                <strong>
                  {tx(lang, KSMA_ORG.headOfficeShort, KSMA_ORG.headOfficeShortMl, KSMA_ORG.headOfficeShortTa)}
                </strong>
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
            <span className="ks-eyebrow">
              {tx(lang, "Guiding Tenets", "മാർഗ്ഗനിർദ്ദേശ തത്വങ്ങൾ", "வழிகாட்டும் கொள்கைகள்")}
            </span>
            <h2 className="ks-h2">
              {tx(
                lang,
                "Mission, Vision & Foundational Ethics",
                "ലക്ഷ്യം, കാഴ്ചപ്പാട് & അടിസ്ഥാന മൂല്യങ്ങൾ",
                "நோக்கம், பார்வை & அடிப்படை அறநெறி"
              )}
            </h2>
            <p className="ks-sub" style={{ marginInline: "auto" }}>
              {tx(
                lang,
                "Driven by a solemn commitment to environmental sustainability, legal empowerment, and democratic merchant brotherhood.",
                "പരിസ്ഥിതി സുസ്ഥിരത, നിയമ ശാക്തീകരണം, വ്യാപാരി സാഹോദര്യം എന്നിവയിലൂന്നിയ ദൃഢനിശ്ചയം.",
                "சுற்றுச்சூழல் நிலைத்தன்மை, சட்ட வலிமை மற்றும் ஜனநாயக வணிக சகோதரத்துவத்தால் இயக்கப்படுகிறது."
              )}
            </p>
          </div>

          <div className="ks-vm-grid">
            <article className="ks-vm-card top-blue">
              <span className="ks-vm-icon blue">
                <Eye size={18} />
              </span>
              <h3>{tx(lang, "Our Vision", "ഞങ്ങളുടെ കാഴ്ചപ്പാട്", "எங்கள் பார்வை")}</h3>
              <p>
                {tx(
                  lang,
                  "To build a modern, zero-landfill Kerala where recycling professionals are recognized as essential civic conservationists, equipped with dignified workplace standards, fair commodity benchmark rates, and state-backed social protection.",
                  "പുനരുപയോഗ വ്യാപാരികളെ പരിസ്ഥിതി സംരക്ഷകരായി അംഗീകരിക്കുകയും അന്തസ്സുള്ള തൊഴിലിടങ്ങളും ന്യായവിലയും സാമൂഹിക സുരക്ഷയും ഉറപ്പാക്കുകയും ചെയ്യുന്ന ആധുനിക കേരളം കെട്ടിപ്പടുക്കുക.",
                  "மறுசுழற்சி வல்லுநர்களை சுற்றுச்சூழல் பாதுகாவலர்களாக அங்கீகரித்து, கண்ணியமான பணியிடத் தரங்கள், நியாயமான விலைகள் மற்றும் சமூகப் பாதுகாப்புடன் நவீன கேரளாவை உருவாக்குதல்."
                )}
              </p>
              <div className="ks-vm-foot">
                <CheckCircle2 size={14} color="#0d3867" />
                <span>
                  {tx(
                    lang,
                    "Zero-waste Kerala by 2030 through circular trade integration.",
                    "2030-ഓടെ സീറോ-വേസ്റ്റ് കേരളം എന്ന ലക്ഷ്യത്തിലേക്ക്.",
                    "2030க்குள் கழிவில்லா கேரளா சுழற்சி வர்த்தக ஒருங்கிணைப்பு மூலம்."
                  )}
                </span>
              </div>
            </article>

            <article className="ks-vm-card top-green">
              <span className="ks-vm-icon green">
                <Target size={18} />
              </span>
              <h3>{tx(lang, "Our Mission", "ഞങ്ങളുടെ ലക്ഷ്യം", "எங்கள் குறிக்கோள்")}</h3>
              <p>
                {tx(
                  lang,
                  "To organize, formalize, and defend every scrap yard owner and collection entrepreneur across Kerala's 14 districts via prompt legal aid, continuous environmental compliance training, health coverage, and clean technological infrastructure.",
                  "14 ജില്ലകളിലെയും എല്ലാ സ്ക്രാപ്പ് യാർഡ് ഉടമകളെയും ശേഖരണ സംരംഭകരെയും നിയമസഹായം, പരിസ്ഥിതി പരിശീലനം, ആരോഗ്യ ഇൻഷുറൻസ്, ആധുനിക സൗകര്യങ്ങൾ എന്നിവയിലൂടെ സംരക്ഷിക്കുക.",
                  "கேரளாவின் 14 மாவட்டங்களிலும் உள்ள அனைத்து ஸ்கிராப் கிடங்கு உரிமையாளர்களையும் சட்ட உதவி, சுற்றுச்சூழல் பயிற்சி, சுகாதாரக் காப்பீடு மற்றும் நவீன வசதிகள் மூலம் பாதுகாத்தல்."
                )}
              </p>
              <div className="ks-vm-foot">
                <CheckCircle2 size={14} color="#158049" />
                <span>
                  {tx(
                    lang,
                    "Comprehensive legal advocacy & worker-first social benefits.",
                    "സമഗ്ര നിയമ സഹായവും തൊഴിലാളി ക്ഷേമ പദ്ധതികളും.",
                    "முழுமையான சட்ட ஆதரவு & தொழிலாளர் நலன் சார்ந்த சலுகைகள்."
                  )}
                </span>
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
                    <h4>{pickLang(lang, v.title)}</h4>
                  </div>
                  <span className={`ks-ml-pill ${v.tone}`}>{v.ml}</span>
                  <p>{pickLang(lang, v.desc)}</p>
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
              <span className="ks-banner-pill">
                {tx(
                  lang,
                  "UNITED FOR MERCHANT DIGNITY & PROSPERITY",
                  "വ്യാപാരി അന്തസ്സിനും അഭിവൃദ്ധിക്കുമായി ഒരുമിക്കാം",
                  "வணிகர் கண்ணியம் & வளர்ச்சிக்கான ஒற்றுமை"
                )}
              </span>
              <h2>
                {tx(
                  lang,
                  "Are You Operating a Scrap Yard or Recycling Unit in Kerala?",
                  "കേരളത്തിൽ സ്ക്രാപ്പ് യാർഡോ റീസൈക്ലിംഗ് യൂണിറ്റോ നടത്തുകയാണോ?",
                  "கேரளாவில் ஸ்கிராப் கிடங்கு அல்லது மறுசுழற்சி மையம் நடத்துகிறீர்களா?"
                )}
              </h2>
              <p>
                {tx(
                  lang,
                  "Join 12,500+ licensed fellow merchants. Gain legal protection against harassment, access our low-cost welfare insurance scheme, and receive official daily rate updates straight to your mobile.",
                  "12,500-ലധികം അംഗങ്ങളോടൊപ്പം ചേരൂ. നിയമ സംരക്ഷണം, കുറഞ്ഞ ചെലവിലുള്ള ക്ഷേമ ഇൻഷുറൻസ്, ഔദ്യോഗിക വിപണി നിരക്കുകൾ എന്നിവ നേടുക.",
                  "12,500+ உரிமம் பெற்ற வணிகர்களுடன் இணையுங்கள். சட்டப் பாதுகாப்பு, குறைந்த செலவு நலக் காப்பீடு மற்றும் தினசரி விலை விவரங்களைப் பெறுங்கள்."
                )}
              </p>
              <div className="ks-banner-chips">
                <span>{tx(lang, "District Verification Support", "ജില്ലാതല പരിശോധനാ സഹായം", "மாவட்ட சரிபார்ப்பு உதவி")}</span>
                <span>{tx(lang, "Instant Merchant ID Card", "ഉടനടി മെമ്പർ ഐഡി കാർഡ്", "உடனடி வணிகர் அடையாள அட்டை")}</span>
                <span>{tx(lang, "Legal Cell Helpline Access", "നിയമ സഹായ ഹെൽപ്പ്‌ലൈൻ", "சட்ட உதவி எண் அணுகல்")}</span>
              </div>
            </div>

            <div className="ks-dark-banner-actions">
              <button
                type="button"
                className="ks-btn ks-btn-white"
                onClick={onOpenMembership}
              >
                <UserPlus size={15} />{" "}
                {tx(lang, "Apply for KSMA Membership", "KSMA അംഗത്വത്തിനായി അപേക്ഷിക്കുക", "KSMA உறுப்பினர் சேர்க்கைக்கு விண்ணப்பிக்கவும்")}
              </button>
              <Link to="/contact" className="ks-btn ks-btn-dark-ghost">
                <Mail size={15} />{" "}
                {tx(lang, "Contact District Secretary", "ജില്ലാ സെക്രട്ടറിയുമായി ബന്ധപ്പെടുക", "மாவட்டச் செயலாளரைத் தொடர்பு கொள்ள")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

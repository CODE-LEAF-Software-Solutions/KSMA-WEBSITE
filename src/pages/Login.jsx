import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Phone, ShieldCheck, UserCheck } from "lucide-react";
import { usePortal } from "../data/portalStore";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

const QUICK_ACCOUNTS = [
  { mobile: "9446964444", label: { en: "Shabeer (KSMA 001454)", ml: "ഷബീർ (KSMA 001454)", ta: "ஷபீர் (KSMA 001454)" } },
  { mobile: "9000000001", label: { en: "Active Member", ml: "സജീവ അംഗം", ta: "செயலில் உள்ள உறுப்பினர்" } },
  { mobile: "9000000003", label: { en: "Renewal Due", ml: "പുതുക്കാനുള്ളത്", ta: "புதுப்பிக்க வேண்டியது" } },
  { mobile: "9000000004", label: { en: "Pending Meghala", ml: "മേഖലാ അനുമതി കാത്തിരിക്കുന്നു", ta: "மேகலா ஒப்புதல் நிலுவை" } },
  { mobile: "9000000007", label: { en: "Fee Pending", ml: "ഫീസ് അടയ്ക്കാനുണ്ട്", ta: "கட்டணம் நிலுவை" } },
  { mobile: "9000000010", label: { en: "Meghala Admin (Pala)", ml: "മേഖലാ അഡ്മിൻ (പാലാ)", ta: "மேகலா நிர்வாகி (பாலா)" } },
  { mobile: "9000000020", label: { en: "District Admin (Kottayam)", ml: "ജില്ലാ അഡ്മിൻ (കോട്ടയം)", ta: "மாவட்ட நிர்வாகி (கோட்டயம்)" } },
  { mobile: "9000000030", label: { en: "State Committee", ml: "സംസ്ഥാന കമ്മിറ്റി", ta: "மாநில குழு" } },
  { mobile: "9000000040", label: { en: "System Admin", ml: "സിസ്റ്റം അഡ്മിൻ", ta: "கணினி நிர்வாகி" } },
];

export default function Login({ lang = "en" }) {
  const { login } = usePortal();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    const res = login(mobile, password, lang);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate("/portal");
  };

  const quickLogin = (mob) => {
    setMobile(mob);
    setPassword("demo123");
    const res = login(mob, "demo123", lang);
    if (res.ok) navigate("/portal");
  };

  return (
    <div className="ks-page">
      <section className="ks-section">
        <div className="ks-container ks-portal-auth-grid">
          <div className="ks-form-card">
            <span className="ks-eyebrow">
              <Lock size={12} />{" "}
              {tx(
                lang,
                "KSMA Member & Committee Portal",
                "KSMA മെമ്പർ & കമ്മിറ്റി പോർട്ടൽ",
                "KSMA உறுப்பினர் & குழு போர்டல்"
              )}
            </span>
            <h1 className="ks-h2" style={{ marginBottom: 6 }}>
              {pickLang(lang, {
                en: "Member Login",
                ml: "മെമ്പർ ലോഗിൻ",
                ta: "உறுப்பினர் உள்நுழைவு",
              })}
            </h1>
            <p>
              {pickLang(lang, {
                en: "Use the mobile number you registered with.",
                ml: "രജിസ്റ്റർ ചെയ്ത മൊബൈൽ നമ്പർ ഉപയോഗിക്കുക.",
                ta: "நீங்கள் பதிவு செய்த மொபைல் எண்ணைப் பயன்படுத்தவும்.",
              })}
            </p>

            <form onSubmit={handleLogin}>
              <div className="ks-field">
                <label>
                  {pickLang(lang, {
                    en: "Mobile number",
                    ml: "മൊബൈൽ നമ്പർ",
                    ta: "மொபைல் எண்",
                  })}
                </label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  placeholder="9000000001"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                />
              </div>

              <div className="ks-field">
                <label>
                  {pickLang(lang, {
                    en: "Password",
                    ml: "പാസ്‌വേഡ്",
                    ta: "கடவுச்சொல்",
                  })}
                </label>
                <input
                  required
                  type="password"
                  placeholder="demo123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && <p className="ks-form-error">{error}</p>}

              <div className="ks-row-gap" style={{ marginTop: 10 }}>
                <button type="submit" className="ks-btn ks-btn-primary">
                  <UserCheck size={15} />{" "}
                  {pickLang(lang, {
                    en: "Login",
                    ml: "ലോഗിൻ",
                    ta: "உள்நுழைக",
                  })}
                </button>
                <button
                  type="button"
                  className="ks-btn ks-btn-outline"
                  onClick={() => setForgotOpen((v) => !v)}
                >
                  {pickLang(lang, {
                    en: "Forgot password?",
                    ml: "പാസ്‌വേഡ് മറന്നോ?",
                    ta: "கடவுச்சொல் மறந்ததா?",
                  })}
                </button>
              </div>

              {forgotOpen && (
                <div className="ks-directory-note" style={{ marginTop: 14 }}>
                  <Phone size={15} />
                  <span>
                    {tx(
                      lang,
                      "Cannot log in? Contact your Meghala Committee (demo password for all sample accounts is ",
                      "ലോഗിൻ ചെയ്യാനാവുന്നില്ലേ? മേഖലാ കമ്മിറ്റിയുമായി ബന്ധപ്പെടുക (എല്ലാ ഡെമോ അക്കൗണ്ടുകളുടെയും പാസ്‌വേഡ്: ",
                      "உள்நுழைய முடியவில்லையா? உங்கள் மேகலா குழுவைத் தொடர்பு கொள்ளவும் (அனைத்து மாதிரி கணக்குகளின் கடவுச்சொல்: "
                    )}
                    <strong>demo123</strong>).
                  </span>
                </div>
              )}
            </form>

            <p style={{ marginTop: 18, fontSize: 13, color: "#526478" }}>
              {tx(lang, "New merchant? ", "പുതിയ വ്യാപാരിയാണോ? ", "புதிய வணிகரா? ")}
              <Link to="/register" style={{ color: "#0d3867", fontWeight: 700 }}>
                {tx(lang, "Join as a Member →", "അംഗമായി ചേരുക →", "உறுப்பினராகச் சேருங்கள் →")}
              </Link>
            </p>
          </div>

          <div className="ks-form-card">
            <span className="ks-eyebrow green">
              <ShieldCheck size={12} />{" "}
              {tx(lang, "Demo Accounts (Password: demo123)", "ഡെമോ അക്കൗണ്ടുകൾ (പാസ്‌വേഡ്: demo123)", "மாதிரி கணக்குகள் (கடவுச்சொல்: demo123)")}
            </span>
            <h3>{tx(lang, "Quick Portal Sign-In", "വേഗത്തിലുള്ള പോർട്ടൽ ലോഗിൻ", "விரைவான போர்டல் உள்நுழைவு")}</h3>
            <p>
              {tx(
                lang,
                "Click any sample role below to explore the member card, application tracker, or Meghala / District / State approval queues.",
                "അംഗത്വ കാർഡ്, അപേക്ഷാ നിലവാരം, അല്ലെങ്കിൽ മേഖലാ / ജില്ലാ / സംസ്ഥാന അനുമതി ക്യൂകൾ കാണാൻ താഴെ കൊടുത്ത ഏതെങ്കിലും റോൾ തിരഞ്ഞെടുക്കുക.",
                "உறுப்பினர் அட்டை, விண்ணப்ப நிலை அல்லது மேகலா / மாவட்ட / மாநில ஒப்புதல் வரிசைகளைப் பார்க்க கீழே உள்ள ஏதேனும் ஒன்றை கிளிக் செய்யவும்."
              )}
            </p>
            <div className="ks-quick-grid">
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.mobile}
                  type="button"
                  className="ks-quick-btn"
                  onClick={() => quickLogin(acc.mobile)}
                >
                  <strong>{pickLang(lang, acc.label)}</strong>
                  <span>{acc.mobile}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

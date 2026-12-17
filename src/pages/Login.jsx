import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Phone, ShieldCheck, UserCheck } from "lucide-react";
import PasswordInput from "../components/PasswordInput";
import { usePortal } from "../data/portalStore";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

export default function Login({ lang = "en" }) {
  const { login } = usePortal();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(mobile, password, lang);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(res.user?.apiRole && res.user.apiRole !== "member" ? "/admin" : "/portal");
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
                en: "Use your mobile number. If your phone is shared with another member, use your KSMA number instead.",
                ml: "രജിസ്റ്റർ ചെയ്ത മൊബൈൽ നമ്പർ ഉപയോഗിക്കുക.",
                ta: "நீங்கள் பதிவு செய்த மொபைல் எண்ணைப் பயன்படுத்தவும்.",
              })}
            </p>

            <form onSubmit={handleLogin}>
              <div className="ks-field">
                <label>
                  {pickLang(lang, {
                    en: "Mobile number or Login ID",
                    ml: "മൊബൈൽ നമ്പർ / ലോഗിൻ ഐഡി",
                    ta: "மொபைல் எண் / உள்நுழைவு ஐடி",
                  })}
                </label>
                <input
                  required
                  type="text"
                  autoComplete="username"
                  placeholder="Phone, KSMA number, or Committee ID"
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
                <PasswordInput
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  showLabel={tx(lang, "Show password", "പാസ്‌വേഡ് കാണിക്കുക", "கடவுச்சொல்லைக் காட்டு")}
                  hideLabel={tx(lang, "Hide password", "പാസ്‌വേഡ് മറയ്ക്കുക", "கடவுச்சொல்லை மறை")}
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
                      "Cannot log in? Contact your Meghala Committee to verify your account and reset access.",
                      "ലോഗിൻ ചെയ്യാനാവുന്നില്ലേ? അക്കൗണ്ട് പരിശോധിക്കാനും പ്രവേശനം പുനഃക്രമീകരിക്കാനും മേഖലാ കമ്മിറ്റിയെ ബന്ധപ്പെടുക.",
                      "உள்நுழைய முடியவில்லையா? கணக்கை சரிபார்த்து அணுகலை மீட்டமைக்க மேகலா குழுவைத் தொடர்பு கொள்ளவும்."
                    )}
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
              {tx(lang, "Secure KSMA access", "സുരക്ഷിത KSMA പ്രവേശനം", "பாதுகாப்பான KSMA அணுகல்")}
            </span>
            <h3>{tx(lang, "Member and committee accounts", "അംഗങ്ങളുടെയും കമ്മിറ്റികളുടെയും അക്കൗണ്ടുകൾ", "உறுப்பினர் மற்றும் குழு கணக்குகள்")}</h3>
            <p>
              {tx(
                lang,
                "Sign in with the phone number and password assigned to your account. Committee access is limited to its assigned district or Meghala.",
                "നിങ്ങളുടെ അക്കൗണ്ടിനായി നൽകിയ ഫോൺ നമ്പറും പാസ്‌വേഡും ഉപയോഗിച്ച് പ്രവേശിക്കുക. കമ്മിറ്റി പ്രവേശനം നിശ്ചയിച്ച ജില്ലയിലേക്കോ മേഖലയിലേക്കോ മാത്രമാണ്.",
                "உங்கள் கணக்கிற்கு வழங்கப்பட்ட தொலைபேசி எண்ணும் கடவுச்சொல்லும் பயன்படுத்தி உள்நுழையவும். குழு அணுகல் ஒதுக்கப்பட்ட மாவட்டம் அல்லது மேகலாவிற்குள் மட்டுமே இருக்கும்."
              )}
            </p>
            <div className="ks-directory-note">{tx(lang, "New committee accounts are assigned by the KSMA system administrator. Member registration is reviewed by the local committee.", "പുതിയ കമ്മിറ്റി അക്കൗണ്ടുകൾ KSMA സിസ്റ്റം അഡ്മിനിസ്ട്രേറ്റർ നൽകുന്നു. അംഗത്വ അപേക്ഷകൾ മേഖലാ കമ്മിറ്റി പരിശോധിക്കും.", "புதிய குழு கணக்குகள் KSMA நிர்வாகியால் வழங்கப்படும். உறுப்பினர் விண்ணப்பங்களை உள்ளூர் குழு சரிபார்க்கும்.")}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

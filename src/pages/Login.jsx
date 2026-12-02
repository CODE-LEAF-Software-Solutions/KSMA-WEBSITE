import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Phone, ShieldCheck, UserCheck } from "lucide-react";
import { usePortal } from "../data/portalStore";
import { pickLang } from "../data/translations";
import "./Pages.css";

const QUICK_ACCOUNTS = [
  { mobile: "9446964444", label: "Shabeer (KSMA 001454)" },
  { mobile: "9000000001", label: "Active Member" },
  { mobile: "9000000003", label: "Renewal Due" },
  { mobile: "9000000004", label: "Pending Meghala" },
  { mobile: "9000000007", label: "Fee Pending" },
  { mobile: "9000000010", label: "Meghala Admin (Pala)" },
  { mobile: "9000000020", label: "District Admin (Kottayam)" },
  { mobile: "9000000030", label: "State Committee" },
  { mobile: "9000000040", label: "System Admin" },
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
    const res = login(mobile, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate("/portal");
  };

  const quickLogin = (mob) => {
    setMobile(mob);
    setPassword("demo123");
    const res = login(mob, "demo123");
    if (res.ok) navigate("/portal");
  };

  return (
    <div className="ks-page">
      <section className="ks-section">
        <div className="ks-container ks-portal-auth-grid">
          <div className="ks-form-card">
            <span className="ks-eyebrow">
              <Lock size={12} /> KSMA Member &amp; Committee Portal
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
                    Cannot log in? Contact your Meghala Committee (demo password for all sample
                    accounts is <strong>demo123</strong>).
                  </span>
                </div>
              )}
            </form>

            <p style={{ marginTop: 18, fontSize: 13, color: "#526478" }}>
              New merchant?{" "}
              <Link to="/register" style={{ color: "#0d3867", fontWeight: 700 }}>
                Join as a Member →
              </Link>
            </p>
          </div>

          <div className="ks-form-card">
            <span className="ks-eyebrow green">
              <ShieldCheck size={12} /> Demo Accounts (Password: demo123)
            </span>
            <h3>Quick Portal Sign-In</h3>
            <p>
              Click any sample role below to explore the member card, application tracker,
              or Meghala / District / State approval queues.
            </p>
            <div className="ks-quick-grid">
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.mobile}
                  type="button"
                  className="ks-quick-btn"
                  onClick={() => quickLogin(acc.mobile)}
                >
                  <strong>{acc.label}</strong>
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

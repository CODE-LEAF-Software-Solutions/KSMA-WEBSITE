import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Upload, UserPlus } from "lucide-react";
import { BUSINESS_TYPES, PORTAL_AREAS, usePortal } from "../data/portalStore";
import { distName, pickLang, tx } from "../data/translations";
import "./Pages.css";

export default function Register({ lang = "en" }) {
  const { fee, registerMember } = usePortal();
  const districts = Object.keys(PORTAL_AREAS);

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    dob: "",
    password: "",
    addr: "",
    biz: "",
    baddr: "",
    btype: "bt5",
    dist: "Kottayam",
    area: PORTAL_AREAS.Kottayam[0],
    photo: "",
    agree: false,
  });
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");

  const handleDistrictChange = (dist) => {
    setForm((prev) => ({
      ...prev,
      dist,
      area: PORTAL_AREAS[dist]?.[0] || "",
    }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, photo: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError(
        tx(
          lang,
          "Enter a valid 10-digit mobile number.",
          "സാധുവായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.",
          "சரியான 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்."
        )
      );
      return;
    }
    if (form.password.length < 6) {
      setError(
        tx(
          lang,
          "Password must be at least 6 characters.",
          "പാസ്‌വേഡിൽ കുറഞ്ഞത് 6 അക്ഷരങ്ങളെങ്കിലും വേണം.",
          "கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்."
        )
      );
      return;
    }
    if (!form.agree) {
      setError(
        tx(
          lang,
          "Please confirm the declaration to submit your application.",
          "അപേക്ഷ സമർപ്പിക്കാൻ സത്യവാങ്മൂലം സ്ഥിരീകരിക്കുക.",
          "விண்ணப்பத்தைச் சமர்ப்பிக்க உறுதிமொழியைச் சரிபார்க்கவும்."
        )
      );
      return;
    }
    const res = registerMember(form, lang);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSubmittedRef(res.ref);
  };

  return (
    <div className="ks-page">
      <section className="ks-section">
        <div className="ks-container" style={{ maxWidth: 820 }}>
          <span className="ks-eyebrow green">
            <UserPlus size={12} />{" "}
            {tx(
              lang,
              "KSMA Membership System",
              "KSMA അംഗത്വ സംവിധാനം",
              "KSMA உறுப்பினர் அமைப்பு"
            )}
          </span>
          <h1 className="ks-h1">
            {pickLang(lang, {
              en: "Join as a Member",
              ml: "അംഗമായി ചേരുക",
              ta: "உறுப்பினராகச் சேருங்கள்",
            })}
          </h1>
          <p className="ks-sub" style={{ marginBottom: 24 }}>
            {pickLang(lang, {
              en: "Apply → Meghala → District → State approval → Active. Membership fee: ₹1,000 (valid for 2 years).",
              ml: "അപേക്ഷ → മേഖല → ജില്ല → സംസ്ഥാന അനുമതി → സജീവം. രണ്ട് വർഷത്തിലൊരിക്കൽ പുതുക്കണം (₹1,000).",
              ta: "விண்ணப்பம் → மேகலா → மாவட்டம் → மாநில ஒப்புதல் → செயலில். 2 ஆண்டுகள் செல்லுபடி (₹1,000).",
            })}
          </p>

          {submittedRef ? (
            <div className="ks-form-card" style={{ textAlign: "center", padding: 36 }}>
              <CheckCircle2 size={46} color="#158049" style={{ margin: "0 auto 12px" }} />
              <h2 className="ks-h2">
                {tx(
                  lang,
                  "Pending Meghala Approval",
                  "മേഖലാ അനുമതി കാത്തിരിക്കുന്നു",
                  "மேகலா ஒப்புதல் நிலுவையில் உள்ளது"
                )}
              </h2>
              <p style={{ marginTop: 8, fontSize: 15, color: "#0f2137" }}>
                {tx(lang, "Reference Number:", "റഫറൻസ് നമ്പർ:", "குறிப்பு எண்:")}{" "}
                <strong>{submittedRef}</strong>
              </p>
              <p style={{ marginTop: 8, color: "#526478", fontSize: 14 }}>
                {tx(
                  lang,
                  `Log in with your mobile number (${form.mobile}) and password to track your application through Meghala, District, and State approval.`,
                  `മേഖലാ, ജില്ലാ, സംസ്ഥാന അനുമതി നിലവാരം അറിയാൻ നിങ്ങളുടെ മൊബൈൽ നമ്പറും (${form.mobile}) പാസ്‌വേഡും ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക.`,
                  `மேகலா, மாவட்ட மற்றும் மாநில ஒப்புதல் நிலையைப் பார்க்க உங்கள் மொபைல் எண் (${form.mobile}) மற்றும் கடவுச்சொல் மூலம் உள்நுழையவும்.`
                )}
              </p>
              <div className="ks-row-gap" style={{ justifyContent: "center", marginTop: 22 }}>
                <Link to="/login" className="ks-btn ks-btn-primary">
                  {tx(lang, "Go to Member Login", "മെമ്പർ ലോഗിനിലേക്ക് പോകുക", "உறுப்பினர் உள்நுழைவுக்குச் செல்லவும்")}
                </Link>
                <Link to="/" className="ks-btn ks-btn-outline">
                  {tx(lang, "Back to Home", "ഹോമിലേക്ക് മടങ്ങുക", "முகப்புக்குத் திரும்பு")}
                </Link>
              </div>
            </div>
          ) : (
            <form className="ks-form-card" onSubmit={handleSubmit}>
              <h3 style={{ marginBottom: 14 }}>
                {tx(
                  lang,
                  "1. Personal & Contact Information",
                  "1. വ്യക്തിഗത & ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ",
                  "1. தனிப்பட்ட & தொடர்பு விவரங்கள்"
                )}
              </h3>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>{tx(lang, "Full Name *", "മുഴുവൻ പേര് *", "முழுப் பெயர் *")}</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={tx(lang, "Enter full name", "മുഴുവൻ പേര് നൽകുക", "முழுப் பெயரை உள்ளிடவும்")}
                  />
                </div>
                <div className="ks-field">
                  <label>
                    {tx(
                      lang,
                      "Mobile Number (10 digits) *",
                      "മൊബൈൽ നമ്പർ (10 അക്കങ്ങൾ) *",
                      "மொபைல் எண் (10 இலக்கங்கள்) *"
                    )}
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    inputMode="numeric"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="9846012345"
                  />
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "Date of Birth (Optional)", "ജനനത്തീയതി (ഐച്ഛികം)", "பிறந்த தேதி (விருப்பம்)")}</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "Password *", "പാസ്‌വേഡ് *", "கடவுச்சொல் *")}</label>
                  <input
                    required
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={tx(lang, "Minimum 6 characters", "കുറഞ്ഞത് 6 അക്ഷരങ്ങൾ", "குறைந்தது 6 எழுத்துகள்")}
                  />
                </div>
              </div>

              <div className="ks-field">
                <label>{tx(lang, "Home Address *", "വീട്ടുപേര് / മേൽവിലാസം *", "வீட்டு முகவரி *")}</label>
                <input
                  required
                  value={form.addr}
                  onChange={(e) => setForm({ ...form, addr: e.target.value })}
                  placeholder={tx(
                    lang,
                    "House name, street, post office",
                    "വീട്ടുപേര്, തെരുവ്, പോസ്റ്റ് ഓഫീസ്",
                    "வீட்டுப் பெயர், தெரு, அஞ்சல் அலுவலகம்"
                  )}
                />
              </div>

              <div className="ks-field">
                <label>
                  {tx(
                    lang,
                    "Profile Photo (Shown on Digital Card)",
                    "പ്രൊഫൈൽ ഫോട്ടോ (ഡിജിറ്റൽ കാർഡിൽ കാണിക്കും)",
                    "சுயவிவரப் படம் (டிஜிட்டல் அட்டையில் காட்டப்படும்)"
                  )}
                </label>
                <div className="ks-row-gap" style={{ alignItems: "center" }}>
                  {form.photo && (
                    <img
                      src={form.photo}
                      alt={form.name || "Preview"}
                      style={{
                        width: 56,
                        height: 68,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid #dce5f0",
                      }}
                    />
                  )}
                  <label className="ks-btn ks-btn-outline ks-btn-sm" style={{ cursor: "pointer" }}>
                    <Upload size={14} /> {tx(lang, "Upload Photo", "ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക", "புகைப்படம் பதிவேற்றவும்")}
                    <input type="file" accept="image/*" hidden onChange={handlePhoto} />
                  </label>
                </div>
              </div>

              <h3 style={{ margin: "22px 0 14px" }}>
                {tx(
                  lang,
                  "2. Business & Chapter Details",
                  "2. സ്ഥാപന & മേഖലാ വിവരങ്ങൾ",
                  "2. வணிகம் & பிரிவு விவரங்கள்"
                )}
              </h3>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>{tx(lang, "Shop / Business Name *", "സ്ഥാപനത്തിന്റെ / കടയുടെ പേര് *", "கடை / நிறுவனத்தின் பெயர் *")}</label>
                  <input
                    required
                    value={form.biz}
                    onChange={(e) => setForm({ ...form, biz: e.target.value })}
                    placeholder={tx(
                      lang,
                      "e.g. Rahman Scrap Traders",
                      "ഉദാ. റഹ്മാൻ സ്ക്രാപ്പ് ട്രേഡേഴ്സ്",
                      "எ.கா. ரஹ்மான் ஸ்கிராப் டிரேடர்ஸ்"
                    )}
                  />
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "Business Type *", "വ്യാപാര വിഭാഗം *", "வணிக வகை *")}</label>
                  <select
                    value={form.btype}
                    onChange={(e) => setForm({ ...form, btype: e.target.value })}
                  >
                    {BUSINESS_TYPES.map((b) => (
                      <option key={b.key} value={b.key}>
                        {pickLang(lang, b)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "District *", "ജില്ല *", "மாவட்டம் *")}</label>
                  <select
                    value={form.dist}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                  >
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {distName(lang, d)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ks-field">
                  <label>{tx(lang, "Meghala *", "മേഖല *", "மேகலா *")}</label>
                  <select
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                  >
                    {(PORTAL_AREAS[form.dist] || []).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="ks-field">
                <label>{tx(lang, "Business Address *", "സ്ഥാപനത്തിന്റെ മേൽവിലാസം *", "வணிக முகவரி *")}</label>
                <input
                  required
                  value={form.baddr}
                  onChange={(e) => setForm({ ...form, baddr: e.target.value })}
                  placeholder={tx(lang, "Yard / shop address", "യാർഡ് / കടയുടെ വിലാസം", "கடை / கிடங்கு முகவரி")}
                />
              </div>

              <label className="ks-check-row">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                />
                <span>
                  {tx(
                    lang,
                    `I confirm that the details submitted are accurate and apply for KSMA membership (₹${fee} valid for 2 years upon approval).`,
                    `നൽകിയ വിവരങ്ങൾ ശരിയാണെന്ന് ഉറപ്പുനൽകുന്നു; KSMA അംഗത്വത്തിനായി അപേക്ഷിക്കുന്നു (അനുമതിക്ക് ശേഷം ₹${fee} – 2 വർഷത്തെ കാലാവധി).`,
                    `சமர்ப்பித்த விவரங்கள் சரியானவை என உறுதிசெய்து KSMA உறுப்பினர் சேர்க்கைக்கு விண்ணப்பிக்கிறேன் (ஒப்புதலுக்குப் பின் ₹${fee} – 2 ஆண்டுகள் செல்லுபடி).`
                  )}
                </span>
              </label>

              {error && <p className="ks-form-error">{error}</p>}

              <button type="submit" className="ks-btn ks-btn-primary">
                <UserPlus size={15} />{" "}
                {tx(lang, "Submit Membership Application", "അംഗത്വ അപേക്ഷ സമർപ്പിക്കുക", "உறுப்பினர் விண்ணப்பத்தைச் சமர்ப்பிக்கவும்")}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

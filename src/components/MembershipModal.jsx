import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { KERALA_DISTRICTS } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { useScope } from "../data/unitScope";
import { distName, pickLang, tx } from "../data/translations";

const CATEGORIES = [
  {
    value: "Scrap Merchant / Yard Owner",
    en: "Scrap Merchant / Yard Owner",
    ml: "സ്ക്രാപ്പ് വ്യാപാരി / യാർഡ് ഉടമ",
    ta: "ஸ்கிராப் வணிகர் / கிடங்கு உரிமையாளர்",
  },
  {
    value: "Authorized Recycler",
    en: "Authorized Recycler",
    ml: "അംഗീകൃത റീസൈക്ലർ",
    ta: "அங்கீகரிக்கப்பட்ட மறுசுழற்சியாளர்",
  },
  {
    value: "Aakri Kada Collection Partner",
    en: "Aakri Kada Collection Partner",
    ml: "ആക്രിക്കട ശേഖരണ പങ്കാളി",
    ta: "அக்ரிகடா சேகரிப்பு கூட்டாளர்",
  },
  {
    value: "Sorting / Logistics Worker",
    en: "Sorting / Logistics Worker",
    ml: "തരംതിരിക്കൽ / ലോജിസ്റ്റിക്സ് തൊഴിലാളി",
    ta: "பிரித்தல் / போக்குவரத்து தொழிலாளர்",
  },
];

export default function MembershipModal({ lang = "en", open, onClose }) {
  const { scope } = useScope();
  const { submitInquiry } = usePortal();
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState({
    name: "",
    yardName: "",
    phone: "",
    district: scope.district || "Ernakulam",
    licenseType: "Scrap Merchant / Yard Owner",
  });

  useEffect(() => {
    if (scope.district) {
      setForm((prev) => ({ ...prev, district: scope.district }));
    }
  }, [scope.district]);

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    const result = await submitInquiry({
      name: form.name,
      phone: form.phone,
      district: form.district,
      topic: "Membership enquiry",
      message: `Business: ${form.yardName}; category: ${form.licenseType}`,
      meghala: scope.meghala || "",
    });
    if (result.ok) setDone(true);
    else setSubmitError(result.error || "Unable to submit your enquiry. Please try again.");
  };

  const resetAndClose = () => {
    setDone(false);
    onClose();
  };

  return (
    <div className="ks-modal-backdrop" onClick={resetAndClose} role="dialog" aria-modal="true">
      <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ks-modal-head">
          <div>
            <span className="ks-eyebrow green">
              {tx(lang, "KSMA Unit Enrollment", "KSMA യൂണിറ്റ് ചേരൽ", "KSMA பிரிவு சேர்க்கை")}
            </span>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0a2542" }}>
              {pickLang(lang, {
                en: "Apply for KSMA Membership",
                ml: "KSMA അംഗത്വത്തിനായി അപേക്ഷിക്കുക",
                ta: "KSMA உறுப்பினர் சேர்க்கைக்கு விண்ணப்பிக்கவும்",
              })}
            </h3>
          </div>
          <button
            type="button"
            className="ks-modal-close"
            onClick={resetAndClose}
            aria-label={tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
          >
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div style={{ textAlign: "center", padding: "18px 8px" }}>
            <CheckCircle2 size={44} color="#158049" style={{ margin: "0 auto 12px" }} />
            <h4 style={{ fontSize: 17, fontWeight: 800, color: "#0a2542" }}>
              {tx(
                lang,
                `Application Received for ${form.district} Unit`,
                `${distName(lang, form.district)} യൂണിറ്റിലേക്ക് അപേക്ഷ ലഭിച്ചു`,
                `${distName(lang, form.district)} பிரிவுக்கான விண்ணப்பம் பெறப்பட்டது`
              )}
            </h4>
            <p style={{ fontSize: 13.5, color: "#526478", marginTop: 6 }}>
              {tx(
                lang,
                `Thank you, ${form.name}. Your District Secretary will contact you on ${form.phone} for verification and your official KSMA Merchant ID card.`,
                `നന്ദി, ${form.name}. പരിശോധനയ്ക്കും ഔദ്യോഗിക KSMA മെമ്പർ ഐഡി കാർഡിനുമായി ജില്ലാ സെക്രട്ടറി നിങ്ങളെ ${form.phone} എന്ന നമ്പറിൽ ബന്ധപ്പെടും.`,
                `நன்றி, ${form.name}. சரிபார்ப்பு மற்றும் உங்கள் அதிகாரப்பூர்வ KSMA உறுப்பினர் அடையாள அட்டைக்காக மாவட்டச் செயலாளர் ${form.phone} எண்ணில் உங்களைத் தொடர்பு கொள்வார்.`
              )}
            </p>
            <button
              type="button"
              className="ks-btn ks-btn-primary"
              style={{ marginTop: 18 }}
              onClick={resetAndClose}
            >
              {tx(lang, "Done", "പൂർത്തിയായി", "முடிந்தது")}
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            {submitError && <p className="ks-form-error" role="alert">{submitError}</p>}
            <div className="ks-form-grid">
              <div className="ks-field">
                <label>{tx(lang, "Merchant Full Name *", "വ്യാപാരിയുടെ മുഴുവൻ പേര് *", "வணிகர் முழுப் பெயர் *")}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={tx(lang, "Enter full name", "മുഴുവൻ പേര് നൽകുക", "முழுப் பெயரை உள்ளிடவும்")}
                />
              </div>
              <div className="ks-field">
                <label>{tx(lang, "Mobile Number *", "മൊബൈൽ നമ്പർ *", "மொபைல் எண் *")}</label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98460 XXXXX"
                />
              </div>
            </div>
            <div className="ks-field">
              <label>{tx(lang, "Scrap Yard / Firm Name *", "സ്ക്രാപ്പ് യാർഡ് / സ്ഥാപനത്തിന്റെ പേര് *", "ஸ்கிராப் கிடங்கு / நிறுவனப் பெயர் *")}</label>
              <input
                required
                value={form.yardName}
                onChange={(e) => setForm({ ...form, yardName: e.target.value })}
                placeholder={tx(
                  lang,
                  "e.g. Bharath Metal & Scrap Traders",
                  "ഉദാ. ഭാരത് മെറ്റൽ & സ്ക്രാപ്പ് ട്രേഡേഴ്സ്",
                  "எ.கா. பாரத் மெட்டல் & ஸ்கிராப் டிரேடர்ஸ்"
                )}
              />
            </div>
            <div className="ks-form-grid">
              <div className="ks-field">
                <label>{tx(lang, "District Chapter *", "ജില്ലാ യൂണിറ്റ് *", "மாவட்டப் பிரிவு *")}</label>
                <select
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {distName(lang, d)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ks-field">
                <label>{tx(lang, "Category", "വിഭാഗം", "வகை")}</label>
                <select
                  value={form.licenseType}
                  onChange={(e) => setForm({ ...form, licenseType: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {pickLang(lang, c)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%", marginTop: 6 }}>
              {tx(lang, "Submit Membership Application", "അംഗത്വ അപേക്ഷ സമർപ്പിക്കുക", "உறுப்பினர் விண்ணப்பத்தைச் சமர்ப்பிக்கவும்")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

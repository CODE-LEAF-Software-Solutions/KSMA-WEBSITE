import { useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { KERALA_DISTRICTS } from "../data/ksmaData";
import { pickLang } from "../data/translations";

export default function MembershipModal({ lang = "en", open, onClose }) {
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    name: "",
    yardName: "",
    phone: "",
    district: "Ernakulam",
    licenseType: "Scrap Merchant / Yard Owner",
  });

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    setDone(true);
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
            <span className="ks-eyebrow green">KSMA Unit Enrollment</span>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0a2542" }}>
              {pickLang(lang, {
                en: "Apply for KSMA Membership",
                ml: "KSMA അംഗത്വത്തിനായി അപേക്ഷിക്കുക",
                ta: "KSMA உறுப்பினர் சேர்க்கைக்கு விண்ணப்பிக்கவும்",
              })}
            </h3>
          </div>
          <button type="button" className="ks-modal-close" onClick={resetAndClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div style={{ textAlign: "center", padding: "18px 8px" }}>
            <CheckCircle2 size={44} color="#158049" style={{ margin: "0 auto 12px" }} />
            <h4 style={{ fontSize: 17, fontWeight: 800, color: "#0a2542" }}>
              Application Received for {form.district} Unit
            </h4>
            <p style={{ fontSize: 13.5, color: "#526478", marginTop: 6 }}>
              Thank you, {form.name}. Your District Secretary will contact you on {form.phone} for verification and your official KSMA Merchant ID card.
            </p>
            <button
              type="button"
              className="ks-btn ks-btn-primary"
              style={{ marginTop: 18 }}
              onClick={resetAndClose}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="ks-form-grid">
              <div className="ks-field">
                <label>Merchant Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="ks-field">
                <label>Mobile Number *</label>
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
              <label>Scrap Yard / Firm Name *</label>
              <input
                required
                value={form.yardName}
                onChange={(e) => setForm({ ...form, yardName: e.target.value })}
                placeholder="e.g. Bharath Metal & Scrap Traders"
              />
            </div>
            <div className="ks-form-grid">
              <div className="ks-field">
                <label>District Chapter *</label>
                <select
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="ks-field">
                <label>Category</label>
                <select
                  value={form.licenseType}
                  onChange={(e) => setForm({ ...form, licenseType: e.target.value })}
                >
                  <option>Scrap Merchant / Yard Owner</option>
                  <option>Authorized Recycler</option>
                  <option>Aakri Kada Collection Partner</option>
                  <option>Sorting / Logistics Worker</option>
                </select>
              </div>
            </div>
            <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%", marginTop: 6 }}>
              Submit Membership Application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

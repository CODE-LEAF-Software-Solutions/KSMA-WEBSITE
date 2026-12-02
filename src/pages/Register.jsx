import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Upload, UserPlus } from "lucide-react";
import { BUSINESS_TYPES, PORTAL_AREAS, usePortal } from "../data/portalStore";
import { pickLang } from "../data/translations";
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
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!form.agree) {
      setError("Please confirm the declaration to submit your application.");
      return;
    }
    const res = registerMember(form);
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
            <UserPlus size={12} /> KSMA Membership System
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
              ml: "അപേക്ഷ → മേഖല → ജില്ല → സംസ്ഥാന അനുമതി → സജീവം. രണ്ട് വർഷത്തിലൊരിക്കൽ പുതുക്കണം.",
              ta: "விண்ணப்பம் → மேகலா → மாவட்டம் → மாநில ஒப்புதல் → செயலில். 2 ஆண்டுகள் செல்லுபடி.",
            })}
          </p>

          {submittedRef ? (
            <div className="ks-form-card" style={{ textAlign: "center", padding: 36 }}>
              <CheckCircle2 size={46} color="#158049" style={{ margin: "0 auto 12px" }} />
              <h2 className="ks-h2">Pending Meghala Approval</h2>
              <p style={{ marginTop: 8, fontSize: 15, color: "#0f2137" }}>
                Reference Number: <strong>{submittedRef}</strong>
              </p>
              <p style={{ marginTop: 8, color: "#526478", fontSize: 14 }}>
                Log in with your mobile number (<strong>{form.mobile}</strong>) and password to
                track your application through Meghala, District, and State approval.
              </p>
              <div className="ks-row-gap" style={{ justifyContent: "center", marginTop: 22 }}>
                <Link to="/login" className="ks-btn ks-btn-primary">
                  Go to Member Login
                </Link>
                <Link to="/" className="ks-btn ks-btn-outline">
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <form className="ks-form-card" onSubmit={handleSubmit}>
              <h3 style={{ marginBottom: 14 }}>1. Personal &amp; Contact Information</h3>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>
                <div className="ks-field">
                  <label>Mobile Number (10 digits) *</label>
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
                  <label>Date of Birth (Optional)</label>
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </div>
                <div className="ks-field">
                  <label>Password *</label>
                  <input
                    required
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>

              <div className="ks-field">
                <label>Home Address *</label>
                <input
                  required
                  value={form.addr}
                  onChange={(e) => setForm({ ...form, addr: e.target.value })}
                  placeholder="House name, street, post office"
                />
              </div>

              <div className="ks-field">
                <label>Profile Photo (Shown on Digital Card)</label>
                <div className="ks-row-gap" style={{ alignItems: "center" }}>
                  {form.photo && (
                    <img
                      src={form.photo}
                      alt="Preview"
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
                    <Upload size={14} /> Upload Photo
                    <input type="file" accept="image/*" hidden onChange={handlePhoto} />
                  </label>
                </div>
              </div>

              <h3 style={{ margin: "22px 0 14px" }}>2. Business &amp; Chapter Details</h3>
              <div className="ks-form-grid">
                <div className="ks-field">
                  <label>Shop / Business Name *</label>
                  <input
                    required
                    value={form.biz}
                    onChange={(e) => setForm({ ...form, biz: e.target.value })}
                    placeholder="e.g. Rahman Scrap Traders"
                  />
                </div>
                <div className="ks-field">
                  <label>Business Type *</label>
                  <select
                    value={form.btype}
                    onChange={(e) => setForm({ ...form, btype: e.target.value })}
                  >
                    {BUSINESS_TYPES.map((b) => (
                      <option key={b.key} value={b.key}>
                        {b.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ks-field">
                  <label>District *</label>
                  <select
                    value={form.dist}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                  >
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ks-field">
                  <label>Meghala *</label>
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
                <label>Business Address *</label>
                <input
                  required
                  value={form.baddr}
                  onChange={(e) => setForm({ ...form, baddr: e.target.value })}
                  placeholder="Yard / shop address"
                />
              </div>

              <label className="ks-check-row">
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                />
                <span>
                  I confirm that the details submitted are accurate and apply for KSMA
                  membership (₹{fee} valid for 2 years upon approval).
                </span>
              </label>

              {error && <p className="ks-form-error">{error}</p>}

              <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%" }}>
                Submit Membership Application
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

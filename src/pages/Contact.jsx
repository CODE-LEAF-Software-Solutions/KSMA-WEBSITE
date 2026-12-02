import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  Users,
} from "lucide-react";
import { KSMA_ORG } from "../data/ksmaData";
import { pickLang } from "../data/translations";
import "./Pages.css";

export default function Contact({ lang = "en" }) {
  const [mapOffice, setMapOffice] = useState("hq");
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    topic: "",
    message: "",
    confirm: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  const activeMapUrl =
    mapOffice === "hq"
      ? "https://www.openstreetmap.org/export/embed.html?bbox=76.332%2C10.088%2C76.418%2C10.135&layer=mapnik&marker=10.111%2C76.375"
      : "https://www.openstreetmap.org/export/embed.html?bbox=76.298%2C10.032%2C76.365%2C10.072&layer=mapnik&marker=10.052%2C76.329";

  return (
    <div className="ks-page">
      {/* Top Header + Right Badges */}
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-contact-head">
            <div>
              <span className="ks-eyebrow">Official Communications &amp; Member Desk</span>
              <h1 className="ks-h1">
                {pickLang(lang, {
                  en: "Contact Us",
                  ml: "ഞങ്ങളുമായി ബന്ധപ്പെടുക",
                  ta: "எங்களைத் தொடர்பு கொள்ள",
                })}
              </h1>
              <p className="ks-sub">
                {pickLang(lang, {
                  en: "We are happy to help with your questions. Reach out directly to the KSMA State Secretariat or our district coordinators across Kerala.",
                  ml: "നിങ്ങളുടെ ചോദ്യങ്ങൾക്ക് മറുപടി നൽകാൻ ഞങ്ങൾ സദാ സന്നദ്ധരാണ്. KSMA സംസ്ഥാന സെക്രട്ടേറിയറ്റുമായോ ജില്ലാ കോഓർഡിനേറ്റർമാരുമായോ ബന്ധപ്പെടുക.",
                  ta: "உங்கள் கேள்விகளுக்கு உதவ நாங்கள் மகிழ்ச்சியடைகிறோம். KSMA மாநில செயலகம் அல்லது கேரளா முழுவதும் உள்ள எங்கள் மாவட்ட ஒருங்கிணைப்பாளர்களைத் தொடர்பு கொள்ளவும்.",
                })}
              </p>
            </div>

            <div className="ks-contact-badges">
              <div className="ks-cbadge">
                <Clock size={16} color="#158049" />
                <div>
                  <small>OFFICE HOURS</small>
                  <strong>{KSMA_ORG.officeHours}</strong>
                </div>
              </div>
              <div className="ks-cbadge">
                <Phone size={16} color="#0d3867" />
                <div>
                  <small>STATE HELPLINE</small>
                  <strong>{KSMA_ORG.grievancePhone}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* 2-Col Office Cards + Form */}
          <div className="ks-contact-grid">
            <div className="ks-office-stack">
              <div className="ks-office-card">
                <div className="ks-office-top">
                  <span className="ks-office-icon">
                    <Building2 size={18} />
                  </span>
                  <span className="ks-tag ks-tag-blue">Apex Secretariat</span>
                </div>
                <h3>KSMA State Committee Office</h3>
                <p>
                  <MapPin size={13} /> {KSMA_ORG.officeAddress}
                </p>
                <p>
                  <Phone size={13} /> {KSMA_ORG.grievancePhone} (State Landline)
                </p>
                <p>
                  <Mail size={13} /> {KSMA_ORG.email}
                </p>
              </div>

              <div className="ks-office-card">
                <div className="ks-office-top">
                  <span className="ks-office-icon green">
                    <Users size={18} />
                  </span>
                  <span className="ks-tag ks-tag-green">Collection Desk</span>
                </div>
                <h3>Aakri Kada Customer Care</h3>
                <p>
                  <MapPin size={13} /> {KSMA_ORG.aakriAddress}
                </p>
                <p>
                  <Phone size={13} /> {KSMA_ORG.aakriCareFull}{" "}
                  <span className="ks-tag ks-tag-green">Active Assistance</span>
                </p>
                <p>
                  <Mail size={13} /> {KSMA_ORG.aakriEmail}
                </p>
              </div>

              <div className="ks-wa-card">
                <div className="ks-wa-copy">
                  <MessageCircle size={20} />
                  <div>
                    <strong>WhatsApp us</strong>
                    <span>Fast response for scrap yard pickup, compliance &amp; alerts</span>
                  </div>
                </div>
                <a
                  href={`https://wa.me/${KSMA_ORG.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="ks-btn ks-btn-green ks-btn-sm"
                >
                  Start WhatsApp Chat <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <div className="ks-form-card">
              <span className="ks-eyebrow">Direct Dispatch</span>
              <h3>Send a Message to State Secretariat</h3>
              <p>Inquiries are acknowledged within 24 working hours under official KSMA protocol.</p>

              {sent ? (
                <div className="ks-form-success">
                  <CheckCircle2 size={38} color="#158049" />
                  <h4>Message Sent to Secretariat</h4>
                  <p>
                    Thank you, {form.name}. Our team will get back to you on {form.mobile}.
                  </p>
                  <button
                    type="button"
                    className="ks-btn ks-btn-outline ks-btn-sm"
                    onClick={() => setSent(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="ks-field">
                    <label>Your Name *</label>
                    <input
                      required
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 Enter 10-digit mobile number"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    />
                  </div>
                  <div className="ks-field">
                    <label>Subject / Topic *</label>
                    <select
                      required
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option value="">Select topic of inquiry...</option>
                      <option>Membership Application &amp; Verification</option>
                      <option>District Committee Support</option>
                      <option>Aakri Kada Collection Partnership</option>
                      <option>KSPCB / Licensing Inquiry</option>
                      <option>Grievance Redressal</option>
                    </select>
                  </div>
                  <div className="ks-field">
                    <label>Message *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Write your message or inquiry here..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                  <label className="ks-check-row">
                    <input
                      type="checkbox"
                      required
                      checked={form.confirm}
                      onChange={(e) => setForm({ ...form, confirm: e.target.checked })}
                    />
                    <span>
                      I confirm this inquiry is genuine regarding scrap merchant welfare or
                      public service coordination with KSMA Kerala.
                    </span>
                  </label>
                  <button type="submit" className="ks-btn ks-btn-primary" style={{ width: "100%" }}>
                    <Send size={14} /> Send message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="ks-section ks-section-soft">
        <div className="ks-container">
          <div className="ks-sec-head">
            <div>
              <span className="ks-eyebrow">Geographic Reach</span>
              <h2 className="ks-h2">Find Our Offices on Map</h2>
              <p className="ks-sub">
                Central administrative and recycling coordination hubs in Ernakulam District.
              </p>
            </div>
            <div className="ks-pills" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`ks-pill${mapOffice === "hq" ? " active" : ""}`}
                onClick={() => setMapOffice("hq")}
              >
                KSMA State HQ (Aluva)
              </button>
              <button
                type="button"
                className={`ks-pill${mapOffice === "aakri" ? " active" : ""}`}
                onClick={() => setMapOffice("aakri")}
              >
                Aakri Kada Hub (Kalamassery)
              </button>
            </div>
          </div>

          <div className="ks-map-wrap">
            <iframe
              title="KSMA Office Location Map"
              src={activeMapUrl}
              loading="lazy"
            />
            <div className="ks-map-float">
              <div className="ks-map-float-title">
                <Building2 size={16} color="#0d3867" />
                <div>
                  <strong>
                    {mapOffice === "hq"
                      ? "KSMA State Committee Office"
                      : "Aakri Kada Coordination Hub"}
                  </strong>
                  <span>
                    {mapOffice === "hq"
                      ? "Door No. VP1/35F, Marampally, Aluva, Ernakulam"
                      : "T.V.S Junction, Old Road (N.H), South Kalamassery"}
                  </span>
                </div>
              </div>
              <div className="ks-map-links">
                <a
                  href="https://maps.google.com/?q=Marampally+Aluva+Ernakulam+Kerala"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps <ExternalLink size={11} />
                </a>
                <a
                  href="https://maps.google.com/?daddr=Aluva+Ernakulam+Kerala"
                  target="_blank"
                  rel="noreferrer"
                >
                  Driving Directions <ExternalLink size={11} />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom 3 Desks */}
          <div className="ks-cards-3" style={{ marginTop: 28 }}>
            <article className="ks-desk-card">
              <ShieldAlert size={18} color="#0d3867" />
              <h3>State Grievance Cell</h3>
              <p>
                Arbitration and resolution desk for inter-merchant disputes, police
                coordination, and statutory roadside intercepts.
              </p>
              <div className="ks-desk-links">
                <span><Phone size={12} /> {KSMA_ORG.grievancePhone}</span>
                <span><Mail size={12} /> {KSMA_ORG.grievanceEmail}</span>
              </div>
            </article>

            <article className="ks-desk-card">
              <Users size={18} color="#158049" />
              <h3>Membership &amp; Welfare Desk</h3>
              <p>
                New member registration, annual renewals, ID card issuance, and medical /
                accidental insurance coverage filings.
              </p>
              <div className="ks-desk-links">
                <span><Phone size={12} /> {KSMA_ORG.aakriCareFull}</span>
                <span><Mail size={12} /> {KSMA_ORG.membershipEmail}</span>
              </div>
            </article>

            <article className="ks-desk-card">
              <MapPin size={18} color="#165999" />
              <h3>Statutory &amp; Govt. Liaison</h3>
              <p>
                Directives for Pollution Control Board instructions, Local Self
                Government (LSG) scrap management accords, and press inquiries.
              </p>
              <div className="ks-desk-links">
                <span><Building2 size={12} /> Public Relations Cell</span>
                <span><Mail size={12} /> {KSMA_ORG.email}</span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}

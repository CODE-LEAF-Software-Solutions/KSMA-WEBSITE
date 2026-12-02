import { useState } from "react";
import { Bell, Calendar, FileText, X } from "lucide-react";
import { KSMA_ORG, NOTICES_LIST } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { NOTICE_CAT_LABELS, noticeTagLabel, pickLang, tx } from "../data/translations";
import "./Pages.css";

const NOTICE_CATS = ["All Notices", "Meetings", "Campaigns", "General"];

export default function Notices({ lang = "en" }) {
  const { customNotices } = usePortal();
  const [cat, setCat] = useState("All Notices");
  const [selected, setSelected] = useState(null);

  const allNotices = [...customNotices, ...NOTICES_LIST];

  const visible =
    cat === "All Notices"
      ? allNotices
      : allNotices.filter((n) => n.category === cat);

  return (
    <div className="ks-page">
      <section className="ks-section">
        <div className="ks-container">
          <h1 className="ks-h1">
            {pickLang(lang, {
              en: "Notices",
              ml: "അറിയിപ്പുകൾ",
              ta: "அறிவிப்புகள்",
            })}
          </h1>
          <p className="ks-sub">
            {pickLang(lang, {
              en: "Announcements and circulars for members and the public.",
              ml: "അംഗങ്ങൾക്കും പൊതുജനങ്ങൾക്കുമുള്ള അറിയിപ്പുകളും സർക്കുലറുകളും.",
              ta: "உறுப்பினர்கள் மற்றும் பொதுமக்களுக்கான அறிவிப்புகள் மற்றும் சுற்றறிக்கைகள்.",
            })}
          </p>

          <div className="ks-pills" style={{ marginTop: 22 }}>
            {NOTICE_CATS.map((tab) => {
              const count =
                tab === "All Notices"
                  ? allNotices.length
                  : allNotices.filter((n) => n.category === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  className={`ks-pill${cat === tab ? " active" : ""}`}
                  onClick={() => setCat(tab)}
                >
                  {pickLang(lang, NOTICE_CAT_LABELS[tab] || { en: tab })}
                  {tab === "All Notices" && <span className="ks-pill-count">{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="ks-cards-3">
            {visible.map((n) => (
              <article
                key={n.id}
                className={`ks-notice-card accent-${n.accent}`}
                style={{ cursor: "pointer" }}
                onClick={() => setSelected(n)}
              >
                <div className="ks-notice-tags">
                  {n.tags.map((t) => (
                    <span
                      key={t}
                      className={`ks-tag ${
                        t === n.category ? "ks-tag-blue" : "ks-tag-slate"
                      }`}
                    >
                      {noticeTagLabel(lang, t)}
                    </span>
                  ))}
                </div>
                <h3>
                  {lang === "ml" && n.titleMl
                    ? n.titleMl
                    : lang === "ta" && n.titleTa
                    ? n.titleTa
                    : n.title}
                </h3>
                <p>
                  {lang === "ml" && n.summaryMl
                    ? n.summaryMl
                    : lang === "ta" && n.summaryTa
                    ? n.summaryTa
                    : n.summary}
                </p>
                <div className="ks-notice-foot">
                  <span>
                    <Calendar size={12} /> {n.metaLeft}
                  </span>
                  <button
                    type="button"
                    className="ks-notice-action"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelected(n);
                    }}
                  >
                    <FileText size={12} /> {tx(lang, "View", "കാണുക", "பார்க்க")}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="ks-alert-bar" style={{ marginTop: 32 }}>
            <div className="ks-alert-bar-left">
              <span className="ks-alert-icon">
                <Bell size={17} />
              </span>
              <div>
                <strong>
                  {tx(
                    lang,
                    "Need official circular clarification or statutory gazette copies?",
                    "ഔദ്യോഗിക സർക്കുലറുകളോ രേഖകളോ സംബന്ധിച്ച വ്യക്തത വേണോ?",
                    "அதிகாரப்பூர்வ சுற்றறிக்கை விளக்கம் அல்லது நகல்கள் தேவையா?"
                  )}
                </strong>
                <span>
                  {tx(lang, "Contact State Grievance Cell:", "സംസ്ഥാന പരാതി പരിഹാര സെൽ:", "மாநில குறைதீர்ப்புப் பிரிவு:")}{" "}
                  <strong>{KSMA_ORG.grievancePhone}</strong> /{" "}
                  <a href={`mailto:${KSMA_ORG.noticeEmail}`} style={{ color: "#11477d" }}>
                    {KSMA_ORG.noticeEmail}
                  </a>
                </span>
              </div>
            </div>
            <a
              href={`https://wa.me/${KSMA_ORG.whatsapp}?text=${encodeURIComponent(
                "Hi KSMA Notice Desk, please add my number to official circular alerts."
              )}`}
              target="_blank"
              rel="noreferrer"
              className="ks-btn ks-btn-primary ks-btn-sm"
            >
              {tx(lang, "Subscribe to WhatsApp Alerts", "വാട്സാപ്പ് അറിയിപ്പുകൾ നേടുക", "வாட்ஸ்அப் அறிவிப்புகளில் சேரவும்")}
            </a>
          </div>
        </div>
      </section>

      {selected && (
        <div
          className="ks-modal-backdrop"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <div>
                <span className="ks-eyebrow">
                  {pickLang(lang, NOTICE_CAT_LABELS[selected.category] || { en: selected.category })}
                </span>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0a2542" }}>
                  {lang === "ml" && selected.titleMl
                    ? selected.titleMl
                    : lang === "ta" && selected.titleTa
                    ? selected.titleTa
                    : selected.title}
                </h3>
                <p style={{ fontSize: 12, color: "#6b7d92", marginTop: 2 }}>
                  {tx(lang, "Issued:", "പുറപ്പെടുവിച്ചത്:", "வெளியிடப்பட்டது:")} {selected.metaLeft}
                </p>
              </div>
              <button
                type="button"
                className="ks-modal-close"
                onClick={() => setSelected(null)}
                aria-label={tx(lang, "Close notice", "അടയ്ക്കുക", "மூடு")}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 14, color: "#334155", lineHeight: 1.7 }}>
              {lang === "ml" && selected.fullTextMl
                ? selected.fullTextMl
                : lang === "ta" && selected.fullTextTa
                ? selected.fullTextTa
                : selected.fullText}
            </p>
            <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setSelected(null)}
              >
                {tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

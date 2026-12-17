import { useEffect, useState } from "react";
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  PlayCircle,
  X,
} from "lucide-react";
import { PHOTO_GALLERY } from "../data/ksmaData";
import { usePortal } from "../data/portalStore";
import { buildUnitShowcase, getUnitDisplayName, useScope } from "../data/unitScope";
import { pickLang, tx } from "../data/translations";
import "./Pages.css";

const CARD_ICONS = {
  calendar: Calendar,
  play: PlayCircle,
  image: ImageIcon,
};

const GALLERY_FILTERS = [
  { key: "all", en: "All Highlights", ml: "എല്ലാ ദൃശ്യങ്ങളും", ta: "அனைத்துக் காட்சிகள்" },
  { key: "calendar", en: "Conventions & Meets", ml: "സമ്മേളനങ്ങളും യോഗങ്ങളും", ta: "மாநாடுகள் & கூட்டங்கள்" },
  { key: "play", en: "Leadership & Awareness", ml: "നേതൃത്വവും ബോധവൽക്കരണവും", ta: "தலைமை & விழிப்புணர்வு" },
  { key: "image", en: "Unit Activities", ml: "യൂണിറ്റ് പ്രവർത്തനങ്ങൾ", ta: "பிரிவு செயல்பாடுகள்" },
];

export default function Gallery({ lang = "en" }) {
  const { users } = usePortal();
  const { scope } = useScope();
  const unit = buildUnitShowcase(scope, lang, users);

  const [filter, setFilter] = useState("all");
  const [activeIndex, setActiveIndex] = useState(null);

  const items =
    filter === "all"
      ? PHOTO_GALLERY
      : PHOTO_GALLERY.filter((item) => item.icon === filter);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % items.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, items.length]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-gallery-head">
            <span className="ks-eyebrow">
              <Camera size={12} /> {unit.unitBadge}
            </span>
            <h1 className="ks-h1">
              {pickLang(lang, {
                en: "Photo Gallery",
                ml: "ഫോട്ടോ ഗാലറി",
                ta: "புகைப்படத் தொகுப்பு",
              })}
            </h1>
            <p className="ks-sub">
              {tx(
                lang,
                `Glimpses of activities, conventions, and welfare programmes showcased for ${getUnitDisplayName(scope, lang)}.`,
                `${getUnitDisplayName(scope, lang)} തലത്തിലും സംസ്ഥാനത്തുടനീളവുമുള്ള പ്രവർത്തനങ്ങളുടെയും സമ്മേളനങ്ങളുടെയും ദൃശ്യങ്ങൾ.`,
                `${getUnitDisplayName(scope, lang)} மற்றும் கேரளா முழுவதும் உள்ள செயல்பாடுகள் மற்றும் மாநாடுகளின் காட்சிகள்.`
              )}
            </p>
          </div>

          <a
            className="ks-btn ks-btn-outline ks-btn-sm"
            href="https://siyadmax01.wfolio.pro/disk/2027-05-14-ksma-gv8tfx"
            target="_blank"
            rel="noreferrer"
            style={{ marginTop: 14, marginBottom: 18 }}
          >
            <ExternalLink size={14} /> {tx(lang, "Browse the full KSMA photo archive", "KSMA-യുടെ മുഴുവൻ ഫോട്ടോ ശേഖരം കാണുക", "முழு KSMA புகைப்படக் காப்பகத்தைப் பார்க்கவும்")}
          </a>

          <div className="ks-pills">
            {GALLERY_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`ks-pill${filter === f.key ? " active" : ""}`}
                onClick={() => {
                  setFilter(f.key);
                  setActiveIndex(null);
                }}
              >
                {pickLang(lang, f)}
              </button>
            ))}
          </div>

          {scope.level !== "state" && filter === "all" && (
            <div className="ks-cards-3" style={{ marginBottom: 22 }}>
              {unit.events.map((ev) => (
                <article key={ev.id} className="ks-event-card">
                  <div className="ks-event-media">
                    <img src={ev.image} alt={pickLang(lang, ev.title)} />
                    <span className="ks-media-pill left">{pickLang(lang, ev.badge)}</span>
                  </div>
                  <div className="ks-event-body">
                    <h3>{pickLang(lang, ev.title)}</h3>
                    <p className="ks-event-desc">{pickLang(lang, ev.desc)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="ks-photo-grid">
            {items.map((item, idx) => {
              const Icon = CARD_ICONS[item.icon] || ImageIcon;
              const titleText = pickLang(lang, item.title);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ks-photo-card span-${item.span}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={titleText}
                >
                  <img src={item.image} alt={titleText} />
                  <div className="ks-photo-overlay">
                    <span className="ks-photo-title">
                      <Icon size={15} />
                      {titleText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {activeItem && (
        <div
          className="ks-modal-backdrop"
          onClick={() => setActiveIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={pickLang(lang, activeItem.title)}
        >
          <div className="ks-lightbox" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ks-lightbox-close"
              onClick={() => setActiveIndex(null)}
              aria-label={tx(lang, "Close preview", "അടയ്ക്കുക", "மூடு")}
            >
              <X size={18} />
            </button>

            <div className="ks-lightbox-media">
              <img src={activeItem.image} alt={pickLang(lang, activeItem.title)} />
            </div>

            <div className="ks-lightbox-foot">
              <div>
                <strong>{pickLang(lang, activeItem.title)}</strong>
                <span>{pickLang(lang, activeItem.subtitle)}</span>
              </div>
              <div className="ks-lightbox-nav">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((i) => (i - 1 + items.length) % items.length)
                  }
                  aria-label={tx(lang, "Previous photo", "മുമ്പത്തെ ഫോട്ടോ", "முந்தைய படம்")}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % items.length)}
                  aria-label={tx(lang, "Next photo", "അടുത്ത ഫോട്ടോ", "அடுத்த படம்")}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

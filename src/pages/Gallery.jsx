import { useEffect, useState } from "react";
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  PlayCircle,
  X,
} from "lucide-react";
import { PHOTO_GALLERY } from "../data/ksmaData";
import { pickLang } from "../data/translations";
import "./Pages.css";

const CARD_ICONS = {
  calendar: Calendar,
  play: PlayCircle,
  image: ImageIcon,
};

export default function Gallery({ lang = "en" }) {
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % PHOTO_GALLERY.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + PHOTO_GALLERY.length) % PHOTO_GALLERY.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? PHOTO_GALLERY[activeIndex] : null;

  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <div className="ks-gallery-head">
            <span className="ks-eyebrow">
              <Camera size={12} />{" "}
              {pickLang(lang, {
                en: "Official Visual Archive",
                ml: "ഔദ്യോഗിക ദൃശ്യ ശേഖരം",
                ta: "அதிகாரப்பூர்வ புகைப்பட ஆவணம்",
              })}
            </span>
            <h1 className="ks-h1">
              {pickLang(lang, {
                en: "Photo Gallery",
                ml: "ഫോട്ടോ ഗാലറി",
                ta: "புகைப்படத் தொகுப்பு",
              })}
            </h1>
            <p className="ks-sub">
              {pickLang(lang, {
                en: "Glimpses of activities, state conventions, and welfare programmes across Kerala.",
                ml: "കേരളത്തിലുടനീളമുള്ള പ്രവർത്തനങ്ങൾ, സംസ്ഥാന സമ്മേളനങ്ങൾ, ക്ഷേമ പദ്ധതികൾ എന്നിവയുടെ ദൃശ്യങ്ങൾ.",
                ta: "கேரளா முழுவதும் நடைபெறும் செயல்பாடுகள், மாநில மாநாடுகள் மற்றும் நலத்திட்டங்களின் காட்சிகள்.",
              })}
            </p>
          </div>

          <div className="ks-photo-grid">
            {PHOTO_GALLERY.map((item, idx) => {
              const Icon = CARD_ICONS[item.icon] || ImageIcon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ks-photo-card span-${item.span}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View ${item.title}`}
                >
                  <img src={item.image} alt={item.title} />
                  <div className="ks-photo-overlay">
                    <span className="ks-photo-title">
                      <Icon size={15} />
                      {item.title}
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
          aria-label={activeItem.title}
        >
          <div className="ks-lightbox" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ks-lightbox-close"
              onClick={() => setActiveIndex(null)}
              aria-label="Close preview"
            >
              <X size={18} />
            </button>

            <div className="ks-lightbox-media">
              <img src={activeItem.image} alt={activeItem.title} />
            </div>

            <div className="ks-lightbox-foot">
              <div>
                <strong>{activeItem.title}</strong>
                <span>{activeItem.subtitle}</span>
              </div>
              <div className="ks-lightbox-nav">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (i) => (i - 1 + PHOTO_GALLERY.length) % PHOTO_GALLERY.length
                    )
                  }
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % PHOTO_GALLERY.length)}
                  aria-label="Next photo"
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

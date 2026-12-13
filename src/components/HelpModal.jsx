import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Globe,
  HelpCircle,
  Layers,
  MapPin,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { useScope } from "../data/unitScope";
import { tx } from "../data/translations";

export default function HelpModal({ lang = "en", open, onClose }) {
  const { scope, setLevel } = useScope();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const steps = [
    {
      icon: Layers,
      tone: "blue",
      title: tx(
        lang,
        "1. Switch State / District / Meghala Mode",
        "1. സംസ്ഥാനം / ജില്ല / മേഖല മോഡ് മാറ്റുക",
        "1. மாநிலம் / மாவட்டம் / மேகலா நிலையை மாற்றவும்"
      ),
      desc: tx(
        lang,
        "Use the Level Bar under the menu to switch the entire website between Kerala State, any of the 14 Districts, or any Meghala Unit to view that level's own activities, leaders, notices, and contacts.",
        "മെനുവിന് താഴെയുള്ള ലെവൽ ബാർ ഉപയോഗിച്ച് വെബ്‌സൈറ്റ് സംസ്ഥാനം, 14 ജില്ലകൾ, അല്ലെങ്കിൽ നിങ്ങളുടെ മേഖലാ യൂണിറ്റ് തലത്തിലേക്ക് മാറ്റാം. ഓരോ തലത്തിലെയും പ്രവർത്തനങ്ങളും കമ്മിറ്റിയും അറിയിപ്പുകളും പ്രത്യേകം കാണാം.",
        "மெனுவின் கீழ் உள்ள நிலை பட்டையைப் பயன்படுத்தி கேரள மாநிலம், 14 மாவட்டங்கள் அல்லது மேகலா பிரிவுக்கு இணையதளத்தை மாற்றலாம். அந்தந்த நிலையின் செயல்பாடுகள் மற்றும் அறிவிப்புகளை உடனே காணலாம்."
      ),
    },
    {
      icon: Globe,
      tone: "green",
      title: tx(
        lang,
        "2. Read Everything in 3 Languages",
        "2. മൂന്ന് ഭാഷകളിലും ലഭ്യം",
        "2. மூன்று மொழிகளிலும் படிக்கவும்"
      ),
      desc: tx(
        lang,
        "Tap ENG | മലയാളം | தமிழ் at the top right anytime to switch the whole website, forms, circulars, and member portal into your preferred language.",
        "മുകളിൽ വലതുവശത്തുള്ള ENG | മലയാളം | தமிழ் ബട്ടൺ ഉപയോഗിച്ച് വെബ്‌സൈറ്റും ഫോമുകളും അറിയിപ്പുകളും പോർട്ടലും നിങ്ങളുടെ ഇഷ്ട ഭാഷയിലേക്ക് മാറ്റാം.",
        "மேல் வலதுபுறத்தில் உள்ள ENG | മലയാളം | தமிழ் பொத்தானை அழுத்தி முழு இணையதளம், படிவங்கள் மற்றும் போர்ட்டலை உங்கள் மொழியில் மாற்றலாம்."
      ),
    },
    {
      icon: UserPlus,
      tone: "navy",
      title: tx(
        lang,
        "3. Member Registration & Digital Card",
        "3. അംഗത്വ അപേക്ഷയും ഡിജിറ്റൽ കാർഡും",
        "3. உறுப்பினர் பதிவு & டிஜிட்டல் அட்டை"
      ),
      desc: tx(
        lang,
        "Click Join as a Member to register your yard. Approvals move cleanly from Meghala -> District -> State. Once approved, pay online to download your digital KSMA membership certificate.",
        "അംഗമാകൂ ബട്ടണിലൂടെ അപേക്ഷിക്കാം. മേഖല -> ജില്ല -> സംസ്ഥാന അനുമതിക്ക് ശേഷം ഓൺലൈനായി ഫീസ് അടച്ച് ഡിജിറ്റൽ അംഗത്വ സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യാം.",
        "உறுப்பினராகுங்கள் மூலம் பதிவு செய்யலாம். மேகலா -> மாவட்டம் -> மாநில ஒப்புதலுக்குப் பிறகு ஆன்லைனில் கட்டணம் செலுத்தி டிஜிட்டல் சான்றிதழைப் பதிவிறக்கலாம்."
      ),
    },
    {
      icon: Building2,
      tone: "amber",
      title: tx(
        lang,
        "4. Purpose of KSMA & Aakri Kada",
        "4. KSMA & ആക്രിക്കട ലക്ഷ്യം",
        "4. KSMA & அக்ரிகடா நோக்கம்"
      ),
      desc: tx(
        lang,
        "Kerala Scrap Merchants Association (KSMA) protects scrap merchants' dignity, fair trade, legal compliance, and welfare across Kerala, partnered with the Aakri Kada clean-recycling initiative.",
        "കേരളത്തിലെ സ്ക്രാപ്പ് വ്യാപാരികളുടെ അവകാശങ്ങൾ, ന്യായമായ വ്യാപാരം, നിയമ സഹായം, ക്ഷേമ പദ്ധതികൾ എന്നിവയ്ക്കായി പ്രവർത്തിക്കുന്ന സംഘടനയാണ് KSMA. ആക്രിക്കട സുസ്ഥിര റീസൈക്ലിംഗ് സംരംഭത്തെ പ്രതിനിധീകരിക്കുന്നു.",
        "கேரளாவின் பழைய பொருட்கள் வணிகர்களின் நலன், நியாய விலை, சட்ட உதவி மற்றும் பாதுகாப்பான மறுசுழற்சிக்காக KSMA மற்றும் அக்ரிகடா முயற்சி செயல்படுகிறது."
      ),
    },
  ];

  return (
    <div
      className="ks-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ks-help-modal-title"
    >
      <div className="ks-modal ks-help-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ks-modal-head">
          <div>
            <span className="ks-eyebrow green">
              <HelpCircle size={12} />{" "}
              {tx(lang, "Website Guide & Purpose", "വെബ്‌സൈറ്റ് മാർഗ്ഗനിർദ്ദേശം", "இணையதள வழிகாட்டி")}
            </span>
            <h3 id="ks-help-modal-title" style={{ fontSize: 21, fontWeight: 800, color: "#0a2542" }}>
              {tx(
                lang,
                "How This Website Works",
                "ഈ വെബ്‌സൈറ്റ് എങ്ങനെ ഉപയോഗിക്കാം",
                "இந்த இணையதளம் எவ்வாறு செயல்படுகிறது"
              )}
            </h3>
          </div>
          <button
            type="button"
            className="ks-modal-close"
            onClick={onClose}
            aria-label={tx(lang, "Close help guide", "സഹായം അടയ്ക്കുക", "உதவியை மூடு")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="ks-help-steps">
          {steps.map((st, idx) => {
            const Icon = st.icon;
            return (
              <div key={idx} className="ks-help-step" style={{ animationDelay: `${idx * 65}ms` }}>
                <span className={`ks-help-icon ${st.tone}`}>
                  <Icon size={18} />
                </span>
                <div>
                  <strong>{st.title}</strong>
                  <p>{st.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="ks-help-try">
          <span>
            {tx(
              lang,
              "Quick Switch Mode Now:",
              "ഇപ്പോൾ തന്നെ മോഡ് മാറ്റി നോക്കൂ:",
              "இப்போதே நிலையை மாற்றிப் பார்க்கவும்:"
            )}
          </span>
          <div className="ks-help-try-btns">
            <button
              type="button"
              className={`ks-pill${scope.level === "state" ? " active" : ""}`}
              onClick={() => {
                setLevel("state");
                onClose();
              }}
            >
              <ShieldCheck size={13} /> {tx(lang, "State Mode", "സംസ്ഥാനം", "மாநிலம்")}
            </button>
            <button
              type="button"
              className={`ks-pill${scope.level === "district" ? " active" : ""}`}
              onClick={() => {
                setLevel("district");
                onClose();
              }}
            >
              <MapPin size={13} /> {tx(lang, "District Mode", "ജില്ല", "மாவட்டம்")}
            </button>
            <button
              type="button"
              className={`ks-pill${scope.level === "meghala" ? " active" : ""}`}
              onClick={() => {
                setLevel("meghala");
                onClose();
              }}
            >
              <Building2 size={13} /> {tx(lang, "Meghala Mode", "മേഖല", "மேகலா")}
            </button>
          </div>
        </div>

        <div className="ks-help-footer">
          <Link to="/register" className="ks-btn ks-btn-green ks-btn-sm" onClick={onClose}>
            <UserPlus size={14} /> {tx(lang, "Join as a Member", "അംഗമാകൂ", "உறுப்பினராகுங்கள்")}
          </Link>
          <button type="button" className="ks-btn ks-btn-primary ks-btn-sm" onClick={onClose}>
            {tx(lang, "Got It, Explore Site", "മനസ്സിലായി, തുടരുക", "புரிந்தது, தொடரவும்")}
          </button>
        </div>
      </div>
    </div>
  );
}

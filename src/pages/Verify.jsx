import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { tx } from "../data/translations";
import "./Pages.css";

export default function Verify({ lang = "en" }) {
  const [params] = useSearchParams();
  const number = params.get("code") || "";
  const [state, setState] = useState({ loading: true, member: null, error: "" });

  useEffect(() => {
    let active = true;
    if (!number) {
      setState({ loading: false, member: null, error: tx(lang, "Verification code is missing.", "അംഗത്വ നമ്പർ ലഭ്യമല്ല.", "உறுப்பினர் எண் இல்லை.") });
      return () => { active = false; };
    }
    fetch(`/api/verify?code=${encodeURIComponent(number)}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Membership record not found.");
        if (active) setState({ loading: false, member: data.member, error: "" });
      })
      .catch((e) => { if (active) setState({ loading: false, member: null, error: e.message }); });
    return () => { active = false; };
  }, [number, lang]);

  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container" style={{ maxWidth: 760 }}>
          <div className="ks-form-card ks-verify-card">
            <span className="ks-eyebrow"><BadgeCheck size={14} /> KSMA</span>
            <h1 className="ks-h2">{tx(lang, "Membership Verification", "അംഗത്വ പരിശോധന", "உறுப்பினர் சரிபார்ப்பு")}</h1>
            {state.loading ? <p>{tx(lang, "Checking the KSMA record…", "KSMA രേഖ പരിശോധിക്കുന്നു…", "KSMA பதிவைச் சரிபார்க்கிறது…")}</p> : state.member ? (
              <>
                <div className={`ks-verify-status${state.member.valid ? " is-valid" : " is-unconfirmed"}`}>
                  {state.member.valid ? <BadgeCheck size={18} /> : <ShieldAlert size={18} />}
                  <strong>{state.member.valid ? tx(lang, "Verified active", "സജീവ അംഗത്വം സ്ഥിരീകരിച്ചു", "செயலில் உள்ள உறுப்பினர் சரிபார்க்கப்பட்டது") : tx(lang, "Current validity unconfirmed", "നിലവിലെ സാധുത സ്ഥിരീകരിക്കാനായില്ല", "தற்போதைய செல்லுபடியை உறுதிப்படுத்த முடியவில்லை")}</strong>
                </div>
                <dl className="ks-verify-details">
                  <div><dt>{tx(lang, "KSMA Number", "KSMA നമ്പർ", "KSMA எண்")}</dt><dd>{state.member.ksma_no}</dd></div>
                  <div><dt>{tx(lang, "Member", "അംഗം", "உறுப்பினர்")}</dt><dd>{state.member.full_name}</dd></div>
                  {state.member.business_name && <div><dt>{tx(lang, "Business", "സ്ഥാപനം", "நிறுவனம்")}</dt><dd>{state.member.business_name}</dd></div>}
                  <div><dt>{tx(lang, "Chapter", "യൂണിറ്റ്", "பிரிவு")}</dt><dd>{state.member.meghala}, {state.member.district}</dd></div>
                  {state.member.valid && <div><dt>{tx(lang, "Valid Until", "കാലാവധി", "செல்லுபடியாகும் நாள்")}</dt><dd>{state.member.valid_until}</dd></div>}
                </dl>
                {!state.member.valid && <p className="ks-sub">{tx(lang, "Please contact KSMA to confirm the latest membership status.", "അംഗത്വ നില സ്ഥിരീകരിക്കാൻ KSMA-യുമായി ബന്ധപ്പെടുക.", "சமீபத்திய உறுப்பினர் நிலையை உறுதிப்படுத்த KSMA-ஐத் தொடர்பு கொள்ளவும்.")}</p>}
              </>
            ) : <div className="ks-error-box" role="status">{state.error}</div>}
          </div>
        </div>
      </section>
    </div>
  );
}

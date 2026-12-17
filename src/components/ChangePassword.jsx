import { useState } from "react";
import PasswordInput from "./PasswordInput";
import { usePortal } from "../data/portalStore";
import { tx } from "../data/translations";

export default function ChangePassword({ lang = "en", forced = false }) {
  const { changePassword, logout, currentUser } = usePortal();
  const [f, setF] = useState({ current: "", next: "", again: "" });
  const [msg, setMsg] = useState({ ok: false, text: "" });
  const showLbl = tx(lang, "Show password", "പാസ്‌വേഡ് കാണിക്കുക", "கடவுச்சொல்லைக் காட்டு");
  const hideLbl = tx(lang, "Hide password", "പാസ്‌വേഡ് മറയ്ക്കുക", "கடவுச்சொல்லை மறை");
  const submit = async (e) => {
    e.preventDefault();
    if (f.next !== f.again) return setMsg({ ok: false, text: tx(lang, "The new passwords do not match.", "പുതിയ പാസ്‌വേഡുകൾ പൊരുത്തപ്പെടുന്നില്ല.", "புதிய கடவுச்சொற்கள் பொருந்தவில்லை.") });
    const r = await changePassword(f.current, f.next);
    if (r.ok) { setF({ current: "", next: "", again: "" }); setMsg({ ok: true, text: tx(lang, "Password changed.", "പാസ്‌വേഡ് മാറ്റി.", "கடவுச்சொல் மாற்றப்பட்டது.") }); }
    else setMsg({ ok: false, text: r.error });
  };
  return (
    <form className="ks-form-card" onSubmit={submit}>
      <h3>{forced ? tx(lang, "Choose a new password to continue", "തുടരാൻ പുതിയ പാസ്‌വേഡ് തിരഞ്ഞെടുക്കുക", "தொடர புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்") : tx(lang, "Change password", "പാസ്‌വേഡ് മാറ്റുക", "கடவுச்சொல்லை மாற்று")}</h3>
      {forced && <p>{tx(lang, `Hello ${currentUser?.name || ""}. You signed in with a temporary password given by the committee. Set your own password now.`, "കമ്മിറ്റി നൽകിയ താൽക്കാലിക പാസ്‌വേഡ് ആണ് ഉപയോഗിച്ചത്. ഇപ്പോൾ സ്വന്തം പാസ്‌വേഡ് സജ്ജമാക്കുക.", "குழு வழங்கிய தற்காலிக கடவுச்சொல்லைப் பயன்படுத்தினீர்கள். இப்போது உங்கள் சொந்த கடவுச்சொல்லை அமைக்கவும்.")}</p>}
      <div className="ks-field"><label>{tx(lang, "Current / temporary password", "നിലവിലെ / താൽക്കാലിക പാസ്‌വേഡ്", "தற்போதைய / தற்காலிக கடவுச்சொல்")}</label><PasswordInput required autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} showLabel={showLbl} hideLabel={hideLbl} /></div>
      <div className="ks-field"><label>{tx(lang, "New password (10+ characters)", "പുതിയ പാസ്‌വേഡ് (10+ അക്ഷരങ്ങൾ)", "புதிய கடவுச்சொல் (10+ எழுத்துகள்)")}</label><PasswordInput required minLength={10} autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} showLabel={showLbl} hideLabel={hideLbl} /></div>
      <div className="ks-field"><label>{tx(lang, "Repeat new password", "പുതിയ പാസ്‌വേഡ് വീണ്ടും", "புதிய கடவுச்சொல்லை மீண்டும்")}</label><PasswordInput required minLength={10} autoComplete="new-password" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value })} showLabel={showLbl} hideLabel={hideLbl} /></div>
      {msg.text && <p className={msg.ok ? "ks-inline-toast" : "ks-form-error"}>{msg.text}</p>}
      <div className="ks-row-gap">
        <button type="submit" className="ks-btn ks-btn-primary">{tx(lang, "Save password", "പാസ്‌വേഡ് സേവ് ചെയ്യുക", "கடவுச்சொல்லைச் சேமி")}</button>
        {forced && <button type="button" className="ks-btn ks-btn-outline" onClick={logout}>{tx(lang, "Log out", "ലോഗ് ഔട്ട്", "வெளியேறு")}</button>}
      </div>
    </form>
  );
}

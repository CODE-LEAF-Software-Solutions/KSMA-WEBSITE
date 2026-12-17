import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  showLabel = "Show password",
  hideLabel = "Hide password",
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="ks-pw-wrap">
      <input {...inputProps} type={visible ? "text" : "password"} />
      <button
        type="button"
        className="ks-pw-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        title={visible ? hideLabel : showLabel}
      >
        {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}

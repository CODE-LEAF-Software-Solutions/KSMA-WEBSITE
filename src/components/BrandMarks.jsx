export function KsmaCrest({ size = 46 }) {
  return (
    <img
      src="/images/ksma-logo.png"
      alt="KSMA — Kerala Scrap Merchants Association Seal"
      width={size}
      height={size}
      className="ks-crest-img"
      style={{ width: size, height: size, objectFit: "contain", display: "block" }}
    />
  );
}

export function AakriKadaMark({ compact = false }) {
  return (
    <div className={`ks-aakri-badge${compact ? " compact" : ""}`}>
      <img
        src="/images/aakri-kada-logo.png"
        alt="Aakri Kada — Recycle for a Better Planet"
        className="ks-aakri-img"
      />
    </div>
  );
}

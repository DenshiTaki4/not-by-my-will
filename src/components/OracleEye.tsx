type OracleEyeProps = {
  size?: number;
  active?: boolean;
};

export default function OracleEye({
  size = 300,
  active = false,
}: OracleEyeProps) {
  return (
    <div
      className={`oracle-artwork ${active ? "is-active" : ""}`}
      style={{ width: size, maxWidth: "100%" }}
      aria-hidden="true"
    >
      <div className="oracle-halo" />

      <div className="oracle-orbit oracle-orbit-outer" />
      <div className="oracle-orbit oracle-orbit-inner" />

      <img
        className="oracle-image"
        src="/assets/oracle/main.png"
        alt=""
        draggable={false}
      />

      <div className="oracle-energy" />
    </div>
  );
}

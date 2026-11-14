export function EmergencyNote({
  className,
  lead,
}: {
  className?: string;
  lead?: string;
}) {
  return (
    <p className={`emg ${className ?? ""}`}>
      {lead ? `${lead} ` : ""}
      Medical emergency? Call <a href="tel:108">108</a> or <a href="tel:112">112</a>.
    </p>
  );
}

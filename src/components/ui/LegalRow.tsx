/** One line of legal identity. Renders nothing until the value is confirmed. */
export function LegalRow({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <li>
      <strong className="text-primary">{label}:</strong> {value}
    </li>
  );
}

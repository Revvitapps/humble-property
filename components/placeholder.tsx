/** Renders "[PLACEHOLDER: …]" strings visibly so a missing fact is never mistaken for a real one. */
export function Fact({ value }: { value: string }) {
  if (value.startsWith("[PLACEHOLDER")) return <span className="placeholder">{value}</span>;
  return <>{value}</>;
}

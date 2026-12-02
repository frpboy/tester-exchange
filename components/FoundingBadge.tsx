/**
 * Founding Member badge chip: a small stamp impression in vermillion.
 * Shown on profiles, the dashboard and app pages the member helped launch.
 * The role never expires; the UI must never imply a badge a member does not hold.
 */
export default function FoundingBadge({ role, size = "md" }: { role: string; size?: "sm" | "md" }) {
  if (role === "founding_member") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-[2px] border border-stamp px-2 py-0.5 font-mono font-bold uppercase tracking-[0.16em] text-stamp shadow-[2px_2px_0_0_#9A3412] ${size === "sm" ? "text-[9px]" : "text-[10px]"}`}
        style={{ transform: "rotate(-2deg)" }}
      >
        Founding Member
      </span>
    );
  }
  if (role === "ambassador") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-[2px] border border-ink px-2 py-0.5 font-mono font-bold uppercase tracking-[0.16em] text-ink ${size === "sm" ? "text-[9px]" : "text-[10px]"}`}>
        Ambassador
      </span>
    );
  }
  if (role === "moderator") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-[2px] border border-ink bg-ink px-2 py-0.5 font-mono font-bold uppercase tracking-[0.16em] text-paper ${size === "sm" ? "text-[9px]" : "text-[10px]"}`}>
        Moderator
      </span>
    );
  }
  return null;
}

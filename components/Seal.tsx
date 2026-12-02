import { useId } from "react";

/**
 * The TesterCircle Founding Member seal.
 * Concentric circles, circular text, a dashed inner ring and a centre mark,
 * drawn in vermillion stamp ink and rotated like a rubber stamp impression.
 */
export default function Seal({
  size = 120,
  centre = "FM",
  rotate = -8,
  className = "",
}: {
  size?: number;
  centre?: string;
  rotate?: number;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pathId = `seal-text-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="TesterCircle Founding Member seal"
      className={className}
      style={{ transform: `rotate(${rotate}deg)`, opacity: 0.94 }}
    >
      <defs>
        <path id={pathId} d="M 60,60 m -47,0 a 47,47 0 1,1 94,0 a 47,47 0 1,1 -94,0" fill="none" />
      </defs>
      <g fill="none" stroke="#BC3F16">
        <circle cx="60" cy="60" r="57" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="53.5" strokeWidth="0.75" strokeDasharray="3 4" opacity="0.65" />
        <circle cx="60" cy="60" r="36" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="33.5" strokeWidth="0.75" strokeDasharray="2 3" opacity="0.65" />
      </g>
      <text fontSize="10.2" letterSpacing="2.6" fill="#BC3F16" style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontWeight: 700 }}>
        <textPath href={`#${pathId}`}>TESTERCIRCLE • FOUNDING MEMBER •</textPath>
      </text>
      <text
        x="60"
        y="58"
        textAnchor="middle"
        fontSize="21"
        fill="#BC3F16"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700 }}
      >
        {centre}
      </text>
      <text
        x="60"
        y="73"
        textAnchor="middle"
        fontSize="7.5"
        letterSpacing="1.6"
        fill="#BC3F16"
        style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontWeight: 600 }}
      >
        EST. 2026
      </text>
      <path d="M38 66 h44" stroke="#BC3F16" strokeWidth="0.75" opacity="0.7" />
    </svg>
  );
}

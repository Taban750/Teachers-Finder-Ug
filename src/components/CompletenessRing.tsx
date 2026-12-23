interface Props {
  value: number; // 0–100
  size?: number;
  stroke?: number;
  label?: string;
}

/** Circular completeness meter — ring with centered percentage. */
export default function CompletenessRing({ value, size = 92, stroke = 9, label = 'Complete' }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, value)) / 100) * c;
  const tone = value >= 85 ? '#1f9d63' : value >= 65 ? '#d99a1f' : '#d64545';
  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5" role="img" aria-label={`Profile completeness ${value} percent`}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeOpacity={0.14} strokeWidth={stroke} fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={tone}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)' }}
          />
        </svg>
        <span className="absolute font-display font-bold tabular leading-none" style={{ fontSize: size * 0.21 }}>
          {value}<span style={{ fontSize: size * 0.12 }}>%</span>
        </span>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500 dark:text-stone-400">{label}</span>
    </div>
  );
}

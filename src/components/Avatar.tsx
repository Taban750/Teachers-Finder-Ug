interface AvatarProps {
  name: string;
  hue: number;
  size?: number;
  className?: string;
}

/** Deterministic initials avatar with a per-educator hue. */
export default function Avatar({ name, hue, size = 56, className = '' }: AvatarProps) {
  const initials = name
    .split(' ')
    .filter((p) => /[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-white ring-2 ring-white/70 dark:ring-white/10 ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(145deg, hsl(${hue} 42% 46%), hsl(${hue} 48% 30%))`,
        textShadow: '0 1px 2px rgba(0,0,0,0.35)',
      }}
    >
      {initials}
    </div>
  );
}

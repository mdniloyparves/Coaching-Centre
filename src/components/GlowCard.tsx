import { useRef, type PointerEvent, type ReactNode } from 'react';

interface GlowCardProps {
  children: ReactNode;
  wrapperClassName?: string;
  cardClassName?: string;
  floatDelayMs?: number;
  accentTone?: 'amber' | 'emerald';
}

export default function GlowCard({
  children,
  wrapperClassName = '',
  cardClassName = '',
  floatDelayMs = 0,
  accentTone = 'amber',
}: GlowCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--glow-x', `${x}px`);
    el.style.setProperty('--glow-y', `${y}px`);
  };

  const spotlightColor =
    accentTone === 'emerald'
      ? 'rgba(52, 211, 153, 0.14)'
      : 'var(--neon-glow-ambient)';

  const borderHaloColor =
    accentTone === 'emerald'
      ? 'rgba(52, 211, 153, 0.32)'
      : 'var(--neon-border-halo)';

  return (
    <div
      className={`group relative motion-float-subtle ${wrapperClassName}`}
      style={{ animationDelay: `${floatDelayMs}ms` }}
    >
      {/* Soft ambient back-glow blooming on hover/focus */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-px rounded-[10px] opacity-0 blur-xl transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-focus-within:opacity-100 ${
          accentTone === 'emerald'
            ? 'bg-emerald-500/15'
            : 'bg-[#F59E0B]/15'
        }`}
      />

      <article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        className={`relative h-full overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-focus-within:-translate-y-2 ${
          accentTone === 'emerald'
            ? 'group-hover:border-emerald-400/50 group-focus-within:border-emerald-400/50 group-hover:shadow-[0_22px_48px_-14px_rgba(16,185,129,0.22)]'
            : 'glow-card-themed'
        } ${cardClassName}`}
      >
        {/* Cursor-tracking radial spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
          style={{
            background: `radial-gradient(360px circle at var(--glow-x, 50%) var(--glow-y, 35%), ${spotlightColor}, transparent 68%)`,
          }}
        />

        {/* Cursor-tracking hairline border illumination */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[8px] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background: `radial-gradient(240px circle at var(--glow-x, 50%) var(--glow-y, 35%), ${borderHaloColor}, transparent 72%)`,
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '1px',
          }}
        />

        {/* Top luminous hairline accent */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 ${
            accentTone === 'emerald'
              ? 'bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#F59E0B]/85 to-transparent'
          }`}
        />

        <div className="relative z-10 flex h-full flex-col justify-between">
          {children}
        </div>
      </article>
    </div>
  );
}

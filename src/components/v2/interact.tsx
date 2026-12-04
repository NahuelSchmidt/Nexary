'use client';

import { useEffect, useRef } from 'react';

/** A card with a green light that follows the pointer. */
export function SpotCard({ className = '', children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`v2-spot ${className}`}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`);
        ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
    >
      {children}
    </div>
  );
}

/**
 * A soft green light behind the content that follows the pointer around its section,
 * like a flashlight. Only with a mouse; it stays off on touch screens and with reduced motion.
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const glow = ref.current!;
    const section = glow.parentElement!;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      glow.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => (glow.style.opacity = '0');
    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 h-[560px] w-[560px] opacity-0 transition-opacity duration-500"
      style={{ marginLeft: -280, marginTop: -280, background: 'radial-gradient(closest-side, rgba(34,197,94,0.22), rgba(34,197,94,0.08) 45%, transparent 100%)' }}
    />
  );
}

/** Headline words that come out of a blur on load, one after the other. */
export function BlurWords({ lines, accentFrom, start = 0.15, step = 0.09 }: { lines: string[][]; accentFrom: [number, number]; start?: number; step?: number }) {
  let k = 0;
  return (
    <>
      {lines.map((words, li) => (
        <span key={li} className="block">
          {words.map((w, wi) => {
            const accent = li > accentFrom[0] || (li === accentFrom[0] && wi >= accentFrom[1]);
            const d = start + k++ * step;
            return (
              <span key={wi} className={`v2-in ${accent ? 'v2-grad-text' : ''}`} style={{ animationDelay: `${d}s` }}>
                {w}
                {wi < words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

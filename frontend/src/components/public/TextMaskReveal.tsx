'use client';

import React, { useEffect, useRef, useState } from 'react';

interface TextMaskRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  durationMs?: number;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div' | 'span';
}

export function TextMaskReveal({
  children,
  delayMs = 0,
  durationMs = 900,
  className = '',
  as: Component = 'div',
}: TextMaskRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      ref={ref as any}
      className={`overflow-hidden block ${className}`}
    >
      <span
        style={{
          transitionDuration: `${durationMs}ms`,
          transitionDelay: `${delayMs}ms`,
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`block transform will-change-[transform,opacity] transition-all ${
          revealed
            ? 'translate-y-0 opacity-100 rotate-0'
            : 'translate-y-[110%] opacity-0 rotate-[0.8deg]'
        }`}
      >
        {children}
      </span>
    </Component>
  );
}

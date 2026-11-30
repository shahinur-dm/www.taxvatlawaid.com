'use client';

import React, { useEffect, useRef, useState } from 'react';

interface ImageRevealProps {
  children: React.ReactNode;
  delayMs?: number;
  durationMs?: number;
  className?: string;
  direction?: 'up' | 'scale' | 'curtain';
}

export function ImageReveal({
  children,
  delayMs = 0,
  durationMs = 1000,
  className = '',
  direction = 'scale',
}: ImageRevealProps) {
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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`overflow-hidden relative ${className}`}
    >
      <div
        style={{
          transitionDuration: `${durationMs}ms`,
          transitionDelay: `${delayMs}ms`,
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`w-full h-full will-change-[transform,opacity] transition-all ${
          revealed
            ? 'scale-100 opacity-100 translate-y-0 filter-none'
            : direction === 'curtain'
            ? 'scale-[1.08] opacity-0 translate-y-4 blur-[2px]'
            : 'scale-[1.07] opacity-0 translate-y-3'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

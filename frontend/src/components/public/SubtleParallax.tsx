'use client';

import React, { useEffect, useRef, useState } from 'react';

interface SubtleParallaxProps {
  children: React.ReactNode;
  speed?: number; // e.g. 0.05 to 0.15 (subtle, non-disruptive)
  className?: string;
}

export function SubtleParallax({
  children,
  speed = 0.08,
  className = '',
}: SubtleParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    // Disable on reduced-motion or touch/mobile screens to preserve battery & high FPS
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.innerWidth < 768
    ) {
      return;
    }

    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const el = ref.current;
          if (el) {
            const rect = el.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            // Only calculate if visible on screen
            if (rect.top < windowHeight && rect.bottom > 0) {
              const middle = rect.top + rect.height / 2;
              const relativeY = (middle - windowHeight / 2) * speed;
              setOffsetY(relativeY);
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener('scroll', onScroll);
  }, [speed]);

  return (
    <div
      ref={ref}
      style={{
        transform: `translate3d(0, ${offsetY}px, 0)`,
        transition: 'transform 0.15s ease-out',
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'fade' | 'zoom-in';

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  durationMs?: number;
  direction?: RevealDirection;
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

export function RevealOnScroll({
  children,
  className = '',
  delayMs = 0,
  durationMs = 700,
  direction = 'up',
  threshold = 0.1,
  rootMargin = '0px 0px -40px 0px',
  once = true,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Check for prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  const getTransformClasses = () => {
    switch (direction) {
      case 'up':
        return visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6';
      case 'down':
        return visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6';
      case 'left':
        return visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8';
      case 'right':
        return visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8';
      case 'zoom-in':
        return visible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.96]';
      case 'fade':
      default:
        return visible ? 'opacity-100' : 'opacity-0';
    }
  };

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        transitionDuration: `${durationMs}ms`,
      }}
      className={`reveal-on-scroll transition-all ease-editorial will-change-[transform,opacity] ${getTransformClasses()} ${className}`}
    >
      {children}
    </div>
  );
}

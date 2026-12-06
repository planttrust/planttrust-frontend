'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Fades its content in the first time it scrolls into view. Off when the device asks for reduced motion. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`motion-safe:transition motion-safe:duration-700 motion-safe:ease-out ${
        shown ? '' : 'motion-safe:translate-y-4 motion-safe:opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

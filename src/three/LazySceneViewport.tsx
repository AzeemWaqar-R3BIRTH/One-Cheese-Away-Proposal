import React, { useEffect, useRef, useState } from 'react';

interface LazySceneViewportProps {
  children: React.ReactNode;
  fallbackLabel: string;
  className?: string;
  forceMount?: boolean;
}

/**
 * Mounts heavy WebGL Three.js scenes only when near the viewport so active
 * WebGL contexts stay bounded and unused GPU/CPU resources are disposed cleanly.
 */
export const LazySceneViewport: React.FC<LazySceneViewportProps> = ({
  children,
  fallbackLabel,
  className = '',
  forceMount = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(forceMount);

  useEffect(() => {
    if (forceMount) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: '320px 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [forceMount]);

  return (
    <div ref={containerRef} className={`relative w-full h-full ${className}`}>
      {inView ? (
        children
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#121212] text-[#F0EDE5]/60">
          <span className="font-mono text-xs uppercase tracking-[0.18em]">
            {fallbackLabel}
          </span>
        </div>
      )}
    </div>
  );
};

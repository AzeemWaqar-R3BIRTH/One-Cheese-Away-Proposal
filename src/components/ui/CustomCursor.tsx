import React, { useEffect, useRef, useState } from 'react';

export type CursorMode =
  | 'DEFAULT'
  | 'OPEN'
  | 'DRAG'
  | 'SCRATCH'
  | 'EXPLORE'
  | 'PLAY'
  | 'ROTATE'
  | 'DISCOVER';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('DEFAULT');
  const [pressed, setPressed] = useState(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -100, y: -100, targetX: -100, targetY: -100 });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isEligibleDesktop = () =>
      window.innerWidth >= 1024 &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isEligibleDesktop()) return;

    let active = true;
    let rafId = 0;

    setEnabled(true);
    document.body.classList.add('rex-custom-cursor-active');

    const disableOnTouchOrResize = () => {
      if (!active) return;
      if (!isEligibleDesktop()) {
        active = false;
        setEnabled(false);
        document.body.classList.remove('rex-custom-cursor-active');
      }
    };

    const forceDisableTouch = () => {
      if (!active) return;
      active = false;
      setEnabled(false);
      document.body.classList.remove('rex-custom-cursor-active');
    };

    const onMove = (e: MouseEvent) => {
      if (!active) return;
      posRef.current.targetX = e.clientX;
      posRef.current.targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      const cursorZone = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextMode = (cursorZone?.dataset.cursor as CursorMode) || 'DEFAULT';
      setMode((prev) => (prev === nextMode ? prev : nextMode));
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const tick = () => {
      if (!active) return;
      const p = posRef.current;
      p.x += (p.targetX - p.x) * 0.24;
      p.y += (p.targetY - p.y) * 0.24;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('resize', disableOnTouchOrResize, { passive: true });
    window.addEventListener('touchstart', forceDisableTouch, { passive: true, once: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      document.body.classList.remove('rex-custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('resize', disableOnTouchOrResize);
      window.removeEventListener('touchstart', forceDisableTouch);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = mode !== 'DEFAULT';

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2"
      style={{ willChange: 'transform' }}
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-150 ${
          isExpanded
            ? 'w-20 h-20 bg-[#FFCA28] text-[#121212] border-[#121212]/40 shadow-lg'
            : 'w-5 h-5 bg-transparent border-[#FFCA28] mix-blend-difference'
        } ${pressed ? 'scale-90' : 'scale-100'}`}
      >
        {isExpanded && (
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
            {mode}
          </span>
        )}
      </div>
    </div>
  );
};

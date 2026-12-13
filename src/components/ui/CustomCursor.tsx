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

type CursorSurface = 'dark' | 'light';

let colorCanvasCtx: CanvasRenderingContext2D | null = null;

function resolveColorToRgba(color: string): [number, number, number, number] | null {
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') {
    return [0, 0, 0, 0];
  }

  const rgbMatch = color.match(
    /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)/i,
  );
  if (rgbMatch) {
    const r = Number(rgbMatch[1]);
    const g = Number(rgbMatch[2]);
    const b = Number(rgbMatch[3]);
    const a = rgbMatch[4] !== undefined ? Number(rgbMatch[4]) : 1;
    return [r, g, b, a];
  }

  // Fallback for modern CSS color spaces (oklab, oklch, color(srgb ...))
  try {
    if (!colorCanvasCtx && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 1;
      c.height = 1;
      colorCanvasCtx = c.getContext('2d', { willReadFrequently: true });
    }
    if (colorCanvasCtx) {
      colorCanvasCtx.clearRect(0, 0, 1, 1);
      colorCanvasCtx.fillStyle = color;
      colorCanvasCtx.fillRect(0, 0, 1, 1);
      const data = colorCanvasCtx.getImageData(0, 0, 1, 1).data;
      return [data[0], data[1], data[2], data[3] / 255];
    }
  } catch {
    return null;
  }

  return null;
}

function detectSurfaceUnderPoint(x: number, y: number): CursorSurface {
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
    return 'dark';
  }
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  let current: HTMLElement | null = el;

  while (current && current !== document.documentElement) {
    const bg = window.getComputedStyle(current).backgroundColor;
    const rgba = resolveColorToRgba(bg);
    if (rgba && rgba[3] > 0.25) {
      const [r, g, b] = rgba;
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.5 ? 'light' : 'dark';
    }
    current = current.parentElement;
  }

  return 'dark';
}

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('DEFAULT');
  const [surface, setSurface] = useState<CursorSurface>('dark');
  const [pressed, setPressed] = useState(false);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef({ x: -100, y: -100, targetX: -100, targetY: -100 });
  const surfaceRef = useRef<CursorSurface>('dark');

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

    const syncSurfaceAt = (x: number, y: number) => {
      const nextSurface = detectSurfaceUnderPoint(x, y);
      if (nextSurface !== surfaceRef.current) {
        surfaceRef.current = nextSurface;
        setSurface(nextSurface);
      }
    };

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

      syncSurfaceAt(e.clientX, e.clientY);
    };

    const onScroll = () => {
      if (!active) return;
      const p = posRef.current;
      if (p.targetX >= 0 && p.targetY >= 0) {
        syncSurfaceAt(p.targetX, p.targetY);
      }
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
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('resize', disableOnTouchOrResize, { passive: true });
    window.addEventListener('touchstart', forceDisableTouch, { passive: true, once: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      document.body.classList.remove('rex-custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('resize', disableOnTouchOrResize);
      window.removeEventListener('touchstart', forceDisableTouch);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = mode !== 'DEFAULT';
  const isLightSurface = surface === 'light';

  return (
    <div
      ref={cursorRef}
      data-testid="custom-cursor"
      data-cursor-surface={surface}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[9999] pointer-events-none -translate-x-1/2 -translate-y-1/2"
      style={{ willChange: 'transform' }}
    >
      <div
        className={`flex items-center justify-center rounded-full border-2 transition-[width,height,background-color,border-color,color,transform] duration-150 ${
          isExpanded
            ? isLightSurface
              ? 'w-20 h-20 bg-[#121212] text-[#FFCA28] border-[#FFF4DE] shadow-xl'
              : 'w-20 h-20 bg-[#FFCA28] text-[#121212] border-[#121212] shadow-xl'
            : isLightSurface
              ? 'w-6 h-6 bg-[#121212]/12 border-[#121212] shadow-[0_0_0_1.5px_rgba(255,244,222,0.9)]'
              : 'w-6 h-6 bg-[#FFCA28]/15 border-[#FFCA28] shadow-[0_0_0_1.5px_rgba(18,18,18,0.85)]'
        } ${pressed ? 'scale-90' : 'scale-100'}`}
      >
        {isExpanded ? (
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
            {mode}
          </span>
        ) : (
          <span
            className={`w-1.5 h-1.5 rounded-full transition-colors duration-150 ${
              isLightSurface ? 'bg-[#121212]' : 'bg-[#FFCA28]'
            }`}
          />
        )}
      </div>
    </div>
  );
};

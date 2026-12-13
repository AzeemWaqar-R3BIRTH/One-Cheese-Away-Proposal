import React, { useRef, useState } from 'react';
import { soundManager } from '../../audio/SoundManager';

export const REX_LOGO_URL =
  '/assets/aistudio/rex_logo_transparent_4k_optimized_500_a84e2e75.png';

interface RexDinosaurMarkProps {
  className?: string;
  interactive?: boolean;
  onEasterEggUnlock?: () => void;
}

/**
 * Official Rex Media Dinosaur Emblem.
 */
export const RexDinosaurMark: React.FC<RexDinosaurMarkProps> = ({
  className = 'w-12 h-12',
  interactive = true,
  onEasterEggUnlock,
}) => {
  const clickCountRef = useRef(0);
  const resetTimerRef = useRef<number | null>(null);
  const [roaring, setRoaring] = useState(false);

  const handleClick = () => {
    if (!interactive) return;
    clickCountRef.current += 1;
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0;
    }, 1500);

    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      setRoaring(true);
      soundManager.playDinoRoar();
      onEasterEggUnlock?.();
      window.setTimeout(() => setRoaring(false), 900);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!interactive}
      aria-label="Rex Media dinosaur emblem"
      title={interactive ? 'Rex Media' : undefined}
      className={`inline-flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFCA28] ${
        interactive ? 'cursor-pointer' : 'cursor-default'
      } ${roaring ? 'transition-transform duration-300 -translate-y-1.5 scale-105' : 'transition-transform duration-300'} ${className}`}
    >
      <img
        src={REX_LOGO_URL}
        alt="Rex Media Official Logo"
        className="w-full h-full object-contain select-none"
        draggable={false}
      />
    </button>
  );
};

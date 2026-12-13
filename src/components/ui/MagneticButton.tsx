import React, { useRef, useState } from 'react';
import { soundManager } from '../../audio/SoundManager';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  cursorMode?: 'OPEN' | 'EXPLORE' | 'PLAY' | 'DISCOVER';
  strength?: number;
  withSound?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  cursorMode = 'EXPLORE',
  strength = 0.22,
  withSound = true,
  onClick,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (withSound) soundManager.playConfirm();
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      data-cursor={cursorMode}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`transition-transform duration-200 ease-out text-center sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCA28] ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

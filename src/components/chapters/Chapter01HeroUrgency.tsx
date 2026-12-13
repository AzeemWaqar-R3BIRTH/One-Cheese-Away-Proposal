import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { HeroBurgerScene } from '../../three/HeroBurgerScene';
import { LazySceneViewport } from '../../three/LazySceneViewport';
import { MagneticButton } from '../ui/MagneticButton';
import { soundManager } from '../../audio/SoundManager';
import { formatPkr } from '../../utils/calculators';

interface Chapter01HeroUrgencyProps {
  config: ProposalClientConfig;
  onExploreNext: () => void;
  onJumpToInvestment: () => void;
}

const IMMEDIATE_GAINS = [
  {
    label: 'Stop Idle Tables',
    detail: '20 original assets & up to 32 multi platform reels/month keep One Cheese Away top of mind before dinner rush.',
  },
  {
    label: 'Reclaim Lost Local Demand',
    detail: 'Geo fenced Meta Ads, Google Maps & AI Search capture Maskan and Gulshan buyers actively hunting burgers tonight.',
  },
  {
    label: 'Protect Kitchen Margin',
    detail: 'Margin checked bundles raise average ticket size instead of margin killing blanket delivery app discounts.',
  },
  {
    label: 'Zero Daily Owner Burnout',
    detail: 'One planned monthly shoot replaces daily filming chaos, inbox scrambling, and ad hoc post boosting.',
  },
];

export const Chapter01HeroUrgency: React.FC<Chapter01HeroUrgencyProps> = ({
  config,
  onExploreNext,
  onJumpToInvestment,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height * 0.85);
      const passed = Math.max(0, -rect.top);
      setScrollProgress(Math.min(1, passed / total));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      id="ch-01"
      ref={sectionRef}
      aria-label="Chapter 01: The Urgent Wake Up"
      className="relative min-h-[100dvh] md:min-h-[780px] lg:min-h-screen w-full bg-[#101010] text-[#F0EDE5] overflow-hidden border-b border-[#F0EDE5]/10"
    >
      {/* Background 3D Studio Burger */}
      <div className="absolute inset-0 md:left-[36%] lg:left-[32%] opacity-75 md:opacity-90">
        <LazySceneViewport fallbackLabel="Rendering Studio Cheeseburger..." forceMount>
          <HeroBurgerScene
            scrollProgress={scrollProgress}
            fallbackImageUrl={config.assetManifest.conceptVisuals[0].path}
          />
        </LazySceneViewport>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#101010]/95 via-[#101010]/85 to-[#101010]/98 md:bg-gradient-to-r md:from-[#101010] md:via-[#101010]/90 md:to-transparent pointer-events-none"
        />
      </div>

      {/* Editorial Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 pt-22 sm:pt-24 pb-8 md:pb-10 min-h-[100dvh] md:min-h-[780px] lg:min-h-screen flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EDE5]/15 pb-3.5 sm:pb-4">
          <div className="flex items-center gap-3">
            <img
              src={config.clientLogoUrl}
              alt={`${config.clientName} logo`}
              className="w-10 h-10 object-contain border border-[#FFCA28]/50 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
                Chapter 01 of 08 · The Urgent Wake Up
              </p>
              <p className="text-xs text-[#F0EDE5]/70 truncate">
                {config.clientName} × {config.agency.name} · {config.location}
              </p>
            </div>
          </div>

          <span className="hidden md:inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-[#F0EDE5]/55">
            Interactive 3D Studio Scene · Scroll to inspect layers
          </span>
        </div>

        <div className="max-w-3xl py-2 md:py-4">
          <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#FF9F1C] mb-2.5 sm:mb-3">
            Karachi F&amp;B Reality Check · Why Waiting Costs Tonight&apos;s Orders
          </p>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl xl:text-[82px] leading-[0.94] tracking-tight text-[#FFF4DE] mb-3.5 sm:mb-4">
            {config.mainHeadline}
          </h1>

          <p className="text-lg sm:text-2xl md:text-3xl font-medium text-[#FFCA28] mb-3.5 sm:mb-4">
            {config.secondaryHeadline}
          </p>

          <div className="space-y-2.5 sm:space-y-3 text-sm sm:text-base text-[#F0EDE5]/85 max-w-xl leading-relaxed mb-6">
            <p>
              Right now across Gulshan e Iqbal and Maskan, diners craving melted cheddar and seared smash patties are scrolling Instagram, TikTok, and Google Maps. Without an active conversion engine,{' '}
              <strong className="text-[#FFF4DE]">
                Burger Lab, Burger O&apos;Clock, Builder Burger, Delizia, and OPTP
              </strong>{' '}
              capture that appetite first, every single night you stay quiet.
            </p>
            <p className="text-xs sm:text-sm text-[#F0EDE5]/75">
              You don&apos;t have a food quality problem. Your 170K view reel proves it. You have a{' '}
              <strong className="text-[#FFCA28]">consistency, conversion, and search gap</strong>{' '}
              that silently leaks daily orders. {config.agency.name} plugs all three in one complete growth system.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <MagneticButton
              type="button"
              cursorMode="EXPLORE"
              onClick={() => {
                soundManager.playSizzle();
                onExploreNext();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 min-h-[48px] bg-[#FFCA28] text-[#121212] font-bold text-sm uppercase tracking-[0.08em] hover:bg-[#FF9F1C] transition-colors cursor-pointer"
            >
              <span>Inspect Your Revenue Leak</span>
              <ArrowDown className="w-4 h-4" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => {
                soundManager.playConfirm();
                onJumpToInvestment();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-5 min-h-[48px] border border-[#F0EDE5]/30 text-[#F0EDE5] font-mono text-xs uppercase tracking-[0.12em] hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors cursor-pointer text-center"
            >
              View {formatPkr(config.commercial.baseRetainerPkr)} Growth Package
            </button>
          </div>
        </div>

        {/* Immediate Business Benefits Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 border-t border-[#F0EDE5]/15 pt-4 sm:pt-5">
          {IMMEDIATE_GAINS.map((gain, i) => (
            <div key={gain.label} className="bg-[#161616]/90 border border-[#F0EDE5]/10 p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFCA28]">
                0{i + 1} · Immediate Gain
              </p>
              <p className="font-display text-xl text-[#FFF4DE] mt-0.5">{gain.label}</p>
              <p className="text-xs text-[#F0EDE5]/75 mt-1 leading-relaxed">{gain.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

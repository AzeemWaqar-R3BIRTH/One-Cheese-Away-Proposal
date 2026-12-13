import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { REX_LOGO_URL, RexDinosaurMark } from '../../components/brand/RexDinosaurMark';
import { soundManager } from '../../audio/SoundManager';
import { ProposalClientConfig } from '../../config/proposals';

interface Chapter00PreloaderProps {
  config: ProposalClientConfig;
  onComplete: (withSound: boolean) => void;
  onDinoEasterEgg: () => void;
}

const LOADING_MESSAGES = [
  'Preparing your growth recipe...',
  'Heating up the strategy...',
  'Adding the final ingredients...',
  'Your special delivery has arrived.',
];

export const Chapter00Preloader: React.FC<Chapter00PreloaderProps> = ({
  config,
  onComplete,
  onDinoEasterEgg,
}) => {
  const [progress, setProgress] = useState(12);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const urls = [
      REX_LOGO_URL,
      config.clientLogoUrl,
      ...config.assetManifest.conceptVisuals.slice(0, 4).map((v) => v.path),
    ];

    let loadedCount = 0;
    const total = urls.length;
    let cancelled = false;

    const bump = () => {
      if (cancelled) return;
      loadedCount += 1;
      const pct = Math.min(100, Math.round(15 + (loadedCount / total) * 85));
      setProgress(pct);
      if (loadedCount >= total) {
        setReady(true);
      }
    };

    urls.forEach((src) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = src;
    });

    // Safety ceiling so preloader never stalls on slow connections
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setReady(true);
      }
    }, 1600);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [config]);

  const msgIndex =
    progress >= 100
      ? 3
      : progress >= 70
        ? 2
        : progress >= 40
          ? 1
          : 0;

  const [dinoNoticed, setDinoNoticed] = useState(false);

  const chooseAudio = (withSound: boolean) => {
    if (withSound) {
      soundManager.enableWithUserGesture(true);
      soundManager.playConfirm();
    } else {
      soundManager.disableSilent();
    }
    onComplete(withSound);
  };

  return (
    <section
      aria-label="Proposal Loading Experience"
      className="fixed inset-0 z-50 bg-[#000000] text-[#F0EDE5] overflow-y-auto"
    >
      <div className="min-h-[100dvh] flex flex-col justify-between p-5 sm:p-6 md:p-12 gap-8">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] sm:text-xs tracking-[0.18em] uppercase text-[#F0EDE5]/70">
            Rex Unfold · Interactive Proposal
          </span>
          <button
            type="button"
            onClick={() => chooseAudio(false)}
            className="font-mono text-xs uppercase tracking-[0.14em] text-[#F0EDE5]/70 hover:text-[#FFCA28] transition-colors min-h-[40px] px-3 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Skip Intro
          </button>
        </div>

        <div className="max-w-xl mx-auto w-full flex flex-col items-center text-center">
          <RexDinosaurMark
            className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mb-5 sm:mb-8"
            onEasterEggUnlock={() => {
              setDinoNoticed(true);
              onDinoEasterEgg();
            }}
          />

          {dinoNoticed && (
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFCA28] mb-2">
              Rex Roar Unlocked · Discovery Logged
            </p>
          )}

          <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
            Prepared exclusively for {config.clientName}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl tracking-tight text-[#F0EDE5] mb-6 sm:mb-8">
            {LOADING_MESSAGES[msgIndex]}
          </h1>

          <div className="w-full max-w-md bg-[#F0EDE5]/15 h-1.5 overflow-hidden mb-3">
            <div
              className="h-full bg-[#FFCA28] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="w-full max-w-md flex items-center justify-between font-mono text-xs text-[#F0EDE5]/60 tabular-nums mb-8 sm:mb-10">
            <span>{config.proposalName}</span>
            <span>{progress}%</span>
          </div>

          <div
            className={`w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 transition-opacity duration-300 ${
              ready ? 'opacity-100' : 'opacity-90'
            }`}
          >
            <button
              type="button"
              data-cursor="OPEN"
              onClick={() => chooseAudio(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 min-h-[48px] bg-[#FFCA28] text-[#121212] font-semibold text-sm tracking-wide hover:bg-[#FF9F1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Experience with sound</span>
            </button>

            <button
              type="button"
              data-cursor="EXPLORE"
              onClick={() => chooseAudio(false)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 min-h-[48px] border border-[#F0EDE5]/35 text-[#F0EDE5] text-sm font-medium hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <VolumeX className="w-4 h-4" />
              <span>Experience silently</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 font-mono text-[11px] text-[#F0EDE5]/50 uppercase tracking-[0.12em]">
          <span>{config.agency.name} · {config.agency.tagline}</span>
          <span>{config.location}</span>
        </div>
      </div>
    </section>
  );
};

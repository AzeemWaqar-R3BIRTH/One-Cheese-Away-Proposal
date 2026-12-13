import React, { useState } from 'react';
import { ArrowRight, PackageOpen } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { TakeawayBoxScene } from '../../three/TakeawayBoxScene';
import { LazySceneViewport } from '../../three/LazySceneViewport';
import { MagneticButton } from '../ui/MagneticButton';
import { soundManager } from '../../audio/SoundManager';

interface DeliveryIntroProps {
  config: ProposalClientConfig;
  onEnterProposal: () => void;
}

export const DeliveryIntro: React.FC<DeliveryIntroProps> = ({
  config,
  onEnterProposal,
}) => {
  const [boxOpened, setBoxOpened] = useState(false);

  const handleOpenBox = () => {
    if (!boxOpened) {
      soundManager.playBoxOpen();
      setBoxOpened(true);
    }
  };

  const handleProceed = () => {
    soundManager.playPaperUnfold();
    soundManager.playTransition();
    onEnterProposal();
  };

  return (
    <section
      aria-label="Special Delivery Invitation"
      className="relative min-h-[100dvh] w-full bg-[#0D0D0D] text-[#F0EDE5] flex flex-col lg:grid lg:grid-cols-12"
    >
      {/* Left / Top 3D Takeaway Box Stage */}
      <div className="relative lg:col-span-7 h-[35vh] min-h-[210px] sm:h-[40vh] lg:h-screen w-full border-b lg:border-b-0 lg:border-r border-[#F0EDE5]/10 overflow-hidden">
        <LazySceneViewport fallbackLabel="Preparing Special Delivery 3D Box..." forceMount>
          <TakeawayBoxScene
            logoUrl={config.clientLogoUrl}
            isOpen={boxOpened}
            onRequestOpen={handleOpenBox}
          />
        </LazySceneViewport>

        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-between pointer-events-none">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#F0EDE5]/75 bg-[#121212]/90 px-2.5 py-1 border border-[#F0EDE5]/15">
            Drag box to inspect · Drag or tap lid to open
          </span>
        </div>
      </div>

      {/* Right / Bottom Editorial Invitation Panel */}
      <div className="lg:col-span-5 flex-1 flex flex-col justify-between p-5 sm:p-8 md:p-10 lg:p-14 bg-[#121212]">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#FFCA28]">
            Special Delivery · 10-Chapter Dossier
          </span>
          <button
            type="button"
            onClick={handleProceed}
            className="font-mono text-xs uppercase tracking-[0.14em] text-[#F0EDE5]/65 hover:text-[#FFCA28] transition-colors min-h-[40px] px-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Skip to Chapter 01
          </button>
        </div>

        <div className="my-4 sm:my-7 lg:my-10">
          <img
            src={config.clientLogoUrl}
            alt={`${config.clientName} official brand mark`}
            className="w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 object-contain mb-3 sm:mb-5 border border-[#FFCA28]/40"
          />

          <h2 className="font-display text-3xl sm:text-5xl xl:text-6xl leading-[0.98] tracking-tight text-[#FFF4DE] mb-2.5 sm:mb-4">
            SPECIAL DELIVERY FOR {config.clientName.toUpperCase()}
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-[#F0EDE5]/80 mb-5 sm:mb-8 max-w-md leading-relaxed">
            Every evening in Gulshan-e-Iqbal, hungry diners choose between you and five aggressive burger rivals. Unbox your 10-chapter plan to claim those orders first.
          </p>

          {!boxOpened ? (
            <MagneticButton
              type="button"
              cursorMode="OPEN"
              onClick={handleOpenBox}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 min-h-[48px] bg-[#FFCA28] text-[#121212] font-bold text-sm tracking-[0.08em] uppercase hover:bg-[#FF9F1C] transition-colors cursor-pointer"
            >
              <PackageOpen className="w-4 h-4" />
              <span>UNBOX YOUR FUTURE</span>
            </MagneticButton>
          ) : (
            <div className="border border-[#004643] bg-[#004643]/25 p-5 sm:p-6 md:p-7 space-y-3.5 sm:space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFCA28]">
                Invitation Unboxed · {config.proposalName}
              </p>
              <h3 className="font-display text-2xl md:text-3xl text-[#F0EDE5]">
                {config.mainHeadline}
              </h3>
              <p className="text-sm text-[#F0EDE5]/85 leading-relaxed">
                Inside these 10 decisive chapters: why your 3,661 median views are handing daily tables to Burger Lab, Burger O&apos;Clock, Builder Burger, Delizia, and OPTP—and how one system flips it in 30 days.
              </p>
              <MagneticButton
                type="button"
                cursorMode="EXPLORE"
                onClick={handleProceed}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 min-h-[48px] bg-[#FFCA28] text-[#121212] font-bold text-sm tracking-[0.06em] uppercase hover:bg-[#FF9F1C] transition-colors cursor-pointer"
              >
                <span>Open Chapter 01</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          )}
        </div>

        <div className="border-t border-[#F0EDE5]/15 pt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#F0EDE5]/55">
          <span>{config.location}</span>
          <a
            href={config.agency.website}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#FFCA28] underline underline-offset-4 py-1"
          >
            www.rexmedia.ae
          </a>
        </div>
      </div>
    </section>
  );
};

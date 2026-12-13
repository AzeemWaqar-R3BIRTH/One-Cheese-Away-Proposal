import React, { useEffect, useState } from 'react';
import { Menu, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { CHAPTERS, ProposalClientConfig } from '../../config/proposals';
import { soundManager, SoundPreferences } from '../../audio/SoundManager';

import { REX_LOGO_URL } from '../brand/RexDinosaurMark';

interface ChapterNavProps {
  config: ProposalClientConfig;
  activeChapterId: string;
  scrollProgressPct: number;
  discoveredEggsCount: number;
  totalEggsCount: number;
  onNavigateChapter: (id: string) => void;
  onRestartExperience: () => void;
}

export const ChapterNav: React.FC<ChapterNavProps> = ({
  config,
  activeChapterId,
  scrollProgressPct,
  discoveredEggsCount,
  totalEggsCount,
  onNavigateChapter,
  onRestartExperience,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundPrefs, setSoundPrefs] = useState<SoundPreferences>(() =>
    soundManager.getPrefs(),
  );

  useEffect(() => {
    return soundManager.subscribe(setSoundPrefs);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const currentChapter =
    CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    soundManager.playTransition();
    onNavigateChapter(id);
  };

  return (
    <>
      {/* Compact Sticky Top Bar (Single Row, <= 56px tall) */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#121212]/95 border-b border-[#F0EDE5]/15 text-[#F0EDE5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Title + Mobile/Tablet Current Chapter */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => jumpTo('ch-01')}
              className="inline-flex items-center gap-2 font-display text-lg sm:text-xl tracking-wide text-[#FFF4DE] hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
            >
              <img
                src={REX_LOGO_URL}
                alt="Rex Media logo"
                className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
              />
              <span>REX UNFOLD</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="hidden md:inline-flex lg:hidden items-center px-2.5 py-1 bg-[#1C1C1C] border border-[#F0EDE5]/15 font-mono text-[11px] uppercase tracking-[0.1em] text-[#FFCA28] whitespace-nowrap truncate max-w-[185px] cursor-pointer"
            >
              CH {currentChapter.number} · {currentChapter.shortTitle}
            </button>
          </div>

          {/* Zone 2: Concise Single-Line Chapter Navigation on Desktop */}
          <nav
            aria-label="Primary proposal shortcuts"
            className="hidden lg:flex items-center gap-6 text-xs font-mono uppercase tracking-[0.12em] text-[#F0EDE5]/75"
          >
            <span className="text-[#FFCA28] whitespace-nowrap shrink-0">
              CH {currentChapter.number} / 08 · {currentChapter.shortTitle}
            </span>
            <button
              type="button"
              onClick={() => jumpTo('ch-03')}
              className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
            >
              5 Rivals
            </button>
            <button
              type="button"
              onClick={() => jumpTo('ch-04')}
              className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
            >
              3D Stack
            </button>
            <button
              type="button"
              onClick={() => jumpTo('ch-05')}
              className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
            >
              Search &amp; Web
            </button>
            <button
              type="button"
              onClick={() => jumpTo('ch-08')}
              className="hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5"
            >
              Investment
            </button>
          </nav>

          {/* Zone 3: Sound Quick Toggle + Index Drawer + Primary Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              aria-label={soundPrefs.enabled ? 'Mute audio' : 'Enable audio'}
              onClick={() => soundManager.toggleMute()}
              className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/20 text-[#F0EDE5] hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors cursor-pointer"
            >
              {soundPrefs.enabled ? (
                <Volume2 className="w-4 h-4 text-[#FFCA28]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              aria-label="Open chapter index and audio controls"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-2.5 sm:px-3 min-h-[40px] border border-[#F0EDE5]/20 text-xs font-mono uppercase tracking-wider hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span className="sm:hidden">Menu</span>
              <span className="hidden sm:inline">8 Chapters</span>
            </button>

            <button
              type="button"
              onClick={() => jumpTo('ch-08')}
              className="hidden sm:inline-flex items-center px-3.5 md:px-4 min-h-[40px] bg-[#FFCA28] text-[#121212] text-xs font-bold uppercase tracking-wider hover:bg-[#FF9F1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Claim Growth Plan
            </button>
          </div>
        </div>

        {/* Hairline Reading Progress Bar */}
        <div className="w-full h-0.5 bg-[#F0EDE5]/10">
          <div
            className="h-full bg-[#FFCA28] transition-[width] duration-150"
            style={{ width: `${scrollProgressPct}%` }}
          />
        </div>
      </header>

      {/* Slide-Over Chapter Index & Sound Studio Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chapter Index and Sound Controls"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/75"
        >
          <div className="w-full max-w-md bg-[#121212] text-[#F0EDE5] border-l border-[#F0EDE5]/15 h-full flex flex-col justify-between overflow-y-auto p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#F0EDE5]/15 pb-4 mb-5">
                <div className="min-w-0 pr-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFCA28] truncate">
                    {config.clientName} · {config.proposalName}
                  </p>
                  <p className="font-mono text-xs text-[#F0EDE5]/65 mt-0.5 tabular-nums">
                    Reading Progress: {scrollProgressPct}% · Discoveries: {discoveredEggsCount}/{totalEggsCount}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close chapter drawer"
                  onClick={() => setDrawerOpen(false)}
                  className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/20 hover:border-[#FFCA28] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sound Controls Panel */}
              <div className="bg-[#181818] border border-[#F0EDE5]/15 p-4 mb-6 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono uppercase tracking-wider text-[#FFCA28]">
                    Audio Controls
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => soundManager.toggleMusicPaused()}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[36px] border border-[#F0EDE5]/20 hover:border-[#FFCA28] cursor-pointer"
                    >
                      {soundPrefs.musicPaused ? (
                        <>
                          <Play className="w-3 h-3" />
                          <span>Resume Music</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3 h-3" />
                          <span>Pause Music</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => soundManager.toggleMute()}
                      className="px-3 min-h-[36px] bg-[#FFCA28] text-[#121212] font-semibold cursor-pointer"
                    >
                      {soundPrefs.enabled ? 'Mute All' : 'Unmute'}
                    </button>
                  </div>
                </div>

                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#F0EDE5]/70 mb-1">
                    <span>Sound Effects Volume</span>
                    <span className="tabular-nums">{Math.round(soundPrefs.sfxVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundPrefs.sfxVolume * 100)}
                    onChange={(e) => soundManager.setSfxVolume(Number(e.target.value) / 100)}
                    className="w-full accent-[#FFCA28]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between font-mono text-[11px] text-[#F0EDE5]/70 mb-1">
                    <span>Ambient Music Volume</span>
                    <span className="tabular-nums">{Math.round(soundPrefs.musicVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundPrefs.musicVolume * 100)}
                    onChange={(e) => soundManager.setMusicVolume(Number(e.target.value) / 100)}
                    className="w-full accent-[#FFCA28]"
                  />
                </label>
              </div>

              {/* 10 Consolidated Chapters List */}
              <div className="space-y-1">
                {CHAPTERS.map((ch) => {
                  const isCurrent = ch.id === activeChapterId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpTo(ch.id)}
                      className={`w-full px-3 min-h-[40px] py-2 text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#FFCA28] text-[#121212] font-bold'
                          : 'hover:bg-[#1D1D1D] text-[#F0EDE5]/85'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-mono mr-2.5 opacity-70 tabular-nums">
                          {ch.number}
                        </span>
                        {ch.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 mt-6 border-t border-[#F0EDE5]/15 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onRestartExperience();
                }}
                className="inline-flex items-center gap-2 min-h-[40px] px-2 font-mono text-xs uppercase tracking-wider text-[#F0EDE5]/75 hover:text-[#FFCA28] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart Intro</span>
              </button>
              <button
                type="button"
                onClick={() => jumpTo('ch-08')}
                className="px-4 min-h-[40px] bg-[#004643] text-[#F0EDE5] font-mono text-xs uppercase tracking-wider hover:bg-[#005a56] cursor-pointer"
              >
                Order Your Growth
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

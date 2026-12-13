import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { DistributionNetworkScene } from '../../three/DistributionNetworkScene';
import { LazySceneViewport } from '../../three/LazySceneViewport';
import { soundManager } from '../../audio/SoundManager';
import { trackProposalEvent } from '../../utils/analytics';

interface Chapter05CreativeBlitzProps {
  config: ProposalClientConfig;
  onUnlockCheesePullEgg: () => void;
}

type StudioTab = 'storyboards' | 'brand-face' | 'distribution' | 'portfolio';

const PLATFORMS = [
  {
    name: 'Instagram',
    role: 'Primary Brand Showcase & Local Discovery',
    adaptation: 'Reels with crisp cover frames, carousel statics, Story stickers, and Maskan geo-tags.',
    cadence: '8 reels + 12 static adaptations / month',
  },
  {
    name: 'Facebook',
    role: 'Karachi Community & Family Reach',
    adaptation: 'Native feeds paired with clickable website order links and Gulshan neighborhood sharing.',
    cadence: '8 video placements + static cross-posts',
  },
  {
    name: 'TikTok',
    role: 'Organic Reach & Campus Cravings',
    adaptation: 'Faster 1-second hook cuts, native captions, and punchy audio cuts built for shares.',
    cadence: '8 platform-tuned vertical cuts',
  },
  {
    name: 'YouTube Shorts',
    role: 'Searchable Video Indexing',
    adaptation: 'Keyword-rich titles ("Best cheeseburger in Gulshan Karachi") for evergreen discovery.',
    cadence: '8 search-indexed Shorts placements',
  },
];

const PORTFOLIO_ITEMS = [
  {
    id: 'port-1',
    title: 'Studio Smash Cheeseburger Macro',
    category: 'Food Photography',
    origin: 'Concept Visual',
    caption: 'High-contrast lighting engineered to make melted cheddar pop on mobile screens.',
    image: '/src/assets/images/hero_smash_cheeseburger_1797087715650.jpg',
  },
  {
    id: 'port-2',
    title: 'Molten Cheese Pull Vertical Cut',
    category: 'Vertical Reels',
    origin: 'Concept Visual',
    caption: '9:16 macro motion framing designed for 3-second thumb-stop retention across all feeds.',
    image: '/src/assets/images/concept_cheese_pull_1797087715395.jpg',
  },
  {
    id: 'port-3',
    title: 'Commercial Food Production Set',
    category: 'Food Videography',
    origin: 'Rex Media Direction',
    caption: 'Planned single-day production workflow capturing stills, reels, and packaging together.',
    image: '/src/assets/images/portfolio_studio_table_1797087716463.jpg',
  },
  {
    id: 'port-4',
    title: 'Flat-Top Grill Craft Documentary',
    category: 'Commercials',
    origin: 'Concept Visual',
    caption: 'Authentic sear and kitchen transparency showcasing fresh prep care.',
    image: '/src/assets/images/concept_kitchen_craft_1797087718651.jpg',
  },
  {
    id: 'port-5',
    title: 'Late-Night Urban Craving Frame',
    category: 'Branding & Web',
    origin: 'Concept Visual',
    caption: 'Moody evening color grading tailored for high-intent night ordering campaigns.',
    image: '/src/assets/images/concept_midnight_craving_1797087715275.jpg',
  },
  {
    id: 'port-6',
    title: 'Tabletop Social Dining Culture',
    category: 'Food Photography',
    origin: 'Team Prior Experience Slot',
    caption: 'Editorial dining atmosphere slot—replaceable with live client shoot reels.',
    image: '/src/assets/images/karachi_food_culture_1797087717983.jpg',
  },
];

export const Chapter05CreativeBlitz: React.FC<Chapter05CreativeBlitzProps> = ({
  config,
  onUnlockCheesePullEgg,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('storyboards');

  // Storyboard state
  const [activeConceptId, setActiveConceptId] = useState(config.campaignConcepts[0].id);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [pullStretch, setPullStretch] = useState(24);
  const [pullUnlocked, setPullUnlocked] = useState(false);
  const dragOriginRef = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  // Brand face state
  const [selectedSeriesId, setSelectedSeriesId] = useState(config.brandFaceSeries[0].id);

  // Distribution state
  const [activePlatformIdx, setActivePlatformIdx] = useState(0);

  // Portfolio modal state
  const [modalItem, setModalItem] = useState<(typeof PORTFOLIO_ITEMS)[number] | null>(null);

  useEffect(() => {
    if (!modalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalItem]);

  const activeConcept =
    config.campaignConcepts.find((c) => c.id === activeConceptId) ?? config.campaignConcepts[0];
  const activeSeries =
    config.brandFaceSeries.find((s) => s.id === selectedSeriesId) ?? config.brandFaceSeries[0];
  const activePlatform = PLATFORMS[activePlatformIdx];

  const pullPct = Math.round(((pullStretch - 24) / (140 - 24)) * 100);

  const handlePullMove = (clientY: number) => {
    if (dragOriginRef.current === null) return;
    const delta = Math.max(24, Math.min(140, clientY - dragOriginRef.current + 24));
    setPullStretch(delta);
    if (delta > 88 && !pullUnlocked) {
      setPullUnlocked(true);
      soundManager.playConfirm();
      onUnlockCheesePullEgg();
    }
  };

  const triggerFullStretch = () => {
    setPullStretch(140);
    if (!pullUnlocked) {
      setPullUnlocked(true);
      soundManager.playSizzle();
      soundManager.playConfirm();
      onUnlockCheesePullEgg();
    } else {
      setPullStretch(24);
      setPullUnlocked(false);
    }
  };

  return (
    <section
      id="ch-05"
      aria-label="Chapter 05: Craving Production and 4-Platform Blitz"
      className="bg-[#004643] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/15 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
              Chapter 05 of 10 · Craving Production &amp; 4-Platform Blitz
            </p>
            <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#F0EDE5]">
              ONE SHOOT. 32 VIDEO PLACEMENTS. ZERO EXTRA EFFORT.
            </h2>
            <p className="text-sm sm:text-base text-[#F0EDE5]/85 mt-3 leading-relaxed">
              Phone-shot clips won&apos;t beat Burger Lab or Delizia in crowded feeds. One planned shoot produces <strong>8 edited reels + 12 static creatives</strong> adapted across Instagram, Facebook, TikTok, and YouTube Shorts—giving you cinema-grade craving hooks without pulling you out of your kitchen.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 bg-[#003331] border border-[#F0EDE5]/20 p-4 shrink-0">
            <div>
              <p className="font-display text-2xl sm:text-3xl text-[#FFCA28] tabular-nums">8</p>
              <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/70">Original Reels</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl text-[#F0EDE5] tabular-nums">12</p>
              <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/70">Statics</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl text-[#FF9F1C] tabular-nums">Up to 32</p>
              <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/70">Placements</p>
            </div>
          </div>
        </div>

        {/* Studio Mode Tabs */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2 mb-8">
          {(
            [
              { id: 'storyboards', label: '01 · Hook & Reel Storyboards' },
              { id: 'distribution', label: '02 · 4-Platform 3D Engine' },
              { id: 'brand-face', label: '03 · Human Brand Face' },
              { id: 'portfolio', label: '04 · Visual Craft Gallery' },
            ] as { id: StudioTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundManager.playConfirm();
                setActiveTab(tab.id);
              }}
              className={`px-4 min-h-[44px] font-mono text-xs uppercase tracking-wider transition-colors text-left sm:text-center sm:whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#FFCA28] text-[#121212] font-bold'
                  : 'bg-[#003331] text-[#F0EDE5]/85 border border-[#F0EDE5]/20 hover:border-[#FFCA28]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Production Storyboards + Drag Cheese Pull */}
        {activeTab === 'storyboards' && (
          <div className="bg-[#0E0E0E] border border-[#F0EDE5]/15 p-5 sm:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#FFCA28]">
                Sensory Reel Concepts · Built to Stop Thumbs in Frame One
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Scroll campaign concepts left"
                  onClick={() => {
                    soundManager.playConfirm();
                    stripRef.current?.scrollBy({ left: -280, behavior: 'smooth' });
                  }}
                  className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/25 hover:border-[#FFCA28] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll campaign concepts right"
                  onClick={() => {
                    soundManager.playConfirm();
                    stripRef.current?.scrollBy({ left: 280, behavior: 'smooth' });
                  }}
                  className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/25 hover:border-[#FFCA28] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={stripRef}
              className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory"
            >
              {config.campaignConcepts.map((concept, idx) => {
                const isSelected = concept.id === activeConceptId;
                const isPlaying = playingId === concept.id;
                return (
                  <div
                    key={concept.id}
                    data-cursor="PLAY"
                    className={`snap-start shrink-0 w-[240px] sm:w-[270px] border transition-colors ${
                      isSelected ? 'border-[#FFCA28] bg-[#1A1A1A]' : 'border-[#F0EDE5]/15 bg-[#141414]'
                    }`}
                  >
                    <div className="relative aspect-[9/13] overflow-hidden bg-[#121212]">
                      <img
                        src={concept.image}
                        alt={concept.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          isPlaying ? 'scale-110' : 'scale-100'
                        }`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
                      />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase bg-black/75 text-[#FFCA28] px-2 py-1">
                          Concept 0{idx + 1}
                        </span>
                        <button
                          type="button"
                          aria-label={isPlaying ? `Pause ${concept.title}` : `Play ${concept.title}`}
                          onClick={() => {
                            soundManager.playSizzle();
                            setPlayingId(isPlaying ? null : concept.id);
                          }}
                          className="w-10 h-10 flex items-center justify-center bg-[#FFCA28] text-[#121212] cursor-pointer"
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <h3 className="font-display text-2xl text-[#FFF4DE]">{concept.title}</h3>
                      </div>
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#F0EDE5]/70 truncate">
                        {concept.subtitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playConfirm();
                          setActiveConceptId(concept.id);
                        }}
                        className={`px-3 min-h-[36px] font-mono text-[11px] uppercase shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFCA28] text-[#121212] font-bold'
                            : 'border border-[#F0EDE5]/25 text-[#F0EDE5]'
                        }`}
                      >
                        {isSelected ? 'Active' : 'Inspect'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-[#F0EDE5]/15 pt-6">
              <div className="lg:col-span-4 space-y-4">
                <h3 className="font-display text-3xl text-[#FFF4DE]">{activeConcept.title}</h3>
                <p className="font-mono text-xs text-[#F0EDE5]/65">{activeConcept.imageSourceLabel}</p>

                <div className="pt-3 border-t border-[#F0EDE5]/15 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF9F1C]">
                      Interactive Cheese Pull · {pullPct}% Melt
                    </p>
                    <button
                      type="button"
                      onClick={triggerFullStretch}
                      className="px-2.5 py-1 border border-[#FFCA28]/50 text-[#FFCA28] font-mono text-[10px] uppercase tracking-wider hover:bg-[#FFCA28] hover:text-[#121212] transition-colors cursor-pointer"
                    >
                      {pullUnlocked ? 'Reset Melt' : 'Pull Full Cheese'}
                    </button>
                  </div>
                  <div
                    data-cursor="DRAG"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragOriginRef.current = e.clientY;
                    }}
                    onPointerMove={(e) => handlePullMove(e.clientY)}
                    onPointerUp={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      dragOriginRef.current = null;
                    }}
                    onPointerCancel={() => {
                      dragOriginRef.current = null;
                    }}
                    className="select-none touch-none border border-[#FFCA28]/35 bg-[#121212] p-4 flex flex-col items-center cursor-ns-resize"
                  >
                    <div className="w-32 h-3.5 bg-[#D9872B] rounded-t-sm" />
                    <div
                      className="w-24 bg-gradient-to-b from-[#FFCA28] via-[#FFD54F] to-[#FF9F1C] transition-[height] duration-100 relative overflow-hidden"
                      style={{ height: `${pullStretch}px` }}
                    >
                      <div className="w-full h-full opacity-35 bg-[repeating-linear-gradient(90deg,transparent,transparent_10px,rgba(255,255,255,0.45)_10px,rgba(255,255,255,0.45)_12px)]" />
                    </div>
                    <div className="w-32 h-3.5 bg-[#3B1F14] rounded-b-sm" />
                    <span className="font-mono text-[10px] text-[#FFCA28] mt-2.5 text-center">
                      {pullUnlocked
                        ? 'MAX CHEESE PULL UNLOCKED · REX MEDIA HOOK TRIGGERED'
                        : 'Drag cheese downward or tap "Pull Full Cheese"'}
                    </span>
                  </div>

                  {(pullUnlocked || pullStretch >= 65) && (
                    <div className="p-3.5 bg-[#004643]/55 border border-[#FFCA28]/60 space-y-2 text-xs">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFCA28] font-bold">
                        Rex Media × One Cheese Away · The 0.4s Melt Rule
                      </p>
                      <p className="text-[#FFF4DE] leading-relaxed">
                        That stretch right there stops Gulshan scrollers before frame two. Rex Media films macro 60fps cheddar pulls under warm rim lighting on Shoot #1 so One Cheese Away captures evening cravings before Burger Lab or OPTP enters the feed.
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
                        <span className="px-2 py-0.5 bg-[#121212] text-[#FFCA28] border border-[#FFCA28]/30">
                          0.4s Thumb-Stop Hook
                        </span>
                        <span className="px-2 py-0.5 bg-[#121212] text-[#F0EDE5] border border-[#F0EDE5]/20">
                          4-Platform Cutdowns
                        </span>
                        <span className="px-2 py-0.5 bg-[#121212] text-[#4ade80] border border-[#4ade80]/30">
                          Direct Order CTA
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-[#141414] border border-[#F0EDE5]/10">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">01. Opening Hook</p>
                  <p className="text-[#F0EDE5]/85 leading-relaxed">{activeConcept.openingHook}</p>
                </div>
                <div className="p-4 bg-[#141414] border border-[#F0EDE5]/10">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">02. Sound &amp; Visual</p>
                  <p className="text-[#F0EDE5]/85 leading-relaxed">{activeConcept.visualDirection}</p>
                </div>
                <div className="p-4 bg-[#141414] border border-[#F0EDE5]/10">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">03. Storytelling</p>
                  <p className="text-[#F0EDE5]/85 leading-relaxed">{activeConcept.storytelling}</p>
                </div>
                <div className="p-4 bg-[#004643]/40 border border-[#004643]">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">04. Commercial Objective</p>
                  <p className="text-[#F0EDE5] leading-relaxed">{activeConcept.marketingObjective}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 3D Distribution Engine */}
        {activeTab === 'distribution' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#003331] border border-[#F0EDE5]/20 p-5 sm:p-8 items-center">
            <div className="lg:col-span-6 h-[320px] sm:h-[390px] border border-[#F0EDE5]/20 bg-[#002624]">
              <LazySceneViewport fallbackLabel="Loading 3D Distribution Network...">
                <DistributionNetworkScene activePlatformIndex={activePlatformIdx} />
              </LazySceneViewport>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map((p, idx) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      soundManager.playConfirm();
                      setActivePlatformIdx(idx);
                    }}
                    className={`px-4 min-h-[42px] text-left font-mono text-xs uppercase tracking-wider cursor-pointer ${
                      activePlatformIdx === idx
                        ? 'bg-[#FFCA28] text-[#121212] font-bold'
                        : 'bg-[#004643] text-[#F0EDE5]/85 border border-[#F0EDE5]/15'
                    }`}
                  >
                    0{idx + 1}. {p.name}
                  </button>
                ))}
              </div>
              <div className="bg-[#002826] border border-[#F0EDE5]/15 p-5 space-y-3">
                <p className="font-mono text-xs uppercase text-[#FFCA28]">{activePlatform.name}</p>
                <h3 className="font-display text-3xl text-[#FFF4DE]">{activePlatform.role}</h3>
                <p className="text-sm text-[#F0EDE5]/85 leading-relaxed">{activePlatform.adaptation}</p>
                <p className="font-mono text-xs text-[#FF9F1C]">{activePlatform.cadence}</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Give the Brand a Face */}
        {activeTab === 'brand-face' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#F0EDE5] text-[#121212] border-2 border-[#121212] p-5 sm:p-8">
            <div className="lg:col-span-5 relative aspect-[4/3] lg:min-h-[380px] overflow-hidden bg-[#121212]">
              <img
                src={activeSeries.image}
                alt={activeSeries.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 text-[#F0EDE5]">
                <p className="font-mono text-xs uppercase text-[#FFCA28]">{activeSeries.format}</p>
                <h3 className="font-display text-3xl mt-1">{activeSeries.title}</h3>
                <p className="text-xs sm:text-sm text-[#F0EDE5]/85 mt-1">{activeSeries.premise}</p>
              </div>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {config.brandFaceSeries.map((series, idx) => (
                <button
                  key={series.id}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    setSelectedSeriesId(series.id);
                  }}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    series.id === activeSeries.id
                      ? 'bg-[#121212] text-[#F0EDE5] border-[#121212]'
                      : 'bg-white text-[#121212] border-[#121212]/15 hover:border-[#004643]'
                  }`}
                >
                  <p className="font-mono text-[10px] uppercase text-[#FF9F1C]">
                    Series 0{idx + 1} · {series.format}
                  </p>
                  <h4 className="font-display text-2xl mt-1">{series.title}</h4>
                  <p className="text-xs opacity-80 mt-2">{series.premise}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Portfolio Visual Craft Showcase */}
        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PORTFOLIO_ITEMS.map((item) => (
              <div
                key={item.id}
                className="border border-[#F0EDE5]/15 bg-[#121212] flex flex-col justify-between overflow-hidden"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Fullscreen view ${item.title}`}
                    onClick={() => {
                      soundManager.playConfirm();
                      setModalItem(item);
                      trackProposalEvent({ type: 'portfolio_view', itemId: item.id });
                    }}
                    className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-black/80 text-[#F0EDE5] border border-[#F0EDE5]/30 hover:border-[#FFCA28] cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28]">
                    {item.origin} · {item.category}
                  </p>
                  <h3 className="font-display text-2xl text-[#FFF4DE]">{item.title}</h3>
                  <p className="text-xs text-[#F0EDE5]/75 leading-relaxed">{item.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalItem.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalItem(null);
          }}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 sm:p-6"
        >
          <div className="max-w-4xl w-full bg-[#151515] border border-[#FFCA28]/40 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0EDE5]/15">
              <div>
                <span className="font-mono text-[11px] uppercase text-[#FFCA28]">
                  {modalItem.origin} · {modalItem.category}
                </span>
                <h3 className="font-display text-2xl text-[#FFF4DE]">{modalItem.title}</h3>
              </div>
              <button
                type="button"
                aria-label="Close fullscreen preview"
                onClick={() => setModalItem(null)}
                className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/25 text-[#F0EDE5] hover:border-[#FFCA28] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <img
                src={modalItem.image}
                alt={modalItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-5 py-4 text-sm text-[#F0EDE5]/85">{modalItem.caption}</div>
          </div>
        </div>
      )}
    </section>
  );
};

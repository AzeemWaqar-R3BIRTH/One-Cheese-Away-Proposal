import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { ReviewTableScene } from '../../three/ReviewTableScene';
import { SmartphoneMockupScene } from '../../three/SmartphoneMockupScene';
import { LazySceneViewport } from '../../three/LazySceneViewport';
import { soundManager } from '../../audio/SoundManager';
import { ProposalClientConfig } from '../../config/proposals';

interface Chapter07SearchReviewsWebProps {
  config: ProposalClientConfig;
}

const QUERIES = [
  'Best burgers near Maskan.',
  'Best cheeseburgers in Gulshan.',
  'Burger restaurants open now near me.',
  'Smash burger recommendation in Karachi.',
];

const CHANNELS = [
  {
    id: 'google-search',
    name: 'Google Search & SEO',
    items: ['Maskan & Gulshan local keywords', 'Fast mobile landing structure', 'Restaurant Schema markup'],
    intent: 'Captures diners searching right before choosing between you and OPTP or Burger Lab.',
  },
  {
    id: 'google-maps',
    name: 'Google Business Profile',
    items: ['Verified pin, live hours & direct order link', 'Review QR cards on tables', 'Active owner review replies'],
    intent: 'Wins high intent "near me" map taps with zero per click ad spend.',
  },
  {
    id: 'ai-search',
    name: 'AI & Voice Discovery',
    items: ['Clear menu entity metadata', 'Neighborhood cuisine signals', 'Strong recent review sentiment'],
    intent: 'Trains AI search assistants to name One Cheese Away for Karachi burger prompts.',
  },
];

export const Chapter07SearchReviewsWeb: React.FC<Chapter07SearchReviewsWebProps> = ({
  config,
}) => {
  const [queryIdx, setQueryIdx] = useState(0);
  const [activeChannelId, setActiveChannelId] = useState('google-search');
  const [sliderPct, setSliderPct] = useState(55);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setQueryIdx((q) => (q + 1) % QUERIES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  const currentChannel =
    CHANNELS.find((c) => c.id === activeChannelId) ?? CHANNELS[0];

  return (
    <section
      id="ch-05"
      aria-label="Chapter 05: Search, Google Reviews and Website"
      className="bg-[#F0EDE5] text-[#121212] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#121212]/15"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Header & Animated Query Bar */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-3">
                Chapter 05 of 08 · Search, Reputation &amp; Direct Storefront
              </p>
              <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#121212]">
                WIN THE SEARCH BEFORE THEY PICK A RIVAL.
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm md:text-base text-[#121212]/80 leading-relaxed">
              Every night hungry locals type &ldquo;best burgers near Maskan&rdquo; and hand their money to whoever holds the cleanest Google Maps listing, freshest reviews, and fastest 2 tap checkout.
            </div>
          </div>

          {/* Verified Local Footprint & Public Review Baseline */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white border-2 border-[#121212] p-4 sm:p-5 text-xs">
            <div className="p-3 bg-[#FAF8F4] border border-[#121212]/10">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#004643] font-bold">
                Verified Branch Pin
              </p>
              <p className="font-semibold text-[#121212] mt-1 leading-snug">
                {config.storeProfile.address}
              </p>
              <p className="font-mono text-[11px] text-[#121212]/65 mt-1">
                {config.storeProfile.storePhone}
              </p>
            </div>
            <div className="p-3 bg-[#FAF8F4] border border-[#121212]/10">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#004643] font-bold">
                Verified Ratings Baseline
              </p>
              <p className="font-display text-2xl text-[#121212] mt-1">
                {config.storeProfile.googleMapsRating}
              </p>
              <p className="font-mono text-[11px] text-[#121212]/70 mt-0.5">
                Foodpanda: {config.storeProfile.foodpandaRating}
              </p>
            </div>
            <div className="p-3 bg-[#FAF8F4] border border-[#121212]/10">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#004643] font-bold">
                Ticket &amp; Late Night Window
              </p>
              <p className="font-display text-2xl text-[#121212] mt-1">
                {config.storeProfile.pricePerPersonPkr}
              </p>
              <p className="font-mono text-[11px] text-[#121212]/70 mt-0.5">
                {config.storeProfile.operatingHoursNote}
              </p>
            </div>
            <div className="p-3 bg-[#004643] text-[#F0EDE5]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#FFCA28] font-bold">
                Public Review Insight
              </p>
              <p className="mt-1 leading-relaxed text-[#FFF4DE]/95">
                <strong>Love:</strong> {config.storeProfile.publicReviewStrengths}
              </p>
              <p className="mt-1 leading-relaxed text-[#F0EDE5]/80">
                <strong>Fix:</strong> {config.storeProfile.publicReviewGaps}
              </p>
            </div>
          </div>

          <div className="bg-[#121212] text-[#FFF4DE] p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <Search className="w-5 h-5 text-[#FFCA28] shrink-0" />
              <p className="font-display text-2xl md:text-3xl tracking-tight">
                &ldquo;{QUERIES[queryIdx]}&rdquo;
              </p>
            </div>
            <div className="flex gap-2">
              {QUERIES.map((q, idx) => (
                <button
                  key={q}
                  type="button"
                  aria-label={`Preview search query ${idx + 1}`}
                  onClick={() => {
                    soundManager.playConfirm();
                    setQueryIdx(idx);
                  }}
                  className={`w-10 h-10 font-mono text-xs tabular-nums cursor-pointer ${
                    queryIdx === idx
                      ? 'bg-[#FFCA28] text-[#121212] font-bold'
                      : 'bg-white/10 text-[#F0EDE5]/70 hover:text-[#FFCA28]'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              {CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    setActiveChannelId(ch.id);
                  }}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    activeChannelId === ch.id
                      ? 'bg-[#004643] text-[#F0EDE5] border-[#004643]'
                      : 'bg-white text-[#121212] border-[#121212]/15 hover:border-[#004643]'
                  }`}
                >
                  <p className="font-mono text-[10px] uppercase opacity-75">Discovery Channel</p>
                  <h3 className="font-display text-2xl mt-0.5">{ch.name}</h3>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 bg-white border border-[#121212]/15 p-6 flex flex-col justify-between gap-4">
              <div>
                <h4 className="font-display text-3xl text-[#121212] mb-3">
                  {currentChannel.name}
                </h4>
                <ul className="space-y-2 border-y border-[#121212]/15 py-4 text-sm">
                  {currentChannel.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#004643] mt-0.5">→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-[#121212]/85 mt-4">
                  <strong>Commercial Payoff:</strong> {currentChannel.intent}
                </p>
              </div>
              <p className="font-mono text-[11px] text-[#121212]/60">
                Note: Search &amp; AI platforms evolve continuously; Rex Media executes proven best practices without guaranteeing fixed rankings.
              </p>
            </div>
          </div>
        </div>

        {/* 3D Review Table & 3D Website Storefront Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: 3D QR Review Table */}
          <div className="lg:col-span-5 bg-[#121212] text-[#F0EDE5] border border-[#121212] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFCA28]">
                In Store Reputation Loop
              </p>
              <h3 className="font-display text-3xl text-[#FFF4DE] mt-1">
                TURN HAPPY TABLES INTO 5 STAR PROOF
              </h3>
              <p className="text-xs sm:text-sm text-[#F0EDE5]/80 mt-2 leading-relaxed">
                Every dining shift leaves happy customers silent online. Brass and acrylic table QR touchpoints plus attentive reply care grow real Google trust effortlessly.
              </p>
            </div>

            <div className="h-[300px] sm:h-[340px] border border-[#F0EDE5]/15 bg-[#121212] relative">
              <LazySceneViewport fallbackLabel="Loading 3D Restaurant Table & QR Card...">
                <ReviewTableScene reviewUrl={config.storeProfile.googleMapsReviewUrl} />
              </LazySceneViewport>
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 font-mono text-[10px] text-[#F0EDE5]/75">
                <span className="pointer-events-none">Drag to rotate table card</span>
                <a
                  href={config.storeProfile.googleMapsReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FFCA28] hover:underline underline-offset-4"
                >
                  Open Live Google Reviews
                </a>
              </div>
            </div>
          </div>

          {/* Right: 3D Smartphone + Before/After Conversion Slider */}
          <div className="lg:col-span-7 bg-white border border-[#121212]/20 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-5 h-[280px] sm:h-[330px] border border-[#121212]/20 bg-[#161616] relative">
                <LazySceneViewport fallbackLabel="Loading 3D Smartphone Concept...">
                  <SmartphoneMockupScene />
                </LazySceneViewport>
                <span className="absolute bottom-2.5 left-3 font-mono text-[10px] text-[#F0EDE5]/75 pointer-events-none">
                  Drag 3D phone · Proposed UX
                </span>
              </div>

              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs uppercase text-[#004643] font-semibold">
                      Your Website Should Sell (Compare)
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#121212]/70">
                      {sliderPct}%
                    </span>
                  </div>

                  <div className="relative min-h-[300px] sm:min-h-[270px] border border-[#121212]/20 overflow-hidden select-none mb-3">
                    <div className="absolute inset-0 bg-[#121212] text-[#F0EDE5] p-4 flex flex-col justify-between gap-2">
                      <div className="flex justify-between items-center text-[11px] font-mono">
                        <span className="text-[#FFCA28]">AFTER · 2 TAP CHECKOUT</span>
                        <span className="text-[#4ade80]">Direct Orders Up</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-xs">
                        <div className="p-2.5 bg-white/5 border border-[#FFCA28]/30">
                          <p className="font-semibold text-[#FFCA28]">Best Sellers Pinned Top</p>
                          <p className="opacity-80">Double combos &amp; order CTA visible immediately.</p>
                        </div>
                        <div className="p-2.5 bg-white/5 border border-[#FFCA28]/30">
                          <p className="font-semibold text-[#FFCA28]">Maskan One Tap Maps</p>
                          <p className="opacity-80">Hours &amp; directions clear with zero staff DM clutter.</p>
                        </div>
                      </div>
                    </div>

                    <div
                      className="absolute inset-0 bg-[#E4E0D5] text-[#121212] p-4 flex flex-col justify-between gap-2 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
                    >
                      <div className="flex justify-between items-center text-[11px] font-mono">
                        <span className="text-[#121212]/75">BEFORE · FRICTION</span>
                        <span className="text-[#991b1b]">Cart Drop Off</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-xs max-w-xs">
                        <div className="p-2.5 bg-white/75 border border-[#121212]/15">
                          <p className="font-semibold">Buried Menu Links</p>
                          <p className="opacity-75">Hungry mobile visitors abandon slow pages.</p>
                        </div>
                        <div className="p-2.5 bg-white/75 border border-[#121212]/15">
                          <p className="font-semibold">Repetitive DM Replies</p>
                          <p className="opacity-75">Counter team answers hours &amp; prices manually.</p>
                        </div>
                      </div>
                    </div>

                    <div
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#FFCA28]"
                      style={{ left: `${sliderPct}%` }}
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="sr-only">Slide to compare before and after website UX</span>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={sliderPct}
                    onChange={(e) => setSliderPct(Number(e.target.value))}
                    className="w-full accent-[#004643]"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

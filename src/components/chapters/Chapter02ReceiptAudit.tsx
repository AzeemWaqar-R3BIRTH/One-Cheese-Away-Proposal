import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Eye, Printer, RotateCcw, Sparkles } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { soundManager } from '../../audio/SoundManager';

interface Chapter02ReceiptAuditProps {
  config: ProposalClientConfig;
  onUnlockPrinterEgg: () => void;
  onUnlockCheeseSliceEgg: () => void;
}

const REEL_INSIGHTS = [
  'Opening announcement momentum shows local hype transfers fast when paired with clear branch hooks.',
  'Extreme macro food proximity triggers immediate appetite in frame one with zero presenter friction.',
  'In car social dining captures Karachi night hangout culture and is easy to replicate as a recurring series.',
  'Menu variety pacing keeps viewers watching through multiple price points and meal options.',
  'Creator led storytelling adds peer credibility that brand captions alone cannot achieve.',
  'Hero single burger focus converts best when closing with a direct website ordering cue.',
  'Crisp product cuts hold viewer retention when the signature cheese melt leads the first two seconds.',
  'Brand identity recognition shines brightest when paired with live sizzling kitchen context.',
];

export const Chapter02ReceiptAudit: React.FC<Chapter02ReceiptAuditProps> = ({
  config,
  onUnlockPrinterEgg,
  onUnlockCheeseSliceEgg,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [unrollPct, setUnrollPct] = useState(40);
  const [selectedReelIdx, setSelectedReelIdx] = useState<number>(0);
  const [printerBonusOpen, setPrinterBonusOpen] = useState(false);
  const lastSoundStepRef = useRef(0);

  // Scratch foil state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scratchPct, setScratchPct] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [expandedOppId, setExpandedOppId] = useState<string>(config.opportunities[0].id);
  const [cheeseEggUnlocked, setCheeseEggUnlocked] = useState(false);
  const isDrawingRef = useRef(false);
  const strokeCounterRef = useRef(0);

  const snap = config.instagramSnapshot;
  const maxDistCount = Math.max(...snap.distribution.map((d) => d.count));

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = (vh - rect.top) / (vh * 0.9);
      const clamped = Math.max(0.32, Math.min(1, raw));
      const pct = Math.round(clamped * 100);
      setUnrollPct(pct);

      const step = Math.floor(pct / 15);
      if (step !== lastSoundStepRef.current && pct > 35 && pct < 98) {
        lastSoundStepRef.current = step;
        soundManager.playReceiptTick();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const w = Math.max(300, container.clientWidth);
    const h = Math.max(320, container.clientHeight);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFCA28');
    grad.addColorStop(0.5, '#FFB300');
    grad.addColorStop(1, '#FF9F1C');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(18,18,18,0.08)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.fillStyle = '#121212';
    ctx.textAlign = 'center';
    const isNarrow = w < 480;
    ctx.font = isNarrow ? 'bold 18px Antonio, sans-serif' : 'bold 26px Antonio, sans-serif';
    ctx.fillText('SCRATCH TO EXPOSE WHERE ORDERS ARE LEAKING', w / 2, h / 2 - 10);
    ctx.font = isNarrow ? '11px monospace' : '13px monospace';
    ctx.fillText('Drag across cheese foil or click "Reveal All Insights"', w / 2, h / 2 + 18);
  }, []);

  useEffect(() => {
    paintFoil();
    const onResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [paintFoil, revealed]);

  const computeScratchProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const sampleStep = 16;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * sampleStep) {
      total += 1;
      if (data[i] < 128) cleared += 1;
    }
    const pct = total > 0 ? Math.round((cleared / total) * 100) : 0;
    setScratchPct(pct);
    if (pct >= 45) {
      setRevealed(true);
      setScratchPct(100);
      soundManager.playConfirm();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 38, 0, Math.PI * 2);
    ctx.fill();

    soundManager.playScratch();
    strokeCounterRef.current += 1;
    if (strokeCounterRef.current % 6 === 0) {
      computeScratchProgress();
    }
  };

  const handlePrinterClick = () => {
    soundManager.playReceiptTick();
    setPrinterBonusOpen((prev) => !prev);
    onUnlockPrinterEgg();
  };

  return (
    <section
      id="ch-02"
      ref={sectionRef}
      aria-label="Chapter 02: Brand Receipt and Revenue Leak"
      className="bg-[#004643] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/15"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Part 1: POS Thermal Receipt & Urgent Diagnostic */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
                Chapter 02 of 08 · Brand Receipt &amp; Revenue Leak
              </p>
              <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#F0EDE5] mb-4">
                170K PEAK PROVES DEMAND. 3,661 MEDIAN SHOWS THE LEAK.
              </h2>
              <p className="text-base text-[#F0EDE5]/85 leading-relaxed">
                31 out of your 69 sampled reels drop below 3,000 views, meaning for most of the month, hungry Gulshan diners never see One Cheese Away in their feed at all. While your kitchen sits ready, nearby competitors grab the impulse crave.
              </p>
            </div>

            <div className="border border-[#FFCA28]/50 bg-[#121212] p-5 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FF9F1C]">
                The Cost of Sporadic Posting
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#F0EDE5]/70">Average Reel Views*</p>
                  <p className="font-display text-4xl text-[#FFCA28] tabular-nums mt-1">
                    <AnimatedCounter value={snap.averageViews} />
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#F0EDE5]/70">Median Reel Views*</p>
                  <p className="font-display text-4xl text-[#f87171] tabular-nums mt-1">
                    <AnimatedCounter value={snap.medianViews} />
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#F0EDE5]/85 leading-relaxed">
                <strong>What Fixes This Fast:</strong> Locking one planned monthly production shoot (8 reels + 12 statics distributed across 4 platforms) turns lucky viral spikes into predictable weekly order flow.
              </p>
            </div>

            <button
              type="button"
              data-cursor="DISCOVER"
              onClick={handlePrinterClick}
              className="w-full text-left border border-[#FFCA28]/40 bg-[#003633] p-5 hover:border-[#FFCA28] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Printer className="w-5 h-5 text-[#FFCA28]" />
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
                      Thermal Audit Printer · Inspect Diagnosis
                    </p>
                    <p className="text-xs text-[#F0EDE5]/70 mt-0.5">
                      Receipt unrolled: <span className="tabular-nums">{unrollPct}%</span>
                    </p>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-[#FFCA28]/70 shrink-0" />
              </div>

              {printerBonusOpen && (
                <div className="mt-4 pt-4 border-t border-[#F0EDE5]/15 text-sm text-[#FFF4DE]">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF9F1C] mb-1">
                    Kitchen Printer Bonus Note
                  </p>
                  <p>
                    Your top 3 reels (170K opening, 144K macro close up, 132K in car cheesy experience) all delivered frame one sensory context. Standardizing that 3 second rule lifts your median floor immediately.
                  </p>
                </div>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-xl bg-[#181818] border-x border-t border-[#F0EDE5]/20 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] text-[#FFCA28]">
                POS AUDIT TERMINAL // {config.clientName.toUpperCase()}
              </span>
              <span className="font-mono text-[11px] sm:text-xs text-[#F0EDE5]/60 tabular-nums">
                {snap.snapshotDate}
              </span>
            </div>
            <div className="w-full max-w-xl h-3 bg-[#080808] border-x border-[#F0EDE5]/20" />

            <div
              className="w-full max-w-xl overflow-hidden transition-[max-height] duration-300 ease-out"
              style={{
                maxHeight: unrollPct >= 95 ? 'none' : `${Math.max(680, unrollPct * 26)}px`,
              }}
            >
              <div className="bg-[#F0EDE5] text-[#121212] px-4 sm:px-9 py-6 sm:py-8 font-mono text-xs sm:text-sm shadow-2xl">
                <div className="text-center border-b-2 border-dashed border-[#121212]/30 pb-5 mb-6">
                  <p className="font-display text-3xl tracking-wide text-[#121212]">
                    ONE CHEESE AWAY
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#121212]/70 mt-1">
                    Instagram Profile Snapshot · {snap.snapshotDate}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 border-b border-dashed border-[#121212]/25 pb-5 mb-6 text-center">
                  <div>
                    <p className="text-[11px] uppercase text-[#121212]/65">Followers</p>
                    <p className="font-display text-3xl text-[#121212] tabular-nums">
                      <AnimatedCounter value={snap.followers} />
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-[#121212]/65">Posts</p>
                    <p className="font-display text-3xl text-[#121212] tabular-nums">
                      <AnimatedCounter value={snap.posts} />
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-[#121212]/65">Reels 50K+</p>
                    <p className="font-display text-3xl text-[#004643] tabular-nums">
                      <AnimatedCounter value={snap.reelsAbove50k} />
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-b border-dashed border-[#121212]/25 pb-5 mb-6 tabular-nums">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#004643] mb-2">
                    Screenshot Based Reel Sample*
                  </p>
                  <div className="flex justify-between">
                    <span>Readable reels sampled</span>
                    <span className="font-semibold">{snap.readableReels}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Combined views (approx.)</span>
                    <span className="font-semibold">1.27 million</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average vs. Median gap</span>
                    <span className="font-semibold">18,422 vs. 3,661</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Highest performing reel</span>
                    <span className="font-semibold">170,000</span>
                  </div>
                </div>

                <div className="border-b border-dashed border-[#121212]/25 pb-6 mb-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#004643] mb-3">
                    View Distribution (Where Consistency Breaks)
                  </p>
                  <div className="space-y-3">
                    {snap.distribution.map((bucket) => (
                      <div key={bucket.label}>
                        <div className="flex justify-between text-xs mb-1 tabular-nums">
                          <span>{bucket.label}</span>
                          <span className="font-semibold">{bucket.count} reels</span>
                        </div>
                        <div className="w-full h-2.5 bg-[#121212]/10">
                          <div
                            className="h-full bg-[#004643]"
                            style={{ width: `${(bucket.count / maxDistCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-b border-dashed border-[#121212]/25 pb-6 mb-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#004643] mb-3">
                    Top Performing Reels (Click any item to inspect)
                  </p>
                  <div className="space-y-1.5">
                    {snap.topContent.map((reel, idx) => {
                      const active = selectedReelIdx === idx;
                      return (
                        <button
                          key={reel.title}
                          type="button"
                          onClick={() => {
                            soundManager.playReceiptTick();
                            setSelectedReelIdx(idx);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#121212] text-[#FFCA28]'
                              : 'hover:bg-[#121212]/10 text-[#121212]'
                          }`}
                        >
                          <span className="truncate pr-3">
                            {String(idx + 1).padStart(2, '0')}. {reel.title}
                          </span>
                          <span className="font-semibold tabular-nums shrink-0">
                            {reel.viewsLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 p-3 bg-[#121212]/5 border border-[#121212]/15 text-xs">
                    <strong>Selected Insight ({snap.topContent[selectedReelIdx].viewsLabel}):</strong>{' '}
                    {REEL_INSIGHTS[selectedReelIdx]}
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#121212]/70">
                  *Preliminary screenshot based estimates requiring account verification. Private Instagram Insights and historical paid vs. organic splits are not assumed here.
                </p>
              </div>
              <div className="h-4 receipt-serrated-bottom bg-transparent" />
            </div>
          </div>
        </div>

        {/* Part 2: Scratch-Foil Strategic Audit */}
        <div className="bg-[#FFCA28] text-[#121212] p-5 sm:p-8 md:p-10 border-2 border-[#121212]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-2">
                Evolution, Not a Rebrand · Interactive Audit Foil
              </p>
              <h3 className="font-display text-3xl sm:text-5xl leading-[0.95] text-[#121212]">
                11 GROWTH LEAKS COSTING YOU ORDERS RIGHT NOW.
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-wider bg-[#121212] text-[#FFCA28] px-3 py-2 tabular-nums">
                Scratched: {scratchPct}%
              </span>
              {!revealed && (
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    setRevealed(true);
                    setScratchPct(100);
                  }}
                  className="inline-flex items-center gap-2 px-4 min-h-[40px] bg-[#004643] text-[#F0EDE5] font-mono text-xs uppercase tracking-wider hover:bg-[#003331] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal All Insights</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRevealed(false);
                  setScratchPct(0);
                  strokeCounterRef.current = 0;
                  window.setTimeout(() => paintFoil(), 20);
                }}
                className="inline-flex items-center gap-2 px-4 min-h-[40px] border border-[#121212] text-[#121212] font-mono text-xs uppercase tracking-wider hover:bg-[#121212] hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Foil</span>
              </button>
            </div>
          </div>

          <div
            ref={containerRef}
            className="relative bg-[#FFF4DE] border-2 border-[#121212] p-5 sm:p-6 md:p-8 min-h-[380px]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4 space-y-4">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#004643] font-semibold">
                  Equity We Protect
                </p>
                <ul className="space-y-2 border-t border-[#121212]/15 pt-3">
                  {config.strengths.map((s) => (
                    <li key={s} className="text-sm text-[#121212]/90 flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#004643] mt-0.5">+</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  data-cursor="DISCOVER"
                  onClick={() => {
                    soundManager.playConfirm();
                    setCheeseEggUnlocked(true);
                    onUnlockCheeseSliceEgg();
                  }}
                  className="inline-flex items-center gap-2 min-h-[40px] py-2 font-mono text-xs uppercase tracking-wider text-[#004643] underline underline-offset-4 hover:text-[#121212] cursor-pointer"
                >
                  <span>Inspect hidden brand equity insight</span>
                </button>

                {cheeseEggUnlocked && (
                  <div className="p-4 bg-[#121212] text-[#FFF4DE] text-xs leading-relaxed">
                    <strong className="text-[#FFCA28]">Secret Insight:</strong> Most F&amp;B brands fail by changing their colors every year. Keeping One Cheese Away&apos;s yellow and black equity constant lets every rupee of media compound brand memory.
                  </div>
                )}
              </div>

              <div className="lg:col-span-8">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#004643] font-semibold mb-3">
                  11 Strategic Fix Points (Click any row to inspect Problem → Fix → Owner Benefit)
                </p>
                <div className="divide-y divide-[#121212]/15 border-y border-[#121212]/15">
                  {config.opportunities.map((opp, idx) => {
                    const isOpen = expandedOppId === opp.id;
                    return (
                      <div key={opp.id}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => {
                            soundManager.playConfirm();
                            setExpandedOppId(isOpen ? '' : opp.id);
                          }}
                          className="w-full py-3 px-2 flex items-center justify-between text-left hover:bg-[#FFCA28]/25 transition-colors cursor-pointer"
                        >
                          <span className="font-semibold text-sm md:text-base text-[#121212]">
                            <span className="font-mono text-xs text-[#004643] mr-3 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            {opp.title}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="pb-4 pt-2 px-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <div className="p-3 bg-white border border-[#121212]/10">
                              <p className="font-mono text-[10px] uppercase text-[#991b1b] mb-1">
                                Current Leak
                              </p>
                              <p className="text-[#121212]/85 leading-relaxed">
                                {opp.currentChallenge}
                              </p>
                            </div>
                            <div className="p-3 bg-white border border-[#121212]/10">
                              <p className="font-mono text-[10px] uppercase text-[#004643] mb-1">
                                Rex Media Fix
                              </p>
                              <p className="text-[#121212]/85 leading-relaxed">
                                {opp.strategicSolution}
                              </p>
                            </div>
                            <div className="p-3 bg-white border border-[#121212]/10">
                              <p className="font-mono text-[10px] uppercase text-[#004643] mb-1">
                                Business Upside
                              </p>
                              <p className="text-[#121212]/85 leading-relaxed">
                                {opp.businessImpact}
                              </p>
                            </div>
                            <div className="p-3 bg-[#121212] text-[#FFF4DE]">
                              <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">
                                Owner Benefit
                              </p>
                              <p className="leading-relaxed">{opp.ownerBenefit}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {!revealed && (
              <canvas
                ref={canvasRef}
                data-cursor="SCRATCH"
                data-testid="scratch-foil-canvas"
                onPointerDown={(e) => {
                  isDrawingRef.current = true;
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  isDrawingRef.current = false;
                  computeScratchProgress();
                }}
                onPointerLeave={() => {
                  if (isDrawingRef.current) {
                    isDrawingRef.current = false;
                    computeScratchProgress();
                  }
                }}
                className="absolute inset-0 w-full h-full touch-none cursor-crosshair z-10"
                aria-label="Scratchable gold foil audit overlay. Drag across to reveal strategic insights, or press Reveal All Insights button."
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

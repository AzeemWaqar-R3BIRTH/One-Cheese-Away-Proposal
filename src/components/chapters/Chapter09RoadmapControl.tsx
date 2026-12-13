import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { soundManager } from '../../audio/SoundManager';

interface Chapter09RoadmapControlProps {
  config: ProposalClientConfig;
}

interface KpiMetric {
  id: string;
  label: string;
  group: 'Attention' | 'Discovery' | 'Commercial';
  unit: string;
  value: number | '';
}

const INITIAL_KPIS: KpiMetric[] = [
  { id: 'organic-reach', label: 'Organic reach', group: 'Attention', unit: 'accounts', value: '' },
  { id: 'watch-time', label: 'Reel watch time', group: 'Attention', unit: 'avg sec', value: '' },
  { id: 'maps-interactions', label: 'Google Maps actions', group: 'Discovery', unit: 'taps', value: '' },
  { id: 'review-volume', label: 'New Google reviews', group: 'Discovery', unit: 'count', value: '' },
  { id: 'cac', label: 'Acquisition cost', group: 'Commercial', unit: 'PKR', value: '' },
  { id: 'roas', label: 'Ad ROAS', group: 'Commercial', unit: 'x', value: '' },
  { id: 'attributed-rev', label: 'Attributed sales', group: 'Commercial', unit: 'PKR', value: '' },
  { id: 'aov', label: 'Average order value', group: 'Commercial', unit: 'PKR', value: '' },
  { id: 'repeat-rate', label: 'Repeat order rate', group: 'Commercial', unit: '%', value: '' },
];

export const Chapter09RoadmapControl: React.FC<Chapter09RoadmapControlProps> = ({ config }) => {
  const [activeMonth, setActiveMonth] = useState(1);
  const [kpis, setKpis] = useState<KpiMetric[]>(INITIAL_KPIS);

  const current = config.roadmap.find((m) => m.month === activeMonth) ?? config.roadmap[0];
  const populatedCount = kpis.filter((k) => k.value !== '').length;

  const updateKpi = (id: string, val: string) => {
    setKpis((prev) =>
      prev.map((k) =>
        k.id === id ? { ...k, value: val === '' ? '' : Math.max(0, Number(val)) } : k,
      ),
    );
  };

  return (
    <section
      id="ch-09"
      aria-label="Chapter 09: 6-Month Roadmap and ROI Control Room"
      className="bg-[#F0EDE5] text-[#121212] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#121212]/15"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Part 1: 6-Month Growth Recipe */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-3">
                Chapter 09 of 10 · 6-Month Execution &amp; Commercial Accountability
              </p>
              <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#121212]">
                EVERY MONTH BUILDS ON THE LAST. ZERO GUESSWORK.
              </h2>
            </div>
            <p className="text-sm text-[#121212]/80 max-w-md leading-relaxed">
              Every month we delay starting delays your compounding pixel data, Google review trust, and repeat diner pool by 30 days. Here is the exact 6-month sequence.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-6">
            {config.roadmap.map((phase) => {
              const selected = phase.month === activeMonth;
              return (
                <button
                  key={phase.month}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    setActiveMonth(phase.month);
                  }}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#121212] text-[#FFCA28] border-[#121212]'
                      : 'bg-white text-[#121212] border-[#121212]/15 hover:border-[#004643]'
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-75 block">
                    {phase.label}
                  </span>
                  <span className="font-display text-xl mt-1 block">{phase.title}</span>
                </button>
              );
            })}
          </div>

          <div className="bg-white border-2 border-[#121212] p-5 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#004643] font-semibold">
                {current.label}
              </span>
              <h3 className="font-display text-4xl text-[#121212]">{current.title}</h3>
              <p className="text-sm sm:text-base text-[#121212]/85 leading-relaxed">
                <strong>Objective:</strong> {current.objective}
              </p>
              <div className="p-4 bg-[#FFF4DE] border border-[#FFCA28]">
                <p className="font-mono text-[10px] uppercase text-[#004643] mb-1">
                  Expected Improvement
                </p>
                <p className="text-sm text-[#121212]">{current.expectedImprovements}</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <ul className="space-y-2 text-sm text-[#121212]/85">
                {current.activities.map((act) => (
                  <li key={act} className="flex items-start gap-2.5">
                    <span className="font-mono font-bold text-[#004643]">→</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#121212]/15 text-sm">
                <div className="p-4 bg-[#F0EDE5]">
                  <p className="font-mono text-[10px] uppercase text-[#004643] mb-1">
                    Business Benefit
                  </p>
                  <p className="text-[#121212]/85">{current.businessBenefit}</p>
                </div>
                <div className="p-4 bg-[#004643] text-[#F0EDE5]">
                  <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">
                    Owner Relief
                  </p>
                  <p>{current.ownerBenefit}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Commercial Control Room */}
        <div className="bg-[#004643] text-[#F0EDE5] p-5 sm:p-8 border-2 border-[#121212]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
                Monthly Store ROI Scoreboard ({populatedCount}/{kpis.length} Logged)
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#FFF4DE] mt-1">
                ATTRIBUTION TIED TO POS SALES, NOT VANITY LIKES
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                soundManager.playPaperUnfold();
                setKpis(INITIAL_KPIS);
              }}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] border border-[#F0EDE5]/25 text-xs font-mono uppercase text-[#FFCA28] hover:border-[#FFCA28] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Ledger</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpis.map((kpi) => (
              <label
                key={kpi.id}
                className="block p-3.5 bg-[#002826] border border-[#F0EDE5]/15"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#FFCA28] block">
                  {kpi.group} · {kpi.unit}
                </span>
                <span className="text-sm font-medium text-[#F0EDE5] block mt-0.5 mb-2">
                  {kpi.label}
                </span>
                <input
                  type="number"
                  min={0}
                  placeholder="Enter verified value"
                  value={kpi.value}
                  onChange={(e) => updateKpi(kpi.id, e.target.value)}
                  className="w-full bg-[#001C1B] border border-[#F0EDE5]/20 px-2.5 py-2 font-mono text-xs tabular-nums text-[#F0EDE5] focus:border-[#FFCA28] focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

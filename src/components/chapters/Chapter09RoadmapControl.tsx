import React, { useState } from 'react';
import { ProposalClientConfig } from '../../config/proposals';
import { soundManager } from '../../audio/SoundManager';

interface Chapter09RoadmapControlProps {
  config: ProposalClientConfig;
}

const ACCOUNTABILITY_PILLARS = [
  {
    group: 'Pillar 01 · Attention',
    title: 'Consistent Local Reach',
    items: [
      'Monthly organic reel reach across Gulshan and Karachi',
      'Watch time retention and saves on every studio shoot',
      'Steady weekly posting cadence with zero quiet stretches',
    ],
  },
  {
    group: 'Pillar 02 · Discovery',
    title: 'Maps, Search & Direct Clicks',
    items: [
      'Google Business Profile direction taps and store calls',
      'Verified new Google review velocity from dining tables',
      'Direct website menu visits from Instagram and search',
    ],
  },
  {
    group: 'Pillar 03 · Commercial Outcomes',
    title: 'Store POS Sales & Repeat Orders',
    items: [
      'Tracked paid campaign order attribution via Meta Pixel',
      'Average order value lift through structured meal bundles',
      'Monthly executive review tied directly to kitchen volume',
    ],
  },
];

export const Chapter09RoadmapControl: React.FC<Chapter09RoadmapControlProps> = ({ config }) => {
  const [activeMonth, setActiveMonth] = useState(1);

  const current = config.roadmap.find((m) => m.month === activeMonth) ?? config.roadmap[0];

  return (
    <section
      id="ch-07"
      aria-label="Chapter 07: 6 Month Roadmap and Accountability"
      className="bg-[#F0EDE5] text-[#121212] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#121212]/15"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Part 1: 6 Month Growth Roadmap */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-3">
                Chapter 07 of 08 · 6 Month Execution &amp; Commercial Accountability
              </p>
              <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#121212]">
                EVERY MONTH BUILDS ON THE LAST. ZERO GUESSWORK.
              </h2>
            </div>
            <p className="text-sm text-[#121212]/80 max-w-md leading-relaxed">
              Every month we delay starting delays your compounding pixel data, Google review trust, and repeat diner pool by 30 days. Here is the exact 6 month sequence.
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

        {/* Part 2: 3 Pillar Commercial Accountability Framework */}
        <div className="bg-[#004643] text-[#F0EDE5] p-5 sm:p-8 border-2 border-[#121212]">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
              Monthly Executive Reporting Framework
            </p>
            <h3 className="font-display text-3xl sm:text-4xl text-[#FFF4DE] mt-1">
              ATTRIBUTION TIED TO POS SALES, NOT VANITY LIKES
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {ACCOUNTABILITY_PILLARS.map((pillar) => (
              <div
                key={pillar.group}
                className="p-5 bg-[#002826] border border-[#F0EDE5]/15 space-y-3"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#FFCA28]">
                    {pillar.group}
                  </p>
                  <h4 className="font-display text-2xl text-[#FFF4DE] mt-1">{pillar.title}</h4>
                </div>
                <ul className="space-y-2 text-xs text-[#F0EDE5]/85 leading-relaxed">
                  {pillar.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#FFCA28] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

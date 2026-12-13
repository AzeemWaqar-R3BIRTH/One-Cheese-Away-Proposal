import React, { useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ProposalClientConfig, CompetitorEntry } from '../../config/proposals';
import { calculateAnnualFollowerAcquisition } from '../../utils/calculators';
import { soundManager } from '../../audio/SoundManager';

interface Chapter03CompetitorsProps {
  config: ProposalClientConfig;
}

type MetricKey =
  | 'followers'
  | 'annualAcquisition'
  | 'avgReelViews'
  | 'medianReelViews'
  | 'postingFrequencyPerWeek';

const METRIC_LABELS: { key: MetricKey; label: string }[] = [
  { key: 'followers', label: 'Total Followers' },
  { key: 'annualAcquisition', label: 'Est. Annual Acquisition*' },
  { key: 'avgReelViews', label: 'Avg Reel Views' },
  { key: 'medianReelViews', label: 'Median Reel Views' },
  { key: 'postingFrequencyPerWeek', label: 'Posts / Week' },
];

const RIVAL_PLAYBOOK_THREATS = [
  {
    brand: 'Burger Lab',
    threat: 'Always-on smash visual hooks, high-frequency delivery retargeting, and heavy Maps prominence.',
    counter: 'Win Maskan & Gulshan locally with tighter macro cheese-pull craft and hyper-local geo-ads.',
  },
  {
    brand: "Burger O'Clock",
    threat: 'Aggressive late-night craving positioning, combo offers, and steady Karachi creator seeding.',
    counter: 'Launch Midnight Cravings & curated micro-creator dining nights before weekend rush.',
  },
  {
    brand: 'Builder Burger',
    threat: 'Distinctive craft-burger framing and strong appeal among younger Gulshan diner groups.',
    counter: 'Build a founder/kitchen personality series plus Double Trouble & Student Special combos.',
  },
  {
    brand: 'Delizia',
    threat: 'Polished indulgence visuals capturing Karachi evening treat and dessert/savory wallet share.',
    counter: 'Elevate studio food lighting & ASMR texture reels so melted cheddar looks unmistakably craveable.',
  },
  {
    brand: 'OPTP',
    threat: 'Massive QSR brand recall, search dominance on "burgers near me", and fast mobile ordering funnels.',
    counter: 'Optimize Google Business Profile, AI Search schema, and a friction-free 2-tap website menu.',
  },
];

export const Chapter03Competitors: React.FC<Chapter03CompetitorsProps> = ({ config }) => {
  const [entries, setEntries] = useState<CompetitorEntry[]>(config.competitors);
  const [activeMetric, setActiveMetric] = useState<MetricKey>('followers');

  const updateField = <K extends keyof CompetitorEntry>(
    id: string,
    field: K,
    value: CompetitorEntry[K],
  ) => {
    setEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const getMetricValue = (entry: CompetitorEntry, key: MetricKey): number | null => {
    if (key === 'annualAcquisition') {
      if (entry.followers === '' || entry.accountAgeYears === '') return null;
      return calculateAnnualFollowerAcquisition(
        Number(entry.followers),
        Number(entry.accountAgeYears),
      );
    }
    const val = entry[key];
    return val === '' ? null : Number(val);
  };

  const maxChartVal = Math.max(
    1,
    ...entries.map((e) => getMetricValue(e, activeMetric) ?? 0),
    activeMetric === 'annualAcquisition' ? 20000 : 0,
  );

  return (
    <section
      id="ch-03"
      aria-label="Chapter 03: The Competitive Kitchen"
      className="bg-[#121212] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
              Chapter 03 of 10 · The Competitive Kitchen
            </p>
            <h2 className="font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95] text-[#FFF4DE]">
              YOUR RIVALS AREN&apos;T WAITING. NEITHER CAN YOU.
            </h2>
          </div>
          <div className="lg:col-span-4 text-sm text-[#F0EDE5]/80 leading-relaxed">
            <p>
              In Karachi&apos;s burger market, empty feeds lose orders daily to{' '}
              <strong className="text-[#FFCA28]">Burger Lab</strong>,{' '}
              <strong className="text-[#FFCA28]">Burger O&apos;Clock</strong>,{' '}
              <strong className="text-[#FFCA28]">Builder Burger</strong>,{' '}
              <strong className="text-[#FFCA28]">Delizia</strong>, and{' '}
              <strong className="text-[#FFCA28]">OPTP</strong>. Publicly indexed baselines (e.g., Burger Lab ~99.2K / 2014, Burger O&apos;Clock ~62.4K / 2015, Delizia 2014, OPTP 1998) are pre-loaded below; login-walled reel view counts remain editable and are never guessed.
            </p>
          </div>
        </div>

        {/* 5-Brand Karachi Direct Competition Threat & Counter Grid */}
        <div className="border border-[#FFCA28]/35 bg-[#181818] p-5 sm:p-6 md:p-8 mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#FF9F1C] shrink-0" />
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
                Direct Karachi Competition Threat Matrix &amp; How We Win Back Share
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#F0EDE5]/60">
              5 Direct Brands Tracked
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
            {RIVAL_PLAYBOOK_THREATS.map((item) => (
              <div
                key={item.brand}
                className="bg-[#121212] border border-[#F0EDE5]/15 p-4 flex flex-col justify-between gap-3 md:last:col-span-2 xl:last:col-span-1"
              >
                <div>
                  <h3 className="font-display text-2xl text-[#FFCA28]">{item.brand}</h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#FF9F1C] mt-2 mb-1">
                    Why They Steal Orders
                  </p>
                  <p className="text-xs text-[#F0EDE5]/80 leading-relaxed">{item.threat}</p>
                </div>
                <div className="pt-3 border-t border-[#F0EDE5]/10">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#4ade80] mb-1">
                    One Cheese Away Counter
                  </p>
                  <p className="text-xs text-[#FFF4DE]/90 leading-relaxed">{item.counter}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Metric Switcher & Comparison Chart */}
        <div className="border border-[#F0EDE5]/15 bg-[#181818] p-5 sm:p-6 md:p-8 mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-2">
              {METRIC_LABELS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    setActiveMetric(m.key);
                  }}
                  className={`px-3.5 min-h-[40px] py-2 font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeMetric === m.key
                      ? 'bg-[#FFCA28] text-[#121212] font-semibold'
                      : 'bg-[#121212] text-[#F0EDE5]/75 hover:text-[#FFCA28] border border-[#F0EDE5]/15'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeMetric === 'annualAcquisition' && (
                <span className="font-mono text-xs text-[#FF9F1C]">
                  Illustrative internal benchmark: 6,000–20,000 / yr
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  soundManager.playPaperUnfold();
                  setEntries(config.competitors);
                }}
                className="inline-flex items-center gap-1.5 px-3 min-h-[40px] border border-[#F0EDE5]/20 text-[#F0EDE5]/80 font-mono text-xs uppercase tracking-wider hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Inputs</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => {
              const val = getMetricValue(entry, activeMetric);
              const pct = val !== null ? Math.min(100, (val / maxChartVal) * 100) : 0;
              const isClient = entry.id === 'oca';
              return (
                <div key={entry.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm gap-2">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
                      <span className={isClient ? 'font-bold text-[#FFCA28]' : 'font-medium text-[#F0EDE5]'}>
                        {entry.name}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#F0EDE5]/55">
                        {isClient ? 'Your Brand' : 'Direct Competitor'}
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#F0EDE5] shrink-0">
                      {val !== null ? val.toLocaleString('en-US') : 'Awaiting verified input'}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#121212] relative overflow-hidden">
                    {activeMetric === 'annualAcquisition' && (
                      <div
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 bg-[#004643]/40 border-x border-[#004643]"
                        style={{
                          left: `${(6000 / maxChartVal) * 100}%`,
                          width: `${((20000 - 6000) / maxChartVal) * 100}%`,
                        }}
                      />
                    )}
                    <div
                      className={`h-full transition-all duration-500 ${
                        isClient ? 'bg-[#FFCA28]' : 'bg-[#F0EDE5]/65'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Editable Competitor Tickets: One Cheese Away + Burger Lab, Burger O'Clock, Builder Burger, Delizia, OPTP */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((entry) => {
            const annualEstimate =
              entry.followers !== '' && entry.accountAgeYears !== ''
                ? calculateAnnualFollowerAcquisition(
                    Number(entry.followers),
                    Number(entry.accountAgeYears),
                  )
                : null;
            const isClient = entry.id === 'oca';

            return (
              <div
                key={entry.id}
                className={`p-5 sm:p-6 border flex flex-col justify-between ${
                  isClient
                    ? 'bg-[#FFF4DE] text-[#121212] border-[#FFCA28]'
                    : 'bg-[#181818] text-[#F0EDE5] border-[#F0EDE5]/15'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b pb-3 mb-4 border-current/15">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">
                        {isClient ? 'Your Baseline' : 'Direct Competition'}
                        {entry.handle ? ` · ${entry.handle}` : ''}
                      </p>
                      <h3 className="font-display text-2xl mt-0.5">{entry.name}</h3>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider opacity-70 shrink-0">
                      {entry.foundedYear ? `EST. ${entry.foundedYear}` : 'TICKET'}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="font-mono uppercase tracking-wider opacity-75 block mb-1">
                          Followers
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="Verify count"
                          value={entry.followers}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'followers',
                              e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                            )
                          }
                          className={`w-full px-2.5 py-2 font-mono tabular-nums border focus:outline-none focus:border-[#FF9F1C] ${
                            isClient
                              ? 'bg-white border-[#121212]/25 text-[#121212]'
                              : 'bg-[#121212] border-[#F0EDE5]/20 text-[#F0EDE5]'
                          }`}
                        />
                      </label>

                      <label className="block">
                        <span className="font-mono uppercase tracking-wider opacity-75 block mb-1">
                          Age (Yrs)
                        </span>
                        <input
                          type="number"
                          min={0.1}
                          step={0.5}
                          placeholder="e.g. 3"
                          value={entry.accountAgeYears}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'accountAgeYears',
                              e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                            )
                          }
                          className={`w-full px-2.5 py-2 font-mono tabular-nums border focus:outline-none focus:border-[#FF9F1C] ${
                            isClient
                              ? 'bg-white border-[#121212]/25 text-[#121212]'
                              : 'bg-[#121212] border-[#F0EDE5]/20 text-[#F0EDE5]'
                          }`}
                        />
                      </label>
                    </div>

                    <div className="py-2 px-3 bg-current/5 border border-current/15">
                      <span className="font-mono text-[10px] uppercase tracking-wider opacity-75 block">
                        Est. Annual Acquisition (Followers ÷ Age)*
                      </span>
                      <span className="font-display text-2xl tabular-nums">
                        {annualEstimate !== null
                          ? `${annualEstimate.toLocaleString('en-US')} / yr`
                          : 'Enter age to estimate'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase opacity-75 block mb-1">
                          Avg Views
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="—"
                          value={entry.avgReelViews}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'avgReelViews',
                              e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                            )
                          }
                          className={`w-full px-2.5 py-1.5 font-mono tabular-nums border ${
                            isClient
                              ? 'bg-white border-[#121212]/25'
                              : 'bg-[#121212] border-[#F0EDE5]/20'
                          }`}
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase opacity-75 block mb-1">
                          Median Views
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="—"
                          value={entry.medianReelViews}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'medianReelViews',
                              e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                            )
                          }
                          className={`w-full px-2.5 py-1.5 font-mono tabular-nums border ${
                            isClient
                              ? 'bg-white border-[#121212]/25'
                              : 'bg-[#121212] border-[#F0EDE5]/20'
                          }`}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase opacity-75 block mb-1">
                          Posts / Wk
                        </span>
                        <input
                          type="number"
                          min={0}
                          placeholder="—"
                          value={entry.postingFrequencyPerWeek}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'postingFrequencyPerWeek',
                              e.target.value === '' ? '' : Math.max(0, Number(e.target.value)),
                            )
                          }
                          className={`w-full px-2.5 py-1.5 font-mono tabular-nums border ${
                            isClient
                              ? 'bg-white border-[#121212]/25'
                              : 'bg-[#121212] border-[#F0EDE5]/20'
                          }`}
                        />
                      </label>
                      <label className="block">
                        <span className="font-mono text-[10px] uppercase opacity-75 block mb-1">
                          Consistency
                        </span>
                        <select
                          value={entry.contentConsistency}
                          onChange={(e) =>
                            updateField(
                              entry.id,
                              'contentConsistency',
                              e.target.value as CompetitorEntry['contentConsistency'],
                            )
                          }
                          className={`w-full px-2.5 py-1.5 font-mono border ${
                            isClient
                              ? 'bg-white border-[#121212]/25'
                              : 'bg-[#121212] border-[#F0EDE5]/20'
                          }`}
                        >
                          <option value="">Unverified</option>
                          <option value="Low">Low</option>
                          <option value="Moderate">Moderate</option>
                          <option value="High">High</option>
                        </select>
                      </label>
                    </div>
                  </div>
                </div>

                <p className="mt-4 pt-3 border-t border-current/15 text-[11px] opacity-75 leading-relaxed">
                  {entry.notes}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-6 font-mono text-xs text-[#F0EDE5]/60">
          *Annual follower acquisition is a simple mathematical estimate (current followers divided by account age in years), not verified historical year-by-year growth.
        </p>
      </div>
    </section>
  );
};

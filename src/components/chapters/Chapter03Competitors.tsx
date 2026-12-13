import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';

interface Chapter03CompetitorsProps {
  config: ProposalClientConfig;
}

const RIVAL_PLAYBOOK_THREATS = [
  {
    brand: 'Burger Lab',
    handle: '@burgerlabpk',
    threat:
      'Always active smash visual hooks, frequent delivery retargeting, and heavy Google Maps prominence across Karachi.',
    counter:
      'Win Maskan and Gulshan locally with crisp studio food craft, direct ordering funnels, and hyperlocal geo targeted Meta ads.',
  },
  {
    brand: "Burger O'Clock",
    handle: '@burgeroclock',
    threat:
      'Aggressive late night craving positioning, combo offers, and steady Karachi food creator seeding every month.',
    counter:
      'Launch Midnight Cravings campaigns and curated local creator dining nights right before weekend dinner rush.',
  },
  {
    brand: 'Builder Burger',
    handle: '@builderburger.pk',
    threat:
      'Distinctive craft burger framing and strong appeal among younger Gulshan diner groups looking for hangout spots.',
    counter:
      'Build a relatable kitchen and founder story series paired with Double Trouble and Student Special combos.',
  },
  {
    brand: 'Delizia',
    handle: '@deliziapk',
    threat:
      'Polished indulgence visuals capturing Karachi evening treat, dessert, and savory wallet share across social feeds.',
    counter:
      'Elevate studio lighting and crisp texture reels so every seared smash patty and melted cheddar bite looks unmistakable.',
  },
  {
    brand: 'OPTP',
    handle: '@optppakistan',
    threat:
      'Massive quick service brand recall, search dominance on burgers near me, and fast mobile ordering journeys.',
    counter:
      'Optimize Google Business Profile, AI Search structure, and a friction free 2 tap website ordering menu.',
  },
];

const WINNING_EDGES = [
  {
    title: 'Local Speed Advantage',
    detail:
      'Large chains spread budgets thin across the entire city. We concentrate creative and geo targeted ads right around Maskan and Gulshan e Iqbal where diners convert fastest.',
  },
  {
    title: 'Consistent Visual Authority',
    detail:
      'Planned monthly studio shoots put One Cheese Away on equal visual footing with major chains so hungry scrollers stop and crave your burgers first.',
  },
  {
    title: 'Direct Margin Protection',
    detail:
      'Pairing Google Maps visibility with a clean direct website menu captures high intent local orders without giving away heavy aggregator commissions.',
  },
];

export const Chapter03Competitors: React.FC<Chapter03CompetitorsProps> = ({ config }) => {
  void config;

  return (
    <section
      id="ch-03"
      aria-label="Chapter 03: The Competitive Kitchen"
      className="bg-[#121212] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/10"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
              Chapter 03 of 08 · The Competitive Kitchen
            </p>
            <h2 className="font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95] text-[#FFF4DE]">
              YOUR RIVALS AREN&apos;T WAITING. NEITHER CAN YOU.
            </h2>
          </div>
          <div className="lg:col-span-4 text-sm text-[#F0EDE5]/80 leading-relaxed">
            <p>
              In Karachi&apos;s burger market, quiet feeds hand daily orders directly to{' '}
              <strong className="text-[#FFCA28]">Burger Lab</strong>,{' '}
              <strong className="text-[#FFCA28]">Burger O&apos;Clock</strong>,{' '}
              <strong className="text-[#FFCA28]">Builder Burger</strong>,{' '}
              <strong className="text-[#FFCA28]">Delizia</strong>, and{' '}
              <strong className="text-[#FFCA28]">OPTP</strong>. Here is exactly how each brand competes for your diners and how Rex Media counters them.
            </p>
          </div>
        </div>

        {/* 5 Brand Karachi Direct Competition Threat & Counter Grid */}
        <div className="border border-[#FFCA28]/35 bg-[#181818] p-5 sm:p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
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
                className="bg-[#121212] border border-[#F0EDE5]/15 p-5 flex flex-col justify-between gap-4 md:last:col-span-2 xl:last:col-span-1"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#F0EDE5]/55">
                    {item.handle}
                  </p>
                  <h3 className="font-display text-2xl text-[#FFCA28] mt-0.5">{item.brand}</h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#FF9F1C] mt-3 mb-1">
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

        {/* Strategic Counter Positioning Panel */}
        <div className="border border-[#004643] bg-[#004643]/25 p-5 sm:p-6 md:p-8">
          <div className="flex items-center gap-2.5 mb-5">
            <ShieldCheck className="w-4 h-4 text-[#FFCA28] shrink-0" />
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28]">
              How One Cheese Away Outperforms Larger Chains Locally
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {WINNING_EDGES.map((edge, idx) => (
              <div key={edge.title} className="bg-[#121212] border border-[#F0EDE5]/15 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFCA28]">
                  0{idx + 1} · Competitive Edge
                </p>
                <h3 className="font-display text-2xl text-[#FFF4DE] mt-1">{edge.title}</h3>
                <p className="text-xs sm:text-sm text-[#F0EDE5]/80 mt-2 leading-relaxed">
                  {edge.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

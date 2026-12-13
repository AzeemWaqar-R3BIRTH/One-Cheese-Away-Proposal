import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  calculateAdPerformance,
  calculateGrowthSimulator,
  formatPkr,
} from '../../utils/calculators';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { trackProposalEvent } from '../../utils/analytics';
import { soundManager } from '../../audio/SoundManager';

const JOURNEY_STAGES = [
  {
    macro: 'DISCOVER',
    title: 'Local Feed & Search Capture',
    whatRexImproves:
      'Stop relying on random posts. Geo-fenced hooks, TikTok/Shorts adaptation, and Gulshan Maps keywords put you in front of hungry buyers first.',
    benefit: 'Fills your local retargeting pool before Burger Lab or OPTP grabs the meal.',
  },
  {
    macro: 'CRAVE',
    title: 'Appetite Reels & Margin Bundles',
    whatRexImproves:
      'Macro cheese pulls + ASMR audio paired with Double Trouble and Student Special bundles calibrated for healthy food cost.',
    benefit: 'Increases average order value without deep profit-crushing discounts.',
  },
  {
    macro: 'TRUST',
    title: 'Creator Voices & Google Proof',
    whatRexImproves:
      'Founder/team presence, vetted Karachi food vloggers, and consistent Google review touchpoints remove first-time buyer doubt.',
    benefit: 'First-time diners pick One Cheese Away with confidence.',
  },
  {
    macro: 'CONVERT',
    title: '2-Tap Ordering & Geo-Fenced Ads',
    whatRexImproves:
      'Meta Pixel/CAPI tracking, conversion-structured ads, and friction-free mobile menu clarity turn viewers into till orders.',
    benefit: 'Every ad rupee chases measurable orders instead of cheap vanity likes.',
  },
  {
    macro: 'REPEAT',
    title: 'Retention & Zero-Ad-Tax Reorders',
    whatRexImproves:
      'Remarketing warm audiences, new Cheese Drop alerts, and digital loyalty concepts bring buyers back every week.',
    benefit: 'Compounds customer lifetime value so acquisition costs drop over 6 months.',
  },
];

export const Chapter06FunnelSimulator: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);

  // Simulator 1: Store Growth Register (AOV calibrated to One Cheese Away menu pricing)
  const [dailyOrders, setDailyOrders] = useState<number>(22);
  const [aov, setAov] = useState<number>(1850);
  const [operatingDays, setOperatingDays] = useState<number>(30);
  const [marketingInv, setMarketingInv] = useState<number>(350000);
  const [marginPct, setMarginPct] = useState<number>(45);

  // Simulator 2: Paid Ad Economics (Combo AOV calibrated to Smash Fix PKR 1,960+)
  const [adSpend, setAdSpend] = useState<number>(200000);
  const [adAov, setAdAov] = useState<number>(1960);
  const [cpa, setCpa] = useState<number>(300);
  const [adMarginPct, setAdMarginPct] = useState<number>(45);
  const [agencyFee, setAgencyFee] = useState<number>(350000);

  const growthOut = calculateGrowthSimulator({
    additionalDailyOrders: dailyOrders,
    averageOrderValuePkr: aov,
    operatingDaysPerMonth: operatingDays,
    monthlyMarketingInvestmentPkr: marketingInv,
    contributionMarginPct: marginPct,
  });

  const adOut = calculateAdPerformance({
    monthlyAdSpendPkr: adSpend,
    averageOrderValuePkr: adAov,
    costPerAcquiredOrderPkr: cpa,
    contributionMarginPct: adMarginPct,
    monthlyAgencyFeePkr: agencyFee,
  });

  const stage = JOURNEY_STAGES[stageIdx];

  return (
    <section
      id="ch-06"
      aria-label="Chapter 06: Scroll-to-Store Funnel and PKR Simulator"
      className="bg-[#121212] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/10"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header & Cost of Random Boosting */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
              Chapter 06 of 10 · Conversion Funnel &amp; Commercial Simulator
            </p>
            <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#FFF4DE]">
              VIEWS DON&apos;T PAY KITCHEN RENT. ORDERS DO.
            </h2>
          </div>
          <div className="lg:col-span-5 text-sm text-[#F0EDE5]/80 leading-relaxed">
            Randomly boosting posts buys passive likes while real buyers slip away. See the exact 5-step path turning Gulshan scrollers into store orders—and test the live PKR upside in your register below.
          </div>
        </div>

        {/* 5-Stage Interactive Funnel */}
        <div className="border border-[#F0EDE5]/15 bg-[#171717] p-5 sm:p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {JOURNEY_STAGES.map((s, idx) => (
              <button
                key={s.macro}
                type="button"
                onClick={() => {
                  soundManager.playConfirm();
                  setStageIdx(idx);
                }}
                className={`p-3.5 text-left border transition-colors cursor-pointer ${
                  idx === stageIdx
                    ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28] font-bold'
                    : 'bg-[#121212] text-[#F0EDE5]/80 border-[#F0EDE5]/15 hover:border-[#FFCA28]'
                }`}
              >
                <span className="font-mono text-[10px] uppercase opacity-75 block">
                  Step 0{idx + 1}
                </span>
                <span className="font-display text-2xl mt-0.5 block">{s.macro}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4">
              <h3 className="font-display text-3xl text-[#FFF4DE]">{stage.title}</h3>
            </div>
            <div className="lg:col-span-4 p-4 bg-[#121212] border border-[#F0EDE5]/10 text-xs sm:text-sm">
              <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">
                What Rex Media Installs
              </p>
              <p className="text-[#F0EDE5]/85 leading-relaxed">{stage.whatRexImproves}</p>
            </div>
            <div className="lg:col-span-4 p-4 bg-[#004643]/40 border border-[#004643] text-xs sm:text-sm">
              <p className="font-mono text-[10px] uppercase text-[#FFCA28] mb-1">
                How One Cheese Away Wins
              </p>
              <p className="text-[#F0EDE5] leading-relaxed">{stage.benefit}</p>
            </div>
          </div>
        </div>

        {/* Live PKR Commercial Calculators */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-3xl sm:text-4xl text-[#FFCA28]">
              CALCULATE WHAT 22 EXTRA DAILY ORDERS LOOK LIKE IN YOUR TILL
            </h3>
            <p className="font-mono text-xs text-[#FF9F1C]">
              Calibrated to verified OCA menu pricing (PKR 749–2,450) · Internal food cost % &amp; POS splits adjustable below.
            </p>
          </div>

          <div className="bg-[#181818] border border-[#FFCA28]/30 px-4 py-3 font-mono text-[11px] text-[#F0EDE5]/80 flex flex-wrap gap-x-6 gap-y-1.5">
            <span>
              <strong className="text-[#FFCA28]">Menu Anchors (Verified):</strong> OCA Retro ~PKR 795 · Pepperoni Smash ~PKR 995 · Smash Fix Combo ~PKR 1,960–2,450 · Family Fix ~PKR 3,759+
            </span>
            <span className="text-[#FF9F1C]">
              Private Meta Ads CPA &amp; exact kitchen margin % update live once Month 1 exports are plugged in.
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
            {/* Panel 1 */}
            <div className="border-2 border-[#FFCA28]/50 bg-[#181818] p-5 sm:p-6 md:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EDE5]/15 pb-4 mb-6">
                  <h4 className="font-display text-2xl sm:text-3xl text-[#FFCA28]">
                    01. STORE ORDER &amp; MARGIN REGISTER
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playPaperUnfold();
                      setDailyOrders(22);
                      setAov(1850);
                      setOperatingDays(30);
                      setMarketingInv(350000);
                      setMarginPct(45);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[36px] border border-[#F0EDE5]/20 text-[11px] font-mono uppercase text-[#F0EDE5]/75 hover:border-[#FFCA28] hover:text-[#FFCA28] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Additional Daily Orders
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={dailyOrders}
                      onChange={(e) => {
                        setDailyOrders(Math.max(0, Number(e.target.value) || 0));
                        trackProposalEvent({ type: 'calculator_interaction', calculator: 'growth' });
                      }}
                      className="w-full bg-[#101010] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#FFF4DE] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Average Order Value (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={aov}
                      onChange={(e) => setAov(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-[#101010] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#FFF4DE] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Operating Days / Month
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={operatingDays}
                      onChange={(e) =>
                        setOperatingDays(Math.max(0, Math.min(31, Number(e.target.value) || 0)))
                      }
                      className="w-full bg-[#101010] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#FFF4DE] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Monthly Marketing Investment (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={marketingInv}
                      onChange={(e) => setMarketingInv(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-[#101010] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#FFF4DE] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <div className="flex justify-between font-mono uppercase text-[#F0EDE5]/75 mb-1">
                      <span>Contribution Margin (%)</span>
                      <span className="text-[#FFCA28] tabular-nums">{marginPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={85}
                      value={marginPct}
                      onChange={(e) => setMarginPct(Number(e.target.value))}
                      className="w-full accent-[#FFCA28]"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-[#0D0D0D] border border-[#F0EDE5]/15 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Additional Monthly Orders
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#FFF4DE] mt-1">
                    <AnimatedCounter value={growthOut.additionalMonthlyOrders} />
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Potential Additional Sales
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#FFCA28] mt-1 break-words">
                    <AnimatedCounter
                      value={growthOut.potentialAdditionalMonthlySalesPkr}
                      formatter={formatPkr}
                    />
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Revenue / Investment Ratio
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#F0EDE5] mt-1 tabular-nums">
                    {growthOut.revenueToInvestmentRatio !== null
                      ? `${growthOut.revenueToInvestmentRatio.toFixed(2)}x`
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Est. Contribution After Marketing
                  </p>
                  <p
                    className={`font-display text-2xl sm:text-3xl mt-1 break-words ${
                      growthOut.estimatedContributionAfterMarketingPkr >= 0
                        ? 'text-[#4ade80]'
                        : 'text-[#f87171]'
                    }`}
                  >
                    <AnimatedCounter
                      value={growthOut.estimatedContributionAfterMarketingPkr}
                      formatter={formatPkr}
                    />
                  </p>
                </div>
              </div>
            </div>

            {/* Panel 2 */}
            <div className="border-2 border-[#004643] bg-[#002B29] p-5 sm:p-6 md:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EDE5]/15 pb-4 mb-6">
                  <h4 className="font-display text-2xl sm:text-3xl text-[#F0EDE5]">
                    02. PAID ADVERTISING ECONOMICS
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playPaperUnfold();
                      setAdSpend(200000);
                      setAdAov(1960);
                      setCpa(300);
                      setAdMarginPct(45);
                      setAgencyFee(350000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[36px] border border-[#F0EDE5]/20 text-[11px] font-mono uppercase text-[#FFCA28] hover:border-[#FFCA28] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs">
                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Monthly Ad Spend (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={adSpend}
                      onChange={(e) => {
                        setAdSpend(Math.max(0, Number(e.target.value) || 0));
                        trackProposalEvent({ type: 'calculator_interaction', calculator: 'ads' });
                      }}
                      className="w-full bg-[#001F1D] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#F0EDE5] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Average Order Value (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={adAov}
                      onChange={(e) => setAdAov(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-[#001F1D] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#F0EDE5] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Target Cost Per Acquired Order (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={20}
                      value={cpa}
                      onChange={(e) => setCpa(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-[#001F1D] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#F0EDE5] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono uppercase text-[#F0EDE5]/75 block mb-1">
                      Monthly Agency Fee (PKR)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={agencyFee}
                      onChange={(e) => setAgencyFee(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-[#001F1D] border border-[#F0EDE5]/20 px-3 py-2.5 font-mono text-sm tabular-nums text-[#F0EDE5] focus:border-[#FFCA28] focus:outline-none"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <div className="flex justify-between font-mono uppercase text-[#F0EDE5]/75 mb-1">
                      <span>Contribution Margin (%)</span>
                      <span className="text-[#FFCA28] tabular-nums">{adMarginPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={85}
                      value={adMarginPct}
                      onChange={(e) => setAdMarginPct(Number(e.target.value))}
                      className="w-full accent-[#FFCA28]"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-[#001A19] border border-[#F0EDE5]/15 p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Est. Acquired Orders
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#F0EDE5] mt-1">
                    <AnimatedCounter value={adOut.estimatedAcquiredOrders} />
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Attributed Revenue
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#FFCA28] mt-1 break-words">
                    <AnimatedCounter
                      value={adOut.estimatedAttributedRevenuePkr}
                      formatter={formatPkr}
                    />
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Illustrative ROAS
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#F0EDE5] mt-1 tabular-nums">
                    {adOut.illustrativeRoas !== null
                      ? `${adOut.illustrativeRoas.toFixed(2)}x`
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Break-Even CPA
                  </p>
                  <p className="font-display text-2xl sm:text-3xl text-[#FF9F1C] mt-1">
                    <AnimatedCounter
                      value={adOut.breakEvenCostPerOrderPkr}
                      formatter={formatPkr}
                    />
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="font-mono text-[10px] uppercase text-[#F0EDE5]/60">
                    Net After Ads &amp; Agency Fee
                  </p>
                  <p
                    className={`font-display text-2xl sm:text-3xl mt-1 break-words ${
                      adOut.contributionAfterAdAndAgencyPkr >= 0
                        ? 'text-[#4ade80]'
                        : 'text-[#f87171]'
                    }`}
                  >
                    <AnimatedCounter
                      value={adOut.contributionAfterAdAndAgencyPkr}
                      formatter={formatPkr}
                    />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export interface GrowthSimulatorInput {
  additionalDailyOrders: number;
  averageOrderValuePkr: number;
  operatingDaysPerMonth: number;
  monthlyMarketingInvestmentPkr: number;
  contributionMarginPct: number;
}

export interface GrowthSimulatorOutput {
  additionalMonthlyOrders: number;
  potentialAdditionalMonthlySalesPkr: number;
  revenueToInvestmentRatio: number | null;
  estimatedContributionAfterMarketingPkr: number;
  isValid: boolean;
}

export interface AdCalculatorInput {
  monthlyAdSpendPkr: number;
  averageOrderValuePkr: number;
  costPerAcquiredOrderPkr: number;
  contributionMarginPct: number;
  monthlyAgencyFeePkr: number;
}

export interface AdCalculatorOutput {
  estimatedAcquiredOrders: number;
  estimatedAttributedRevenuePkr: number;
  illustrativeRoas: number | null;
  breakEvenCostPerOrderPkr: number;
  contributionAfterAdAndAgencyPkr: number;
  isValid: boolean;
}

function sanitizeFinite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

export function calculateAnnualFollowerAcquisition(
  followers: number,
  accountAgeYears: number,
): number | null {
  const f = sanitizeFinite(followers);
  const age = sanitizeFinite(accountAgeYears);
  if (f < 0 || age <= 0) return null;
  return Math.round(f / age);
}

export function calculateGrowthSimulator(
  input: GrowthSimulatorInput,
): GrowthSimulatorOutput {
  const dailyOrders = Math.max(0, sanitizeFinite(input.additionalDailyOrders));
  const aov = Math.max(0, sanitizeFinite(input.averageOrderValuePkr));
  const days = Math.max(0, Math.min(31, sanitizeFinite(input.operatingDaysPerMonth)));
  const investment = Math.max(0, sanitizeFinite(input.monthlyMarketingInvestmentPkr));
  const marginPct = Math.max(0, Math.min(100, sanitizeFinite(input.contributionMarginPct)));

  const additionalMonthlyOrders = dailyOrders * days;
  const potentialAdditionalMonthlySalesPkr = additionalMonthlyOrders * aov;
  const revenueToInvestmentRatio =
    investment > 0 ? potentialAdditionalMonthlySalesPkr / investment : null;
  const grossContribution = potentialAdditionalMonthlySalesPkr * (marginPct / 100);
  const estimatedContributionAfterMarketingPkr = grossContribution - investment;

  const isValid =
    Number.isFinite(input.additionalDailyOrders) &&
    Number.isFinite(input.averageOrderValuePkr) &&
    Number.isFinite(input.operatingDaysPerMonth) &&
    Number.isFinite(input.monthlyMarketingInvestmentPkr) &&
    Number.isFinite(input.contributionMarginPct);

  return {
    additionalMonthlyOrders: Math.round(additionalMonthlyOrders),
    potentialAdditionalMonthlySalesPkr: Math.round(potentialAdditionalMonthlySalesPkr),
    revenueToInvestmentRatio:
      revenueToInvestmentRatio !== null
        ? Number(revenueToInvestmentRatio.toFixed(2))
        : null,
    estimatedContributionAfterMarketingPkr: Math.round(
      estimatedContributionAfterMarketingPkr,
    ),
    isValid,
  };
}

export function calculateAdPerformance(
  input: AdCalculatorInput,
): AdCalculatorOutput {
  const adSpend = Math.max(0, sanitizeFinite(input.monthlyAdSpendPkr));
  const aov = Math.max(0, sanitizeFinite(input.averageOrderValuePkr));
  const cpa = Math.max(0, sanitizeFinite(input.costPerAcquiredOrderPkr));
  const marginPct = Math.max(0, Math.min(100, sanitizeFinite(input.contributionMarginPct)));
  const agencyFee = Math.max(0, sanitizeFinite(input.monthlyAgencyFeePkr));

  const estimatedAcquiredOrders = cpa > 0 ? adSpend / cpa : 0;
  const estimatedAttributedRevenuePkr = estimatedAcquiredOrders * aov;
  const illustrativeRoas =
    adSpend > 0 ? estimatedAttributedRevenuePkr / adSpend : null;
  const breakEvenCostPerOrderPkr = aov * (marginPct / 100);
  const contributionBeforeFees = estimatedAttributedRevenuePkr * (marginPct / 100);
  const contributionAfterAdAndAgencyPkr =
    contributionBeforeFees - adSpend - agencyFee;

  const isValid =
    Number.isFinite(input.monthlyAdSpendPkr) &&
    Number.isFinite(input.averageOrderValuePkr) &&
    Number.isFinite(input.costPerAcquiredOrderPkr) &&
    Number.isFinite(input.contributionMarginPct) &&
    Number.isFinite(input.monthlyAgencyFeePkr);

  return {
    estimatedAcquiredOrders: Math.round(estimatedAcquiredOrders),
    estimatedAttributedRevenuePkr: Math.round(estimatedAttributedRevenuePkr),
    illustrativeRoas:
      illustrativeRoas !== null ? Number(illustrativeRoas.toFixed(2)) : null,
    breakEvenCostPerOrderPkr: Math.round(breakEvenCostPerOrderPkr),
    contributionAfterAdAndAgencyPkr: Math.round(contributionAfterAdAndAgencyPkr),
    isValid,
  };
}

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safe).toLocaleString('en-US');
  return safe < 0 ? `-PKR ${abs}` : `PKR ${abs}`;
}

export interface ProposalSummaryInput {
  clientName: string;
  proposalName: string;
  agencyName: string;
  baseRetainerPkr: number;
  selectedIngredients: string[];
  selectedCampaigns: string[];
  selectedOptionalItems: { title: string; pricePkr: number | null }[];
  deliverables: string[];
  exclusions: string[];
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
}

export function buildProposalSummaryText(input: ProposalSummaryInput): string {
  const lines: string[] = [
    `============================================================`,
    `${input.agencyName.toUpperCase()} — REX UNFOLD PROPOSAL SUMMARY`,
    `============================================================`,
    `Client: ${input.clientName}`,
    `Proposal: ${input.proposalName}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `1. SELECTED STRATEGIC PRIORITIES (GROWTH BURGER)`,
    ...(input.selectedIngredients.length > 0
      ? input.selectedIngredients.map((item, idx) => `   ${idx + 1}. ${item}`)
      : ['   - None selected yet (Full 8-layer recipe recommended)']),
    ``,
    `2. PREFERRED PROMOTIONAL CAMPAIGN CONCEPTS`,
    ...(input.selectedCampaigns.length > 0
      ? input.selectedCampaigns.map((item) => `   - ${item}`)
      : ['   - None selected yet']),
    ``,
    `3. CONFIRMED MONTHLY RETAINER`,
    `   Base Monthly Investment: ${formatPkr(input.baseRetainerPkr)} / month`,
    `   (Paid advertising budget is separate and billed directly to ad platforms.)`,
    ``,
    `4. MONTHLY DELIVERABLES`,
    ...input.deliverables.map((d) => `   - ${d}`),
    ``,
    `5. OPTIONAL REQUIREMENTS SELECTED`,
    ...(input.selectedOptionalItems.length > 0
      ? input.selectedOptionalItems.map(
          (o) =>
            `   - ${o.title}: ${
              o.pricePkr !== null ? formatPkr(o.pricePkr) : 'Custom quotation required'
            }`,
        )
      : ['   - None selected']),
    ``,
    `6. EXPLICITLY EXCLUDED FROM BASE RETAINER`,
    ...input.exclusions.map((e) => `   - ${e}`),
    ``,
    `7. NEXT STEPS & CONTACT`,
    `   Email: ${input.contactEmail}`,
    ...(input.contactPhone ? [`   Phone / WhatsApp: ${input.contactPhone}`] : []),
    ...(input.websiteUrl ? [`   Website: ${input.websiteUrl}`] : []),
    `   Note: This summary is an exploratory planning document and not a legally binding agreement.`,
    `============================================================`,
  ];
  return lines.join('\n');
}

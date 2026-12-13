import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, ONE_CHEESE_AWAY_CONFIG } from '../config/proposals';
import {
  calculateAnnualFollowerAcquisition,
  calculateGrowthSimulator,
  calculateAdPerformance,
  formatPkr,
  buildProposalSummaryText,
} from './calculators';

test('annual follower acquisition divides followers by account age and handles zero/negative age', () => {
  assert.equal(calculateAnnualFollowerAcquisition(4701, 2), 2351);
  assert.equal(calculateAnnualFollowerAcquisition(12000, 3), 4000);
  assert.equal(calculateAnnualFollowerAcquisition(4701, 0), null);
  assert.equal(calculateAnnualFollowerAcquisition(4701, -1), null);
  assert.equal(calculateAnnualFollowerAcquisition(-10, 2), null);
});

test('growth simulator computes orders, sales, ratio, and contribution correctly', () => {
  const res = calculateGrowthSimulator({
    additionalDailyOrders: 22,
    averageOrderValuePkr: 1800,
    operatingDaysPerMonth: 30,
    monthlyMarketingInvestmentPkr: 350000,
    contributionMarginPct: 45,
  });

  assert.equal(res.additionalMonthlyOrders, 660);
  assert.equal(res.potentialAdditionalMonthlySalesPkr, 1188000);
  assert.equal(res.revenueToInvestmentRatio, 3.39);
  // 1,188,000 * 0.45 - 350,000 = 534,600 - 350,000 = 184,600
  assert.equal(res.estimatedContributionAfterMarketingPkr, 184600);
  assert.equal(res.isValid, true);
});

test('growth simulator handles zero investment and negative inputs safely', () => {
  const zeroInv = calculateGrowthSimulator({
    additionalDailyOrders: 10,
    averageOrderValuePkr: 1500,
    operatingDaysPerMonth: 25,
    monthlyMarketingInvestmentPkr: 0,
    contributionMarginPct: 40,
  });
  assert.equal(zeroInv.revenueToInvestmentRatio, null);
  assert.equal(zeroInv.potentialAdditionalMonthlySalesPkr, 375000);

  const negative = calculateGrowthSimulator({
    additionalDailyOrders: -5,
    averageOrderValuePkr: -100,
    operatingDaysPerMonth: 30,
    monthlyMarketingInvestmentPkr: 350000,
    contributionMarginPct: 40,
  });
  assert.equal(negative.additionalMonthlyOrders, 0);
  assert.equal(negative.potentialAdditionalMonthlySalesPkr, 0);
  assert.equal(negative.estimatedContributionAfterMarketingPkr, -350000);
});

test('ad performance calculator computes orders, revenue, ROAS, break-even CPA, and net contribution', () => {
  const res = calculateAdPerformance({
    monthlyAdSpendPkr: 200000,
    averageOrderValuePkr: 1900,
    costPerAcquiredOrderPkr: 300,
    contributionMarginPct: 45,
    monthlyAgencyFeePkr: 350000,
  });

  // 200,000 / 300 = 666.6667 orders -> rounded 667
  assert.equal(res.estimatedAcquiredOrders, 667);
  // 666.6667 * 1,900 = 1,266,667 PKR
  assert.equal(res.estimatedAttributedRevenuePkr, 1266667);
  // 1,266,667 / 200,000 = 6.33x
  assert.equal(res.illustrativeRoas, 6.33);
  // 1,900 * 0.45 = 855 PKR
  assert.equal(res.breakEvenCostPerOrderPkr, 855);
  // 1,266,666.67 * 0.45 - 200,000 - 350,000 = 570,000 - 550,000 = 20,000
  assert.equal(res.contributionAfterAdAndAgencyPkr, 20000);
});

test('ad performance calculator handles zero CPA and zero ad spend', () => {
  const zeroCpa = calculateAdPerformance({
    monthlyAdSpendPkr: 100000,
    averageOrderValuePkr: 1500,
    costPerAcquiredOrderPkr: 0,
    contributionMarginPct: 40,
    monthlyAgencyFeePkr: 350000,
  });
  assert.equal(zeroCpa.estimatedAcquiredOrders, 0);
  assert.equal(zeroCpa.illustrativeRoas, 0);
  assert.equal(zeroCpa.contributionAfterAdAndAgencyPkr, -450000);

  const zeroSpend = calculateAdPerformance({
    monthlyAdSpendPkr: 0,
    averageOrderValuePkr: 1500,
    costPerAcquiredOrderPkr: 250,
    contributionMarginPct: 40,
    monthlyAgencyFeePkr: 350000,
  });
  assert.equal(zeroSpend.illustrativeRoas, null);
});

test('formatPkr formats positive and negative currency strings cleanly', () => {
  assert.equal(formatPkr(350000), 'PKR 350,000');
  assert.equal(formatPkr(-45000), '-PKR 45,000');
});

test('buildProposalSummaryText preserves PKR 350,000 retainer and custom quotation rule', () => {
  const summary = buildProposalSummaryText({
    clientName: 'One Cheese Away',
    proposalName: 'The Growth Menu',
    agencyName: 'Rex Media',
    baseRetainerPkr: 350000,
    selectedIngredients: ['Top Bun: Brand Strategy'],
    selectedCampaigns: ['DOUBLE TROUBLE'],
    selectedOptionalItems: [{ title: 'WhatsApp Loyalty Automation', pricePkr: null }],
    deliverables: ['8 professionally edited reels'],
    exclusions: ['Advertising expenditure'],
    contactEmail: 'contact@rexmedia.ae',
    contactPhone: '+92310290090',
    websiteUrl: 'https://www.rexmedia.ae',
  });

  assert.ok(summary.includes('PKR 350,000 / month'));
  assert.ok(summary.includes('Custom quotation required'));
  assert.ok(summary.includes('contact@rexmedia.ae'));
  assert.ok(summary.includes('+92310290090'));
  assert.ok(summary.includes('www.rexmedia.ae'));
  assert.ok(summary.includes('not a legally binding agreement'));
});

test('proposal config summarizes into exactly 10 chapters and includes all 5 direct Karachi competitors', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(CHAPTERS[0].number, '01');
  assert.equal(CHAPTERS[9].number, '10');

  const names = ONE_CHEESE_AWAY_CONFIG.competitors.map((c) => c.name);
  for (const required of ['Burger Lab', "Burger O'Clock", 'Builder Burger', 'Delizia', 'OPTP']) {
    assert.ok(names.includes(required), `Missing competitor: ${required}`);
  }
  assert.equal(ONE_CHEESE_AWAY_CONFIG.commercial.baseRetainerPkr, 350000);
});


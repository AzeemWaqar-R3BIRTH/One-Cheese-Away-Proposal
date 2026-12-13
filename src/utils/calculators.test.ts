import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, ONE_CHEESE_AWAY_CONFIG } from '../config/proposals';
import {
  formatPkr,
  formatReadableDate,
  buildProposalSummaryText,
} from './calculators';

test('formatPkr formats currency strings cleanly without hyphens', () => {
  assert.equal(formatPkr(350000), 'PKR 350,000');
  assert.equal(formatPkr(0), 'PKR 0');
});

test('formatReadableDate formats readable date without hyphens', () => {
  const formatted = formatReadableDate(new Date('2026-12-13T00:00:00Z'));
  assert.equal(formatted.includes('-'), false);
  assert.ok(formatted.includes('2026'));
});

test('buildProposalSummaryText preserves PKR 350,000 retainer, direct services, and zero hyphens', () => {
  const summary = buildProposalSummaryText({
    clientName: 'One Cheese Away',
    proposalName: 'The Growth Menu',
    agencyName: 'Rex Media',
    baseRetainerPkr: 350000,
    selectedServices: ['Brand Strategy & Creative Direction', 'Performance Marketing & Paid Ads'],
    selectedCampaigns: ['DOUBLE TROUBLE'],
    selectedOptionalItems: [{ title: 'WhatsApp Loyalty Automation', pricePkr: null }],
    deliverables: ['8 professionally edited reels'],
    exclusions: ['Advertising expenditure'],
    contactEmail: 'contact@rexmedia.ae',
    contactPhone: '+923102908090',
    websiteUrl: 'https://www.rexmedia.ae',
  });

  assert.ok(summary.includes('PKR 350,000 / month'));
  assert.ok(summary.includes('Custom quotation required'));
  assert.ok(summary.includes('contact@rexmedia.ae'));
  assert.ok(summary.includes('+923102908090'));
  assert.ok(summary.includes('www.rexmedia.ae'));
  assert.ok(summary.includes('not a legally binding agreement'));
  assert.ok(summary.includes('Brand Strategy & Creative Direction'));
  assert.equal(/[-–—]/.test(summary), false, 'Summary must not contain hyphens or dashes');
});

test('proposal config has 8 chapters, 4 direct Karachi rivals without Delizia, updated phone, and clean asset paths', () => {
  assert.equal(CHAPTERS.length, 8);
  assert.equal(CHAPTERS[0].number, '01');
  assert.equal(CHAPTERS[7].number, '08');

  const names = ONE_CHEESE_AWAY_CONFIG.competitors.map((c) => c.name);
  for (const required of ['Burger Lab', "Burger O'Clock", 'Builder Burger', 'OPTP']) {
    assert.ok(names.includes(required), `Missing competitor: ${required}`);
  }
  assert.equal(names.includes('Delizia'), false, 'Delizia must be removed from competitors');
  assert.equal(ONE_CHEESE_AWAY_CONFIG.agency.phone, '+923102908090');
  assert.equal(ONE_CHEESE_AWAY_CONFIG.agency.whatsappUrl, 'https://wa.me/923102908090');
  assert.ok(ONE_CHEESE_AWAY_CONFIG.storeProfile.googleMapsReviewUrl.includes('One+Cheese+Away'));
  assert.equal(ONE_CHEESE_AWAY_CONFIG.clientLogoUrl.includes('aistudio'), false);
  assert.equal(ONE_CHEESE_AWAY_CONFIG.commercial.baseRetainerPkr, 350000);

  const visibleCopy = [
    ...CHAPTERS.map((c) => `${c.title} ${c.shortTitle}`),
    ONE_CHEESE_AWAY_CONFIG.mainHeadline,
    ONE_CHEESE_AWAY_CONFIG.secondaryHeadline,
    ONE_CHEESE_AWAY_CONFIG.location,
    ...ONE_CHEESE_AWAY_CONFIG.strengths,
    ...ONE_CHEESE_AWAY_CONFIG.opportunities.flatMap((o) => [
      o.title,
      o.currentChallenge,
      o.strategicSolution,
      o.businessImpact,
      o.ownerBenefit,
    ]),
    ...ONE_CHEESE_AWAY_CONFIG.burgerIngredients.flatMap((b) => [
      b.culinaryName,
      b.marketingDiscipline,
      b.summary,
      b.recommendation,
      b.businessBenefit,
    ]),
    ...ONE_CHEESE_AWAY_CONFIG.specialsMenu.flatMap((s) => [
      s.name,
      s.tagline,
      s.concept,
      s.marginNote,
    ]),
    ...ONE_CHEESE_AWAY_CONFIG.roadmap.flatMap((r) => [
      r.label,
      r.title,
      r.objective,
      ...r.activities,
      r.expectedImprovements,
      r.businessBenefit,
      r.ownerBenefit,
    ]),
    ...ONE_CHEESE_AWAY_CONFIG.commercial.deliverablesList,
    ...ONE_CHEESE_AWAY_CONFIG.commercial.exclusionsList,
    ...ONE_CHEESE_AWAY_CONFIG.commercial.services.flatMap((s) => [
      s.category,
      s.name,
      s.problemSolved,
      s.whatRexWillDo,
      s.profitabilitySupport,
      s.operationalPeaceOfMind,
    ]),
    ...ONE_CHEESE_AWAY_CONFIG.commercial.optionalRequirements.flatMap((o) => [
      o.title,
      o.description,
    ]),
  ].join('\n');

  assert.equal(/cheese\s*pull/i.test(visibleCopy), false, 'No cheese pull copy should remain');
  assert.equal(/[-–—]/.test(visibleCopy), false, 'Visible config copy must not contain hyphens or dashes');
});

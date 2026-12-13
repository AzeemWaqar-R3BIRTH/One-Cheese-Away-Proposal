export type ProposalAnalyticsEvent =
  | { type: 'proposal_visit'; slug: string }
  | { type: 'chapter_engagement'; chapterId: string }
  | { type: 'burger_ingredient_toggle'; ingredientId: string; active: boolean }
  | { type: 'calculator_interaction'; calculator: 'growth' | 'ads' }
  | { type: 'portfolio_view'; itemId: string }
  | { type: 'contact_click'; action: string }
  | { type: 'proposal_summary_download'; slug: string };

export interface AnalyticsAdapter {
  enabled: boolean;
  track: (event: ProposalAnalyticsEvent) => void;
}

// Disabled by default until explicitly configured by Rex Media.
// No fingerprinting or hidden personal data collection.
let activeAdapter: AnalyticsAdapter = {
  enabled: false,
  track: () => {
    // No-op while disabled
  },
};

export function configureAnalytics(adapter: AnalyticsAdapter): void {
  activeAdapter = adapter;
}

export function trackProposalEvent(event: ProposalAnalyticsEvent): void {
  if (!activeAdapter.enabled) return;
  try {
    activeAdapter.track(event);
  } catch {
    // Never let optional analytics break the user experience
  }
}

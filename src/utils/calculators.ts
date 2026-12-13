export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safe).toLocaleString('en-US');
  return safe < 0 ? `PKR (${abs})` : `PKR ${abs}`;
}

export interface ProposalSummaryInput {
  clientName: string;
  proposalName: string;
  agencyName: string;
  baseRetainerPkr: number;
  selectedServices: string[];
  selectedCampaigns: string[];
  selectedOptionalItems: { title: string; pricePkr: number | null }[];
  deliverables: string[];
  exclusions: string[];
  contactEmail: string;
  contactPhone?: string;
  websiteUrl?: string;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildProposalSummaryText(input: ProposalSummaryInput): string {
  const lines: string[] = [
    `============================================================`,
    `${input.agencyName.toUpperCase()} · REX UNFOLD PROPOSAL SUMMARY`,
    `============================================================`,
    `Client: ${input.clientName}`,
    `Proposal: ${input.proposalName}`,
    `Generated: ${formatReadableDate()}`,
    ``,
    `1. SELECTED CORE SERVICES`,
    ...(input.selectedServices.length > 0
      ? input.selectedServices.map((item, idx) => `   ${idx + 1}. ${item}`)
      : ['   • All 8 core growth services included']),
    ``,
    `2. SELECTED CAMPAIGN TRACKS`,
    ...(input.selectedCampaigns.length > 0
      ? input.selectedCampaigns.map((item) => `   • ${item}`)
      : ['   • None selected yet']),
    ``,
    `3. CONFIRMED MONTHLY RETAINER`,
    `   Base Monthly Investment: ${formatPkr(input.baseRetainerPkr)} / month`,
    `   (Paid advertising budget is separate and billed directly to ad platforms.)`,
    ``,
    `4. MONTHLY DELIVERABLES`,
    ...input.deliverables.map((d, idx) => `   ${String(idx + 1).padStart(2, '0')}. ${d}`),
    ``,
    `5. OPTIONAL REQUIREMENTS SELECTED`,
    ...(input.selectedOptionalItems.length > 0
      ? input.selectedOptionalItems.map(
          (o) =>
            `   • ${o.title}: ${
              o.pricePkr !== null ? formatPkr(o.pricePkr) : 'Custom quotation required'
            }`,
        )
      : ['   • None selected']),
    ``,
    `6. EXPLICITLY EXCLUDED FROM BASE RETAINER`,
    ...input.exclusions.map((e) => `   • ${e}`),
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

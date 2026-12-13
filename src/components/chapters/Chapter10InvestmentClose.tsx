import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageSquare,
  Phone,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { buildProposalSummaryText, formatPkr } from '../../utils/calculators';
import { generateProposalPdf } from '../../utils/pdfProposal';
import { MagneticButton } from '../ui/MagneticButton';
import { RexDinosaurMark } from '../brand/RexDinosaurMark';
import { soundManager } from '../../audio/SoundManager';
import { trackProposalEvent } from '../../utils/analytics';

interface Chapter10InvestmentCloseProps {
  config: ProposalClientConfig;
  selectedIngredientIds: string[];
  selectedCampaignIds: string[];
  selectedOptionalIds: string[];
  allChaptersVisited: boolean;
  onToggleOptional: (id: string) => void;
  onUnlockBellEgg: () => void;
  onUnlockKitchenTicketEgg: () => void;
  onDinoEasterEgg: () => void;
  onRestartExperience: () => void;
}

export const Chapter10InvestmentClose: React.FC<Chapter10InvestmentCloseProps> = ({
  config,
  selectedIngredientIds,
  selectedCampaignIds,
  selectedOptionalIds,
  allChaptersVisited,
  onToggleOptional,
  onUnlockBellEgg,
  onUnlockKitchenTicketEgg,
  onDinoEasterEgg,
  onRestartExperience,
}) => {
  const [expandedServiceId, setExpandedServiceId] = useState<string>(
    config.commercial.services[0].id,
  );
  const [ticketPrinted, setTicketPrinted] = useState(false);
  const [bellRungCount, setBellRungCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [copiedEmailField, setCopiedEmailField] = useState<'address' | 'body' | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfDownloaded, setPdfDownloaded] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [ticketRevealed, setTicketRevealed] = useState(false);
  const ticketRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!emailModalOpen && !printModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEmailModalOpen(false);
        setPrintModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [emailModalOpen, printModalOpen]);

  const { baseRetainerPkr, deliverablesList, exclusionsList, services, optionalRequirements } =
    config.commercial;

  const selectedServices = config.burgerIngredients
    .filter((i) => selectedIngredientIds.includes(i.id))
    .map((i) => i.marketingDiscipline);

  const selectedCampaigns = config.specialsMenu
    .filter((c) => selectedCampaignIds.includes(c.id))
    .map((c) => c.name);

  const selectedOptionals = optionalRequirements
    .filter((o) => selectedOptionalIds.includes(o.id))
    .map((o) => ({ title: o.title, pricePkr: o.configuredPricePkr }));

  const summaryText = buildProposalSummaryText({
    clientName: config.clientName,
    proposalName: config.proposalName,
    agencyName: config.agency.name,
    baseRetainerPkr,
    selectedServices,
    selectedCampaigns,
    selectedOptionalItems: selectedOptionals,
    deliverables: deliverablesList,
    exclusions: exclusionsList,
    contactEmail: config.agency.email,
    contactPhone: config.agency.phone,
    websiteUrl: config.agency.website,
  });

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    soundManager.playConfirm();
    setDownloadingPdf(true);
    try {
      await generateProposalPdf({
        config,
        selectedIngredientIds,
        selectedCampaignIds,
        selectedOptionalIds,
      });
      trackProposalEvent({ type: 'proposal_summary_download', slug: config.slug });
      setPdfDownloaded(true);
      window.setTimeout(() => setPdfDownloaded(false), 3000);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintSummary = () => {
    soundManager.playReceiptTick();
    soundManager.playConfirm();
    setPrintModalOpen(true);
    try {
      window.print();
    } catch {
      // Sandboxed iframe print handled cleanly by modal
    }
    trackProposalEvent({ type: 'contact_click', action: 'print_summary' });
  };

  const copyTextSafe = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const handleCopySummary = async () => {
    soundManager.playConfirm();
    await copyTextSafe(summaryText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
    trackProposalEvent({ type: 'contact_click', action: 'copy_summary' });
  };

  const conciseEmailSubject = `${config.clientName} x ${config.agency.name} · Priority Growth Retainer (${formatPkr(baseRetainerPkr)}/mo)`;
  const conciseEmailBody = [
    `Hi ${config.agency.name} Team,`,
    ``,
    `We reviewed the 8 chapter ${config.proposalName} for ${config.clientName} (${formatPkr(baseRetainerPkr)} / month).`,
    `Selected Core Services (${selectedServices.length}/8): ${
      selectedServices.length > 0 ? selectedServices.join(', ') : 'All 8 core growth services'
    }`,
    `Selected Campaign Tracks: ${
      selectedCampaigns.length > 0 ? selectedCampaigns.join(', ') : 'To be finalized'
    }`,
    `Optional Add Ons: ${
      selectedOptionals.length > 0
        ? selectedOptionals.map((o) => o.title).join(', ')
        : 'None selected'
    }`,
    ``,
    `Please share Month 1 shoot slots so we can kick off.`,
    `Contact: ${config.agency.phone} | ${config.agency.website}`,
  ].join('\n');

  const mailtoHref = `mailto:${config.agency.email}?subject=${encodeURIComponent(
    conciseEmailSubject,
  )}&body=${encodeURIComponent(conciseEmailBody)}`;

  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    config.agency.email,
  )}&su=${encodeURIComponent(conciseEmailSubject)}&body=${encodeURIComponent(conciseEmailBody)}`;

  const handleEmailTrigger = () => {
    soundManager.playConfirm();
    trackProposalEvent({ type: 'contact_click', action: 'email_rex_media' });
    setEmailModalOpen(true);
  };

  const whatsappMessage = encodeURIComponent(
    `Hi ${config.agency.name}, we reviewed the 8 chapter ${config.proposalName} (${formatPkr(baseRetainerPkr)}/mo) for ${config.clientName} (Selected Services: ${
      selectedServices.length
    }/8, Campaign Tracks: ${
      selectedCampaigns.length > 0 ? selectedCampaigns.join(', ') : 'None yet'
    }) and want to lock our Month 1 shoot slot.`,
  );
  const whatsappMeetingHref = `${config.agency.whatsappUrl}?text=${whatsappMessage}`;

  return (
    <section
      id="ch-08"
      aria-label="Chapter 08: The Growth Menu and Priority Booking"
      className="bg-[#F0EDE5] text-[#121212] border-b border-[#121212]/15"
    >
      {/* Part 1: The Growth Menu Quotation & Service Breakdown */}
      <div className="max-w-7xl mx-auto py-14 sm:py-20 lg:py-24 px-4 sm:px-6 md:px-12 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-3">
              Chapter 08 of 08 · Investment &amp; Priority Execution
            </p>
            <h2 className="font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95] text-[#121212]">
              YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.
            </h2>
          </div>

          <div className="bg-[#004643] text-[#F0EDE5] px-7 py-5 border-2 border-[#121212] shrink-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFCA28]">
              Confirmed Monthly Retainer
            </p>
            <p className="font-display text-4xl md:text-5xl tabular-nums mt-1">
              {formatPkr(baseRetainerPkr)}
              <span className="font-mono text-sm font-normal text-[#F0EDE5]/75"> / month</span>
            </p>
            <p className="font-mono text-[11px] text-[#F0EDE5]/75 mt-1">
              Full strategy + production + media buying + local SEO team
            </p>
          </div>
        </div>

        {/* Deliverables vs Exclusions (Single Column Monthly Deliverables List) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white border-2 border-[#121212] p-6 md:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#004643] font-semibold mb-5">
              16 Included Monthly Deliverables
            </p>
            <div data-testid="monthly-deliverables-list" className="grid grid-cols-1 gap-3 text-sm">
              {deliverablesList.map((item, idx) => (
                <div
                  key={item}
                  className="flex items-start gap-3 pb-2.5 border-b border-[#121212]/10 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs text-[#004643] font-bold tabular-nums mt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#121212] text-[#F0EDE5] p-6 md:p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFCA28] mb-4">
                Transparently Excluded From Base Retainer
              </p>
              <ul className="space-y-3 text-sm text-[#F0EDE5]/85">
                {exclusionsList.map((ex) => (
                  <li key={ex} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-[#FF9F1C] mt-0.5">•</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 pt-4 border-t border-[#F0EDE5]/15 text-xs text-[#F0EDE5]/65 leading-relaxed">
              Detailed scope remains subject to mutual agreement. Your {formatPkr(baseRetainerPkr)} base quotation is never silently altered.
            </p>
          </div>
        </div>

        {/* 7-Point Service Breakdown */}
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#004643] font-semibold mb-4">
            What You Gain From Every Pillar (Click any row to inspect)
          </p>
          <div className="divide-y divide-[#121212]/20 border-y-2 border-[#121212] bg-white">
            {services.map((srv) => {
              const isOpen = expandedServiceId === srv.id;
              return (
                <div key={srv.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      soundManager.playConfirm();
                      setExpandedServiceId(isOpen ? '' : srv.id);
                    }}
                    className="w-full px-4 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF4DE] transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#004643] block">
                        {srv.category}
                      </span>
                      <span className="font-display text-xl sm:text-2xl md:text-3xl text-[#121212]">
                        {srv.name}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-6 pb-6 pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-[#FAF8F4] border-t border-[#121212]/10">
                      <div className="p-3 bg-white border border-[#121212]/10">
                        <p className="font-mono uppercase text-[10px] text-[#991b1b] mb-1">
                          1. Cost of Ignoring This
                        </p>
                        <p className="text-[#121212]/85 leading-relaxed">{srv.problemSolved}</p>
                      </div>
                      <div className="p-3 bg-white border border-[#121212]/10">
                        <p className="font-mono uppercase text-[10px] text-[#004643] mb-1">
                          2. What Rex Media Executes
                        </p>
                        <p className="text-[#121212]/85 leading-relaxed">{srv.whatRexWillDo}</p>
                      </div>
                      <div className="p-3 bg-white border border-[#121212]/10">
                        <p className="font-mono uppercase text-[10px] text-[#004643] mb-1">
                          3. Profitability Impact
                        </p>
                        <p className="text-[#121212]/85 leading-relaxed">{srv.profitabilitySupport}</p>
                      </div>
                      <div className="p-3 bg-[#004643] text-[#F0EDE5]">
                        <p className="font-mono uppercase text-[10px] text-[#FFCA28] mb-1">
                          4. Owner Relief &amp; Peace of Mind
                        </p>
                        <p className="leading-relaxed">{srv.operationalPeaceOfMind}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Requirements */}
        <div className="bg-white border border-[#121212]/20 p-6 md:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#004643] font-semibold mb-1">
            Optional Add On Modules
          </p>
          <p className="text-sm text-[#121212]/75 mb-5">
            Toggle any add ons to include in your discussion ticket. Base retainer stays {formatPkr(baseRetainerPkr)} / month.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {optionalRequirements.map((opt) => {
              const selected = selectedOptionalIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    onToggleOptional(opt.id);
                  }}
                  className={`p-4 text-left border transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                    selected
                      ? 'bg-[#FFF4DE] border-[#121212]'
                      : 'bg-[#FAF8F4] border-[#121212]/15 hover:border-[#004643]'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-sm text-[#121212]">{opt.title}</p>
                    <p className="text-xs text-[#121212]/75 mt-1 leading-relaxed">
                      {opt.description}
                    </p>
                    <p className="font-mono text-[11px] text-[#004643] font-semibold mt-2">
                      {opt.configuredPricePkr !== null
                        ? formatPkr(opt.configuredPricePkr)
                        : 'Custom quotation required.'}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? 'bg-[#004643] text-[#F0EDE5] border-[#004643]'
                        : 'border-[#121212]/30'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Part 2: Order Your Growth Ticket & Direct Conversion */}
      <div className="bg-[#121212] text-[#F0EDE5] py-14 sm:py-20 px-4 sm:px-6 md:px-12 border-t border-[#F0EDE5]/15">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Summary Ticket */}
          <div className="lg:col-span-6 bg-[#F0EDE5] text-[#121212] p-5 sm:p-6 md:p-9 font-mono text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[#121212]/30 pb-4 mb-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#004643] font-bold">
                  Rex Unfold Priority Order Ticket
                </p>
                <h3 className="font-display text-3xl sm:text-4xl text-[#121212] mt-1">
                  ORDER YOUR GROWTH
                </h3>
              </div>

              <button
                type="button"
                data-cursor="OPEN"
                aria-label="Ring kitchen service bell"
                onClick={() => {
                  soundManager.playBell();
                  setBellRungCount((c) => c + 1);
                  onUnlockBellEgg();
                }}
                className="w-12 h-12 bg-[#FFCA28] border-2 border-[#121212] flex items-center justify-center hover:bg-[#FF9F1C] transition-colors cursor-pointer shrink-0"
              >
                <Bell className="w-5 h-5 text-[#121212]" />
              </button>
            </div>

            {bellRungCount > 0 && (
              <p className="mb-4 px-3 py-2 bg-[#FFCA28]/35 border border-[#121212]/25 text-xs">
                Order up! Service bell rung {bellRungCount} time{bellRungCount > 1 ? 's' : ''}. Our shoot crew is ready whenever you lock your slot.
              </p>
            )}

            <div className="space-y-4 border-b border-dashed border-[#121212]/25 pb-5 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase text-[#004643] mb-1">
                  Selected Core Services ({selectedServices.length}/8)
                </p>
                <ul className="space-y-1 text-xs">
                  {selectedServices.length > 0 ? (
                    selectedServices.map((item) => <li key={item}>• {item}</li>)
                  ) : (
                    <li>• All 8 core growth services included</li>
                  )}
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-[#004643] mb-1">
                  Selected Campaign Tracks ({selectedCampaigns.length})
                </p>
                <p className="text-xs">
                  {selectedCampaigns.length > 0
                    ? selectedCampaigns.join(', ')
                    : 'None selected yet in Chapter 06'}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-[#004643] mb-1">
                  Optional Add Ons ({selectedOptionals.length})
                </p>
                {selectedOptionals.length > 0 ? (
                  <ul className="space-y-1 text-xs">
                    {selectedOptionals.map((opt) => (
                      <li key={opt.title}>
                        • {opt.title} ·{' '}
                        {opt.pricePkr !== null ? formatPkr(opt.pricePkr) : 'Custom quotation required'}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs">None selected</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap justify-between items-baseline gap-2">
                <span className="font-bold">Confirmed Monthly Investment</span>
                <span className="font-display text-2xl sm:text-3xl tabular-nums text-[#004643]">
                  {formatPkr(baseRetainerPkr)} / mo
                </span>
              </div>
              <p className="text-[11px] text-[#121212]/70">
                Paid advertising spend is separate. Exploratory planning ticket, not a legally binding contract.
              </p>
            </div>
          </div>

          {/* Direct Action Panel */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
                Lock Your Month 1 Production Slot
              </p>
              <h3 className="font-display text-3xl sm:text-4xl md:text-5xl text-[#FFF4DE]">
                DON&apos;T GIVE RIVALS ANOTHER 30 DAYS IN MASKAN.
              </h3>
              <p className="text-sm sm:text-base text-[#F0EDE5]/80 mt-3 leading-relaxed">
                Every week without consistent reels, geo targeted ads, and Maps optimization loses orders to Burger Lab, Burger O&apos;Clock, Builder Burger, Delizia, and OPTP. Reach us directly on WhatsApp, phone, or email to book Shoot #1.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <MagneticButton
                type="button"
                cursorMode="OPEN"
                onClick={() => {
                  soundManager.playReceiptTick();
                  soundManager.playConfirm();
                  setTicketPrinted(true);
                  trackProposalEvent({ type: 'contact_click', action: 'express_interest_ticket' });
                  window.setTimeout(() => {
                    ticketRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 60);
                }}
                className="px-5 min-h-[48px] bg-[#FFCA28] text-[#121212] font-bold text-sm uppercase tracking-[0.06em] hover:bg-[#FF9F1C] transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Lock Month 1 Growth Plan</span>
              </MagneticButton>

              <a
                href={config.agency.bookingUrl || whatsappMeetingHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  soundManager.playConfirm();
                  trackProposalEvent({ type: 'contact_click', action: 'request_meeting' });
                }}
                className="px-5 min-h-[48px] bg-[#004643] text-[#F0EDE5] font-semibold text-sm uppercase tracking-[0.06em] hover:bg-[#005a56] transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 text-[#FFCA28] shrink-0" />
                <span>WhatsApp Meeting</span>
              </a>

              <a
                href={`tel:${config.agency.phone}`}
                onClick={() => {
                  soundManager.playConfirm();
                  trackProposalEvent({ type: 'contact_click', action: 'call_rex_media' });
                }}
                className="px-5 min-h-[48px] border border-[#F0EDE5]/30 text-[#F0EDE5] font-medium text-sm hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#FFCA28] shrink-0" />
                <span>Call {config.agency.phone}</span>
              </a>

              <a
                href={mailtoHref}
                onClick={handleEmailTrigger}
                className="px-5 min-h-[48px] border border-[#F0EDE5]/30 text-[#F0EDE5] font-medium text-sm hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors flex items-center justify-center gap-2.5 text-center sm:whitespace-nowrap"
              >
                <Mail className="w-4 h-4 text-[#FFCA28] shrink-0" />
                <span>Email {config.agency.email}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-4 min-h-[48px] bg-[#1A1A1A] border border-[#F0EDE5]/25 text-[#F0EDE5] font-mono text-xs uppercase tracking-[0.1em] hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#4ade80]" />
                    <span>Summary Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrintSummary}
                className="px-4 min-h-[48px] bg-[#1A1A1A] border border-[#F0EDE5]/25 text-[#F0EDE5] font-mono text-xs uppercase tracking-[0.1em] hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#FFCA28]" />
                <span>Print Summary</span>
              </button>

              <a
                href={config.agency.website}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  soundManager.playConfirm();
                  trackProposalEvent({ type: 'contact_click', action: 'visit_rex_media' });
                }}
                className="px-3 min-h-[48px] border border-[#F0EDE5]/30 text-[#F0EDE5] font-mono text-xs uppercase tracking-[0.08em] hover:border-[#FFCA28] hover:text-[#FFCA28] transition-colors flex items-center justify-center gap-1.5 text-center whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>www.rexmedia.ae</span>
              </a>
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="w-full px-6 min-h-[50px] bg-[#1A1A1A] border-2 border-[#FFCA28]/70 text-[#FFCA28] font-mono text-xs uppercase tracking-[0.14em] hover:bg-[#FFCA28] hover:text-[#121212] transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              {pdfDownloaded ? (
                <>
                  <Check className="w-4 h-4 text-[#4ade80]" />
                  <span>Branded Proposal Downloaded (.PDF)</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    {downloadingPdf
                      ? 'Generating Branded Proposal (.PDF)...'
                      : 'Download Full Proposal (.PDF with Hyperlinks)'}
                  </span>
                </>
              )}
            </button>

            {ticketPrinted && (
              <div
                ref={ticketRef}
                className="border-2 border-[#FFCA28] bg-[#004643]/45 p-5 sm:p-6 space-y-3"
              >
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFCA28]">
                  Priority Ticket Prepared
                </p>
                <h4 className="font-display text-2xl sm:text-3xl text-[#FFF4DE]">
                  THANK YOU, ONE CHEESE AWAY.
                </h4>
                <p className="text-sm text-[#F0EDE5]/85 leading-relaxed">
                  Reach our team right now at <strong>{config.agency.phone}</strong> or{' '}
                  <strong>{config.agency.email}</strong>, or send this summary via WhatsApp or Email below.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={whatsappMeetingHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 min-h-[40px] bg-[#FFCA28] text-[#121212] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#FF9F1C]"
                  >
                    Send via WhatsApp
                  </a>
                  <a
                    href={mailtoHref}
                    onClick={handleEmailTrigger}
                    className="inline-flex items-center px-4 min-h-[40px] border border-[#FFCA28] text-[#FFCA28] font-mono text-xs uppercase tracking-wider hover:bg-[#FFCA28] hover:text-[#121212]"
                  >
                    Open in Email
                  </a>
                  <button
                    type="button"
                    onClick={handlePrintSummary}
                    className="inline-flex items-center px-4 min-h-[40px] border border-[#F0EDE5]/35 text-[#F0EDE5] font-mono text-xs uppercase tracking-wider hover:border-[#FFCA28] hover:text-[#FFCA28] cursor-pointer"
                  >
                    Print / Save PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Part 3: Final Cinematic Footer */}
      <footer className="bg-[#000000] text-[#F0EDE5] pt-16 sm:pt-20 pb-14 px-4 sm:px-6 md:px-12 border-t border-[#F0EDE5]/15">
        <div className="max-w-5xl mx-auto text-center space-y-7">
          <div className="flex justify-center">
            <RexDinosaurMark
              className="w-20 h-20 sm:w-24 sm:h-24"
              onEasterEggUnlock={onDinoEasterEgg}
            />
          </div>

          <h3 className="font-display text-4xl sm:text-6xl md:text-7xl leading-[0.94] text-[#FFF4DE]">
            LET&apos;S MAKE ONE CHEESE AWAY IMPOSSIBLE TO IGNORE.
          </h3>

          <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-[#F0EDE5]/75 leading-relaxed">
            More than content. More than advertising. A complete growth engine built to claim cravings, beat Karachi rivals, and fill tables in Maskan.
          </p>

          {allChaptersVisited && (
            <div className="max-w-lg mx-auto p-3.5 border border-[#004643] bg-[#004643]/30 text-xs font-mono text-[#FFF4DE]">
              Full 8 Chapter Dossier Explored · Ready for Shoot #1.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                soundManager.playReceiptTick();
                setTicketRevealed((prev) => !prev);
                onUnlockKitchenTicketEgg();
              }}
              className="min-h-[40px] px-3 py-2 text-[#F0EDE5]/60 hover:text-[#FFCA28] underline underline-offset-4 cursor-pointer"
            >
              Production Ticket #042
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playTransition();
                onRestartExperience();
              }}
              className="inline-flex items-center gap-2 min-h-[40px] px-3 py-2 text-[#F0EDE5]/75 hover:text-[#FFCA28] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart Experience</span>
            </button>
          </div>

          {ticketRevealed && (
            <div className="max-w-md mx-auto bg-[#F0EDE5] text-[#121212] p-4 font-mono text-xs text-left">
              <p className="font-bold text-[#004643] mb-1">PRODUCTION TICKET #042 // SPECIAL NOTE</p>
              <p>
                1x Studio Growth Production · 0x Generic Templates · Served hot in Maskan, Gulshan e Iqbal.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#F0EDE5]/15 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-xs text-[#F0EDE5]/65">
            <a href={config.agency.website} target="_blank" rel="noopener noreferrer" className="min-h-[40px] inline-flex items-center px-2 hover:text-[#FFCA28]">
              www.rexmedia.ae
            </a>
            <a
              href={mailtoHref}
              onClick={handleEmailTrigger}
              className="min-h-[40px] inline-flex items-center px-2 hover:text-[#FFCA28]"
            >
              {config.agency.email}
            </a>
            <a href={`tel:${config.agency.phone}`} className="min-h-[40px] inline-flex items-center px-2 hover:text-[#FFCA28]">
              {config.agency.phone}
            </a>
            <a href={config.agency.whatsappUrl} target="_blank" rel="noopener noreferrer" className="min-h-[40px] inline-flex items-center px-2 hover:text-[#FFCA28]">
              WhatsApp
            </a>
            <a href={config.agency.instagram} target="_blank" rel="noopener noreferrer" className="min-h-[40px] inline-flex items-center px-2 hover:text-[#FFCA28]">
              @rexmedia.ae
            </a>
          </div>
        </div>
      </footer>

      {/* Direct Email Inquiry Composer Modal (Fixes iframe mailto blockers) */}
      {emailModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Send Proposal Email to Rex Media"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEmailModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 no-print"
        >
          <div className="max-w-xl w-full bg-[#141414] text-[#F0EDE5] border-2 border-[#FFCA28] p-5 sm:p-7 space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#F0EDE5]/15 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFCA28]">
                  Direct Email Inquiry · {config.agency.name}
                </p>
                <h4 className="font-display text-3xl text-[#FFF4DE] mt-1">
                  SEND TO {config.agency.email.toUpperCase()}
                </h4>
              </div>
              <button
                type="button"
                aria-label="Close email dialog"
                onClick={() => setEmailModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center border border-[#F0EDE5]/25 hover:border-[#FFCA28] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#1C1C1C] border border-[#F0EDE5]/15 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#FFCA28] block">To</span>
                  <span className="font-mono text-sm text-[#FFF4DE]">{config.agency.email}</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await copyTextSafe(config.agency.email);
                    setCopiedEmailField('address');
                    window.setTimeout(() => setCopiedEmailField(null), 2000);
                  }}
                  className="px-3 min-h-[34px] border border-[#FFCA28]/40 text-[#FFCA28] font-mono text-[11px] uppercase hover:bg-[#FFCA28] hover:text-[#121212] cursor-pointer"
                >
                  {copiedEmailField === 'address' ? 'Copied!' : 'Copy Email'}
                </button>
              </div>

              <div className="p-3 bg-[#1C1C1C] border border-[#F0EDE5]/15">
                <span className="font-mono text-[10px] uppercase text-[#FFCA28] block mb-1">
                  Subject
                </span>
                <p className="text-[#FFF4DE] font-medium">{conciseEmailSubject}</p>
              </div>

              <div className="p-3 bg-[#1C1C1C] border border-[#F0EDE5]/15">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[10px] uppercase text-[#FFCA28]">
                    Pre Filled Message
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await copyTextSafe(conciseEmailBody);
                      setCopiedEmailField('body');
                      window.setTimeout(() => setCopiedEmailField(null), 2000);
                    }}
                    className="px-2.5 py-1 border border-[#F0EDE5]/25 text-[#F0EDE5] font-mono text-[10px] uppercase hover:border-[#FFCA28] hover:text-[#FFCA28] cursor-pointer"
                  >
                    {copiedEmailField === 'body' ? 'Message Copied!' : 'Copy Message'}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-[#F0EDE5]/85 leading-relaxed">
                  {conciseEmailBody}
                </pre>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <a
                href={gmailComposeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 min-h-[46px] bg-[#FFCA28] text-[#121212] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#FF9F1C] flex items-center justify-center gap-2 text-center"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Open in Gmail Web</span>
              </a>

              <a
                href={mailtoHref}
                className="px-4 min-h-[46px] bg-[#004643] text-[#F0EDE5] font-mono text-xs uppercase tracking-wider hover:bg-[#005a56] flex items-center justify-center gap-2 text-center"
              >
                <Mail className="w-4 h-4 text-[#FFCA28] shrink-0" />
                <span>Open Mail App</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Print & Executive Summary Preview Modal */}
      {printModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Printable Proposal Summary Preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrintModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 no-print"
        >
          <div className="max-w-2xl w-full bg-[#F0EDE5] text-[#121212] border-2 border-[#121212] p-5 sm:p-8 space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#121212] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#004643] font-bold">
                  {config.agency.name} × {config.clientName} · Printable Summary
                </p>
                <h4 className="font-display text-3xl text-[#121212] mt-1">
                  {config.proposalName.toUpperCase()} ({formatPkr(baseRetainerPkr)} / MO)
                </h4>
              </div>
              <button
                type="button"
                aria-label="Close print preview"
                onClick={() => setPrintModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center border border-[#121212]/30 hover:bg-[#121212] hover:text-[#FFCA28] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-mono text-xs bg-white border border-[#121212]/20 p-4 leading-relaxed max-h-[45vh] overflow-y-auto">
              {summaryText}
            </pre>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  try {
                    window.print();
                  } catch {
                    // ignore
                  }
                }}
                className="px-4 min-h-[46px] bg-[#121212] text-[#FFCA28] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#222] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Page</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-4 min-h-[46px] bg-[#004643] text-[#F0EDE5] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#005a56] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#FFCA28]" />
                <span>Download Branded PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

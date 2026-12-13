import { jsPDF } from 'jspdf';
import { CHAPTERS, ProposalClientConfig } from '../config/proposals';
import { formatPkr } from './calculators';
import { REX_LOGO_URL } from '../components/brand/RexDinosaurMark';

export interface GenerateProposalPdfInput {
  config: ProposalClientConfig;
  selectedIngredientIds: string[];
  selectedCampaignIds: string[];
  selectedOptionalIds: string[];
}

type RgbTuple = [number, number, number];

const COLORS = {
  charcoal: [18, 18, 18] as RgbTuple,
  black: [0, 0, 0] as RgbTuple,
  panelDark: [26, 26, 26] as RgbTuple,
  teal: [0, 70, 67] as RgbTuple,
  tealDark: [0, 44, 42] as RgbTuple,
  gold: [255, 202, 40] as RgbTuple,
  orange: [255, 159, 28] as RgbTuple,
  ivory: [240, 237, 229] as RgbTuple,
  cream: [255, 244, 222] as RgbTuple,
  white: [255, 255, 255] as RgbTuple,
  mutedLight: [195, 190, 180] as RgbTuple,
  mutedDark: [85, 85, 85] as RgbTuple,
  green: [74, 222, 128] as RgbTuple,
};

async function loadImageDataUrl(
  url: string,
  format: 'PNG' | 'JPEG' = 'PNG',
): Promise<string | null> {
  if (typeof window === 'undefined' || !url) return null;
  try {
    return await new Promise<string | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = window.setTimeout(() => resolve(null), 2500);

      img.onload = () => {
        window.clearTimeout(timer);
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 400;
          canvas.height = img.naturalHeight || 400;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0);
          resolve(
            canvas.toDataURL(
              format === 'JPEG' ? 'image/jpeg' : 'image/png',
              0.9,
            ),
          );
        } catch {
          resolve(null);
        }
      };

      img.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };

      img.src = url;
    });
  } catch {
    return null;
  }
}

function drawDarkPageShell(
  doc: jsPDF,
  pageNumber: number,
  totalPages: number,
  config: ProposalClientConfig,
  rexLogoData: string | null,
) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Base charcoal canvas
  doc.setFillColor(...COLORS.charcoal);
  doc.rect(0, 0, w, h, 'F');

  // Top cheddar accent strip
  doc.setFillColor(...COLORS.gold);
  doc.rect(0, 0, w, 2.2, 'F');

  // Top editorial bar
  doc.setFillColor(...COLORS.black);
  doc.rect(0, 2.2, w, 13, 'F');

  if (rexLogoData) {
    try {
      doc.addImage(rexLogoData, 'PNG', 12, 4.6, 8, 8);
    } catch {
      // ignore image error
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.cream);
  doc.text('REX UNFOLD', rexLogoData ? 22 : 12, 10.2);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.gold);
  doc.text(
    `${config.clientName.toUpperCase()}  |  ${config.proposalName.toUpperCase()}`,
    w - 12,
    10.2,
    { align: 'right' },
  );

  // Bottom contact footer with clickable hyperlinks
  const fy = h - 11;
  doc.setFillColor(...COLORS.black);
  doc.rect(0, fy, w, 11, 'F');
  doc.setDrawColor(60, 60, 60);
  doc.line(0, fy, w, fy);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('www.rexmedia.ae', 12, fy + 6.8, { url: config.agency.website });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 43, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.email, 47, fy + 6.8, {
    url: `mailto:${config.agency.email}`,
  });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 89, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.phone, 93, fy + 6.8, {
    url: `tel:${config.agency.phone}`,
  });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 121, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('WhatsApp', 125, fy + 6.8, { url: config.agency.whatsappUrl });

  doc.setTextColor(...COLORS.mutedLight);
  doc.text(`PAGE ${pageNumber} OF ${totalPages}`, w - 12, fy + 6.8, { align: 'right' });
}

function drawLightPageShell(
  doc: jsPDF,
  pageNumber: number,
  totalPages: number,
  config: ProposalClientConfig,
  rexLogoData: string | null,
) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Base warm ivory canvas
  doc.setFillColor(...COLORS.ivory);
  doc.rect(0, 0, w, h, 'F');

  // Top dark header matching website
  doc.setFillColor(...COLORS.charcoal);
  doc.rect(0, 0, w, 15.2, 'F');
  doc.setFillColor(...COLORS.gold);
  doc.rect(0, 0, w, 2.2, 'F');

  if (rexLogoData) {
    try {
      doc.addImage(rexLogoData, 'PNG', 12, 4.6, 8, 8);
    } catch {
      // ignore
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.cream);
  doc.text('REX UNFOLD', rexLogoData ? 22 : 12, 10.2);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.gold);
  doc.text(
    `${config.clientName.toUpperCase()}  |  CONFIRMED RETAINER: ${formatPkr(config.commercial.baseRetainerPkr)} / MO`,
    w - 12,
    10.2,
    { align: 'right' },
  );

  // Bottom bar with clickable links
  const fy = h - 11;
  doc.setFillColor(...COLORS.charcoal);
  doc.rect(0, fy, w, 11, 'F');

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('www.rexmedia.ae', 12, fy + 6.8, { url: config.agency.website });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 43, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.email, 47, fy + 6.8, {
    url: `mailto:${config.agency.email}`,
  });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 89, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.phone, 93, fy + 6.8, {
    url: `tel:${config.agency.phone}`,
  });
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('|', 121, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('WhatsApp', 125, fy + 6.8, { url: config.agency.whatsappUrl });

  doc.setTextColor(...COLORS.mutedLight);
  doc.text(`PAGE ${pageNumber} OF ${totalPages}`, w - 12, fy + 6.8, { align: 'right' });
}

function drawChapterBadge(
  doc: jsPDF,
  x: number,
  y: number,
  label: string,
  darkBg = true,
) {
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...(darkBg ? COLORS.gold : COLORS.teal));
  doc.text(label.toUpperCase(), x, y);
}

export async function generateProposalPdf(
  input: GenerateProposalPdfInput,
): Promise<void> {
  const { config, selectedIngredientIds, selectedCampaignIds, selectedOptionalIds } =
    input;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const [rexLogoData, clientLogoData, heroBurgerData] = await Promise.all([
    loadImageDataUrl(REX_LOGO_URL, 'PNG'),
    loadImageDataUrl(config.clientLogoUrl, 'JPEG'),
    loadImageDataUrl(config.assetManifest.conceptVisuals[0]?.path || '', 'JPEG'),
  ]);

  const w = doc.internal.pageSize.getWidth(); // 210mm
  const totalPages = 4;

  // =========================================================================
  // PAGE 1: CH 01 URGENT WAKE-UP + CH 02 BRAND RECEIPT & 11 GROWTH LEAKS
  // =========================================================================
  drawDarkPageShell(doc, 1, totalPages, config, rexLogoData);

  let y = 24;

  // Client Crest + Proposal Metadata
  if (clientLogoData) {
    try {
      doc.setDrawColor(...COLORS.gold);
      doc.setLineWidth(0.5);
      doc.addImage(clientLogoData, 'JPEG', 12, y - 2, 16, 16);
      doc.rect(12, y - 2, 16, 16);
    } catch {
      // ignore
    }
  }

  const headerTextX = clientLogoData ? 32 : 12;
  drawChapterBadge(doc, headerTextX, y + 2, 'CHAPTER 01 OF 10  //  THE URGENT WAKE-UP');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.cream);
  doc.text(`${config.clientName} x ${config.agency.name}`, headerTextX, y + 7.5);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    `${config.location}   |   Snapshot: ${config.instagramSnapshot.snapshotDate}`,
    headerTextX,
    y + 12.2,
  );

  // Hero Visual on top-right
  if (heroBurgerData) {
    try {
      doc.setDrawColor(...COLORS.gold);
      doc.setLineWidth(0.5);
      doc.addImage(heroBurgerData, 'JPEG', w - 62, y - 2, 50, 38);
      doc.rect(w - 62, y - 2, 50, 38);
    } catch {
      // ignore
    }
  }

  y += 22;

  // Main Urgent Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...COLORS.cream);
  const heroTitleLines = doc.splitTextToSize(config.mainHeadline, w - (heroBurgerData ? 80 : 24));
  doc.text(heroTitleLines, 12, y);
  y += heroTitleLines.length * 8.2 + 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.gold);
  const subLines = doc.splitTextToSize(config.secondaryHeadline, w - 24);
  doc.text(subLines, 12, y);
  y += subLines.length * 5.2 + 3;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...COLORS.ivory);
  const wakeParagraph = doc.splitTextToSize(
    `Right now across Gulshan-e-Iqbal and Maskan, diners craving melted cheddar and seared smash patties are scrolling Instagram, TikTok, and Google Maps. Without an active conversion engine, Burger Lab, Burger O'Clock, Builder Burger, Delizia, and OPTP capture that appetite first—every single night you stay quiet.`,
    w - 24,
  );
  doc.text(wakeParagraph, 12, y);
  y += wakeParagraph.length * 4.2 + 4;

  // 4 Immediate Gains 2x2 Grid
  const gains = [
    {
      title: '01. STOP IDLE TABLES',
      desc: '20 original assets & up to 32 multi-platform reels/month keep One Cheese Away top-of-mind before dinner rush.',
    },
    {
      title: '02. RECLAIM LOCAL DEMAND',
      desc: 'Geo-fenced Meta Ads, Google Maps & AI Search capture Maskan & Gulshan buyers actively hunting burgers tonight.',
    },
    {
      title: '03. PROTECT MARGIN',
      desc: 'Margin-checked bundles raise average ticket size instead of margin-killing blanket delivery-app discounts.',
    },
    {
      title: '04. ZERO OWNER BURNOUT',
      desc: 'One planned monthly shoot replaces daily filming chaos, inbox scrambling, and ad-hoc post boosting.',
    },
  ];

  const gainW = (w - 28) / 2;
  gains.forEach((g, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = 12 + col * (gainW + 4);
    const gy = y + row * 18;
    doc.setFillColor(...COLORS.panelDark);
    doc.setDrawColor(55, 55, 55);
    doc.rect(gx, gy, gainW, 16, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.gold);
    doc.text(g.title, gx + 3, gy + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.ivory);
    const glines = doc.splitTextToSize(g.desc, gainW - 6);
    doc.text(glines, gx + 3, gy + 9.5);
  });

  y += 40;

  // CH 02 Teal Audit Band
  doc.setFillColor(...COLORS.teal);
  doc.rect(12, y, w - 24, 34, 'F');
  doc.setDrawColor(...COLORS.gold);
  doc.rect(12, y, w - 24, 34);

  drawChapterBadge(doc, 16, y + 6, 'CHAPTER 02 OF 10  //  BRAND RECEIPT & REVENUE LEAK');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(...COLORS.white);
  doc.text('170K PEAK PROVES DEMAND. 3,661 MEDIAN SHOWS THE LEAK.', 16, y + 13);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...COLORS.cream);
  doc.text(
    `Followers: ${config.instagramSnapshot.followers.toLocaleString()}  |  Posts: ${config.instagramSnapshot.posts}  |  50K+ Reels: ${config.instagramSnapshot.reelsAbove50k}  |  Avg Views*: ${config.instagramSnapshot.averageViews.toLocaleString()}  |  Median*: ${config.instagramSnapshot.medianViews.toLocaleString()}`,
    16,
    y + 19.5,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ivory);
  const leakLine = doc.splitTextToSize(
    `31 out of 69 sampled reels drop below 3,000 views—leaving hungry Gulshan diners unaware for most of the month. Locking 1 planned monthly production shoot (8 reels + 12 statics across 4 platforms) stabilizes weekly order flow.`,
    w - 32,
  );
  doc.text(leakLine, 16, y + 25);

  y += 40;

  // 11 Strategic Fix Points Compact Table
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('11 STRATEGIC GROWTH LEAKS REX MEDIA FIXES FOR YOU:', 12, y);
  y += 4;

  const oppColW = (w - 28) / 2;
  config.opportunities.forEach((opp, idx) => {
    const col = idx < 6 ? 0 : 1;
    const row = idx < 6 ? idx : idx - 6;
    const ox = 12 + col * (oppColW + 4);
    const oy = y + row * 10.5;
    doc.setFillColor(...COLORS.panelDark);
    doc.rect(ox, oy, oppColW, 9.2, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.gold);
    doc.text(`${String(idx + 1).padStart(2, '0')}. ${opp.title}`, ox + 2.5, oy + 3.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    doc.setTextColor(...COLORS.mutedLight);
    const shortFix = doc.splitTextToSize(opp.ownerBenefit, oppColW - 5);
    doc.text(shortFix[0], ox + 2.5, oy + 7.5);
  });

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    '*Preliminary screenshot-based estimates requiring account verification. Private Insights are not assumed.',
    12,
    279,
  );

  // =========================================================================
  // PAGE 2: CH 03 (5 RIVALS), CH 04 (GROWTH BURGER), CH 05 (CREATIVE BLITZ)
  // =========================================================================
  doc.addPage();
  drawDarkPageShell(doc, 2, totalPages, config, rexLogoData);

  y = 22;
  drawChapterBadge(doc, 12, y, 'CHAPTER 03 OF 10  //  DIRECT KARACHI COMPETITION');
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...COLORS.cream);
  doc.text("YOUR RIVALS AREN'T WAITING. NEITHER CAN YOU.", 12, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    "Every silent night transfers local Maskan & Gulshan cravings to these 5 direct brands—and how we counter them:",
    12,
    y,
  );
  y += 5;

  const rivalMatrix = [
    {
      brand: 'Burger Lab (99.2K · 2014)',
      threat: 'Always-on smash visual hooks, high-frequency delivery retargeting, and strong Maps prominence.',
      counter: 'Win Maskan locally with tighter macro cheese-pull craft & hyper-local geo-fenced Meta ads.',
    },
    {
      brand: "Burger O'Clock (62.4K · 2015)",
      threat: 'Aggressive late-night craving positioning, combo offers, and steady Karachi creator seeding.',
      counter: 'Launch Midnight Cravings & vetted Gulshan micro-creator dining nights before weekend rush.',
    },
    {
      brand: 'Builder Burger (@builderburger.pk)',
      threat: 'Distinctive craft-burger framing and strong appeal among younger Gulshan diner groups.',
      counter: 'Build a founder/kitchen personality series plus Double Trouble & Student Special combos.',
    },
    {
      brand: 'Delizia (@deliziapk · 2014)',
      threat: 'Polished indulgence visuals capturing evening treat and dessert/savory wallet share.',
      counter: 'Elevate studio lighting & ASMR texture reels so melted cheddar looks unmistakably craveable.',
    },
    {
      brand: 'OPTP (@optppakistan · 1998)',
      threat: 'Massive QSR recall, Google search dominance on "burgers near me", and fast ordering funnels.',
      counter: 'Optimize Google Business Profile, AI Search schema, and a friction-free 2-tap website menu.',
    },
  ];

  rivalMatrix.forEach((r) => {
    doc.setFillColor(...COLORS.panelDark);
    doc.setDrawColor(50, 50, 50);
    doc.rect(12, y, w - 24, 15.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.gold);
    doc.text(doc.splitTextToSize(r.brand, 35), 14.5, y + 5.8);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.orange);
    doc.text('WHY THEY STEAL ORDERS:', 52, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(r.threat, 64), 52, y + 8.6);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.green);
    doc.text('ONE CHEESE AWAY COUNTER:', 122, y + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.cream);
    doc.text(doc.splitTextToSize(r.counter, 72), 122, y + 8.6);

    y += 17;
  });

  y += 4;
  drawChapterBadge(doc, 12, y, 'CHAPTER 04 OF 10  //  8-LAYER GROWTH ARCHITECTURE');
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.cream);
  doc.text('WHY HALF A SYSTEM LOSES MONEY (YOUR STACK SELECTIONS)', 12, y);
  y += 5;

  const burgerColW = (w - 28) / 2;
  config.burgerIngredients.forEach((ing, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 12 + col * (burgerColW + 4);
    const by = y + row * 12;
    const isSelected = selectedIngredientIds.includes(ing.id);

    doc.setFillColor(...(isSelected ? COLORS.tealDark : COLORS.panelDark));
    doc.setDrawColor(...(isSelected ? COLORS.gold : ([50, 50, 50] as RgbTuple)));
    doc.rect(bx, by, burgerColW, 10.5, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...(isSelected ? COLORS.gold : COLORS.mutedLight));
    doc.text(
      `${isSelected ? '[ACTIVE]' : '[RECOMMENDED]'} ${ing.culinaryName.toUpperCase()}`,
      bx + 2.5,
      by + 4,
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.cream);
    doc.text(ing.marketingDiscipline, bx + 2.5, by + 8.2);
  });

  y += 52;
  drawChapterBadge(doc, 12, y, 'CHAPTER 05 OF 10  //  PRODUCTION & 4-PLATFORM DISTRIBUTION BLITZ');
  y += 6;
  doc.setFillColor(...COLORS.teal);
  doc.rect(12, y, w - 24, 34, 'F');
  doc.setDrawColor(...COLORS.gold);
  doc.rect(12, y, w - 24, 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.cream);
  doc.text('ONE PLANNED MONTHLY SHOOT = 8 REELS + 12 STATICS -> UP TO 32 PLACEMENTS', 16, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ivory);
  const platLines = doc.splitTextToSize(
    '• Instagram: Primary craving showcase, carousel statics & Maskan geo-tags.\n' +
      '• Facebook: Karachi family reach & direct clickable order menu links.\n' +
      '• TikTok: 0.4s cheese-pull hook cuts built for campus cravings & shares.\n' +
      '• YouTube Shorts: Search-indexed ("Best cheeseburger in Gulshan Karachi") discovery.',
    w - 32,
  );
  doc.text(platLines, 16, y + 13);

  // =========================================================================
  // PAGE 3: CH 06 FUNNEL, CH 07 SEARCH/REVIEWS, CH 08 BUZZ, CH 09 ROADMAP
  // =========================================================================
  doc.addPage();
  drawLightPageShell(doc, 3, totalPages, config, rexLogoData);

  y = 22;
  drawChapterBadge(doc, 12, y, 'CHAPTER 06 OF 10  //  CONVERSION FUNNEL & UNIT ECONOMICS', false);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.charcoal);
  doc.text("VIEWS DON'T PAY KITCHEN RENT. ORDERS DO.", 12, y);
  y += 5;

  const funnelSteps = [
    { name: '1. DISCOVER', txt: 'Geo-ads & Gulshan Maps capture hungry buyers first.' },
    { name: '2. CRAVE', txt: 'Macro cheese-pull reels + margin-checked bundles.' },
    { name: '3. TRUST', txt: 'Founder series, food vloggers & fresh 5-star reviews.' },
    { name: '4. CONVERT', txt: 'Meta Pixel/CAPI + 2-tap mobile ordering checkout.' },
    { name: '5. REPEAT', txt: 'Retargeting + Cheese Drop alerts lift repeat revenue.' },
  ];
  const fW = (w - 32) / 5;
  funnelSteps.forEach((fs, idx) => {
    const fx = 12 + idx * (fW + 2);
    doc.setFillColor(...COLORS.charcoal);
    doc.rect(fx, y, fW, 22, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.gold);
    doc.text(fs.name, fx + 2, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(fs.txt, fW - 4), fx + 2, y + 9.5);
  });

  y += 28;
  drawChapterBadge(doc, 12, y, 'CHAPTER 07 OF 10  //  SEARCH, GOOGLE MAPS & WEBSITE CONVERSION', false);
  y += 6;
  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.charcoal);
  doc.rect(12, y, w - 24, 26, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.teal);
  doc.text('CAPTURE "BEST BURGERS NEAR MASKAN" BEFORE RIVALS TAKE THE CLICK', 16, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(
    doc.splitTextToSize(
      `• Verified Baseline: ${config.storeProfile.address} | Maps: ${config.storeProfile.googleMapsRating} | Foodpanda: ${config.storeProfile.foodpandaRating} | ${config.storeProfile.operatingHoursNote}\n` +
        '• In-store table QR cards turning happy dining tables into steady 5-star Google trust\n' +
        '• 2-Tap mobile checkout care: best sellers & Smash Fix combos upfront, reducing DM friction & cart drop-off.',
      w - 32,
    ),
    16,
    y + 11.5,
  );

  y += 32;
  drawChapterBadge(doc, 12, y, 'CHAPTER 08 OF 10  //  KARACHI BUZZ, SPECIALS MENU & LOYALTY', false);
  y += 6;
  const spW = (w - 28) / 2;
  config.specialsMenu.forEach((sp, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 12 + col * (spW + 4);
    const sy = y + row * 17;
    const chosen = selectedCampaignIds.includes(sp.id);

    doc.setFillColor(...(chosen ? COLORS.charcoal : COLORS.white));
    doc.setDrawColor(...(chosen ? COLORS.gold : COLORS.charcoal));
    doc.rect(sx, sy, spW, 15.2, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...(chosen ? COLORS.gold : COLORS.teal));
    doc.text(`${chosen ? '[SELECTED] ' : ''}${sp.name}`, sx + 3, sy + 5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...(chosen ? COLORS.ivory : COLORS.charcoal));
    doc.text(doc.splitTextToSize(`${sp.concept} (${sp.marginNote})`, spW - 6), sx + 3, sy + 9);
  });

  y += 39;
  drawChapterBadge(doc, 12, y, 'CHAPTER 09 OF 10  //  6-MONTH COMPOUNDING EXECUTION ROADMAP', false);
  y += 6;

  config.roadmap.forEach((rm) => {
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(190, 185, 175);
    doc.rect(12, y, w - 24, 15.5, 'FD');
    doc.setFillColor(...COLORS.teal);
    doc.rect(12, y, 28, 15.5, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.gold);
    doc.text(rm.label.toUpperCase(), 26, y + 6.8, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...COLORS.cream);
    doc.text(doc.splitTextToSize(rm.title, 24), 26, y + 11, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.charcoal);
    doc.text(doc.splitTextToSize(rm.objective, w - 70), 43, y + 5.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.mutedDark);
    doc.text(
      doc.splitTextToSize(`Benefit: ${rm.businessBenefit} | Relief: ${rm.ownerBenefit}`, w - 70),
      43,
      y + 11.2,
    );

    y += 17;
  });

  // =========================================================================
  // PAGE 4: CH 10 INVESTMENT (PKR 350,000), DELIVERABLES & CLICKABLE CTAS
  // =========================================================================
  doc.addPage();
  drawDarkPageShell(doc, 4, totalPages, config, rexLogoData);

  y = 22;
  drawChapterBadge(doc, 12, y, 'CHAPTER 10 OF 10  //  THE GROWTH MENU & PRIORITY BOOKING');
  y += 6;

  // Big Headline + PKR 350,000 Quotation Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...COLORS.cream);
  doc.text('LESS THAN ONE JUNIOR TEAM. ONE COMPLETE ENGINE.', 12, y);
  y += 5;

  doc.setFillColor(...COLORS.teal);
  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.7);
  doc.rect(12, y, w - 24, 24, 'FD');
  doc.setLineWidth(0.2);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('CONFIRMED MONTHLY GROWTH PARTNERSHIP RETAINER', 16, y + 6.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...COLORS.white);
  doc.text(`${formatPkr(config.commercial.baseRetainerPkr)} / month`, 16, y + 15.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.cream);
  doc.text(
    'Replaces videographer + editor + designer + media buyer + SEO specialist. Paid ad spend billed directly to Meta/Google.',
    16,
    y + 20.8,
  );

  y += 30;

  // 16 Included Monthly Deliverables (2 columns)
  doc.setFillColor(...COLORS.ivory);
  doc.rect(12, y, w - 24, 58, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.teal);
  doc.text('16 INCLUDED MONTHLY DELIVERABLES', 16, y + 6);

  const delW = (w - 36) / 2;
  config.commercial.deliverablesList.forEach((item, idx) => {
    const col = idx < 8 ? 0 : 1;
    const row = idx < 8 ? idx : idx - 8;
    const dx = 16 + col * (delW + 4);
    const dy = y + 12 + row * 5.6;
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...COLORS.teal);
    doc.text(String(idx + 1).padStart(2, '0'), dx, dy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.charcoal);
    doc.text(doc.splitTextToSize(item, delW - 8)[0], dx + 6.5, dy);
  });

  y += 63;

  // Split: Exclusions + Live Order Ticket Selections
  const halfW = (w - 28) / 2;
  doc.setFillColor(...COLORS.panelDark);
  doc.setDrawColor(60, 60, 60);
  doc.rect(12, y, halfW, 56, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('TRANSPARENTLY EXCLUDED', 16, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(...COLORS.ivory);
  let ey = y + 12;
  config.commercial.exclusionsList.forEach((ex) => {
    const lines = doc.splitTextToSize(`— ${ex}`, halfW - 8);
    doc.text(lines, 16, ey);
    ey += lines.length * 3.8 + 1.2;
  });

  // Priority Order Ticket
  const tx = 12 + halfW + 4;
  doc.setFillColor(...COLORS.cream);
  doc.setDrawColor(...COLORS.gold);
  doc.rect(tx, y, halfW, 56, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.teal);
  doc.text('PRIORITY ORDER TICKET SELECTIONS', tx + 4, y + 6.5);

  const selectedIngNames = config.burgerIngredients
    .filter((i) => selectedIngredientIds.includes(i.id))
    .map((i) => i.marketingDiscipline);
  const selectedSpecialNames = config.specialsMenu
    .filter((c) => selectedCampaignIds.includes(c.id))
    .map((c) => c.name);
  const selectedOptNames = config.commercial.optionalRequirements
    .filter((o) => selectedOptionalIds.includes(o.id))
    .map((o) => `${o.title} (${o.configuredPricePkr !== null ? formatPkr(o.configuredPricePkr) : 'Custom quotation required.'})`);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(`Growth Burger Priorities (${selectedIngNames.length}/8):`, tx + 4, y + 12.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const ingSummary = doc.splitTextToSize(
    selectedIngNames.length > 0 ? selectedIngNames.join(', ') : 'Full 8-layer stack recommended',
    halfW - 8,
  );
  doc.text(ingSummary, tx + 4, y + 16.5);

  let ty = y + 16.5 + ingSummary.length * 3.6 + 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(`Selected Specials (${selectedSpecialNames.length}):`, tx + 4, ty);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const spSummary = doc.splitTextToSize(
    selectedSpecialNames.length > 0 ? selectedSpecialNames.join(', ') : 'None selected yet',
    halfW - 8,
  );
  doc.text(spSummary, tx + 4, ty + 3.8);

  ty += 3.8 + spSummary.length * 3.6 + 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(`Optional Add-Ons (${selectedOptNames.length}):`, tx + 4, ty);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const optSummary = doc.splitTextToSize(
    selectedOptNames.length > 0 ? selectedOptNames.join('; ') : 'None selected (Custom quotation required if added)',
    halfW - 8,
  );
  doc.text(optSummary, tx + 4, ty + 3.8);

  y += 62;

  // Clickable Action Hyperlink Hub
  doc.setFillColor(...COLORS.black);
  doc.setDrawColor(...COLORS.gold);
  doc.rect(12, y, w - 24, 52, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('NEXT STEPS — CLICK ANY LINK BELOW TO LOCK MONTH 1 PRODUCTION:', 16, y + 7);

  const shortMailBody = encodeURIComponent(
    `Hi Rex Media, we reviewed the 10-chapter ${config.proposalName} (${formatPkr(config.commercial.baseRetainerPkr)}/mo) for ${config.clientName} and want to lock Month 1 production.`,
  );
  const mailtoLink = `mailto:${config.agency.email}?subject=${encodeURIComponent(
    `${config.clientName} x ${config.agency.name} — Month 1 Growth Plan`,
  )}&body=${shortMailBody}`;
  const whatsappLink = `${config.agency.whatsappUrl}?text=${shortMailBody}`;

  const ctaW = (w - 36) / 2;
  // Button 1: WhatsApp Meeting
  doc.setFillColor(...COLORS.gold);
  doc.rect(16, y + 11, ctaW, 11, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.charcoal);
  doc.text('BOOK VIA WHATSAPP (+92310290090)', 16 + ctaW / 2, y + 17.8, { align: 'center' });
  doc.link(16, y + 11, ctaW, 11, { url: whatsappLink });

  // Button 2: Email Rex Media
  doc.setFillColor(...COLORS.teal);
  doc.rect(20 + ctaW, y + 11, ctaW, 11, 'F');
  doc.setTextColor(...COLORS.white);
  doc.text(`EMAIL ${config.agency.email.toUpperCase()}`, 20 + ctaW + ctaW / 2, y + 17.8, {
    align: 'center',
  });
  doc.link(20 + ctaW, y + 11, ctaW, 11, { url: mailtoLink });

  // Hyperlink rows
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ivory);
  doc.text('Official Website:', 16, y + 29);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('https://www.rexmedia.ae', 55, y + 29, { url: config.agency.website });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Email Inquiry:', 16, y + 35);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.email, 55, y + 35, { url: mailtoLink });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Phone / Call:', 16, y + 41);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.phone, 55, y + 41, { url: `tel:${config.agency.phone}` });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Instagram:', 112, y + 29);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('@rexmedia.ae', 138, y + 29, {
    url: 'https://www.instagram.com/rexmedia.ae/',
  });

  if (typeof window !== 'undefined' && /^https?:/i.test(window.location.href)) {
    doc.setTextColor(...COLORS.ivory);
    doc.text('Interactive Web:', 112, y + 35);
    doc.setTextColor(...COLORS.gold);
    doc.textWithLink('Open Live Proposal', 148, y + 35, { url: window.location.href });
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    'Note: This PDF proposal is an exploratory planning document and not a legally binding agreement. Generated ' +
      new Date().toISOString().slice(0, 10) +
      '.',
    16,
    y + 48.5,
  );

  void CHAPTERS; // keeps explicit sync awareness
  doc.save(`${config.slug}-rex-media-growth-proposal.pdf`);
}

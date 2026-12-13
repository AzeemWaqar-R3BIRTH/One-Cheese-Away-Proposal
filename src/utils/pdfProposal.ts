import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { CHAPTERS, ProposalClientConfig } from '../config/proposals';
import { formatPkr, formatReadableDate } from './calculators';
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

async function generateQrDataUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || !url) return null;
  try {
    return await QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#121212',
        light: '#FFF4DE',
      },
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

  doc.setFillColor(...COLORS.charcoal);
  doc.rect(0, 0, w, h, 'F');

  doc.setFillColor(...COLORS.gold);
  doc.rect(0, 0, w, 2.2, 'F');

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
  doc.text('|', 124, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('WhatsApp', 128, fy + 6.8, { url: config.agency.whatsappUrl });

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

  doc.setFillColor(...COLORS.ivory);
  doc.rect(0, 0, w, h, 'F');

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
  doc.text('|', 124, fy + 6.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('WhatsApp', 128, fy + 6.8, { url: config.agency.whatsappUrl });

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

  doc.setProperties({
    title: `${config.clientName} · ${config.proposalName}`,
    subject: `Growth Marketing Proposal by ${config.agency.name}`,
    author: config.agency.name,
    creator: config.agency.name,
  });

  const [rexLogoData, clientLogoData, heroBurgerData, reviewQrData] = await Promise.all([
    loadImageDataUrl(REX_LOGO_URL, 'PNG'),
    loadImageDataUrl(config.clientLogoUrl, 'JPEG'),
    loadImageDataUrl(config.assetManifest.conceptVisuals[0]?.path || '', 'JPEG'),
    generateQrDataUrl(config.storeProfile.googleMapsReviewUrl),
  ]);

  const w = doc.internal.pageSize.getWidth(); // 210mm
  const totalPages = 4;

  // =========================================================================
  // PAGE 1: CH 01 URGENT WAKE UP + CH 02 BRAND RECEIPT & 11 GROWTH LEAKS
  // =========================================================================
  drawDarkPageShell(doc, 1, totalPages, config, rexLogoData);

  let y = 21;

  if (clientLogoData) {
    try {
      doc.setDrawColor(...COLORS.gold);
      doc.setLineWidth(0.5);
      doc.addImage(clientLogoData, 'JPEG', 12, y - 1, 15, 15);
      doc.rect(12, y - 1, 15, 15);
    } catch {
      // ignore
    }
  }

  const headerTextX = clientLogoData ? 31 : 12;
  drawChapterBadge(doc, headerTextX, y + 2, 'CHAPTER 01 OF 08  //  THE URGENT WAKE UP');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.cream);
  doc.text(`${config.clientName} x ${config.agency.name}`, headerTextX, y + 7.2);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...COLORS.mutedLight);
  const topMetaMaxW = heroBurgerData ? w - 62 - headerTextX - 4 : w - headerTextX - 12;
  doc.text(
    doc.splitTextToSize(
      `${config.location} | Snapshot: ${config.instagramSnapshot.snapshotDate}`,
      topMetaMaxW,
    ),
    headerTextX,
    y + 11.4,
  );

  if (heroBurgerData) {
    try {
      doc.setDrawColor(...COLORS.gold);
      doc.setLineWidth(0.5);
      doc.addImage(heroBurgerData, 'JPEG', w - 62, y - 1, 50, 36);
      doc.rect(w - 62, y - 1, 50, 36);
    } catch {
      // ignore
    }
  }

  y += 25.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(...COLORS.cream);
  const heroTitleLines = doc.splitTextToSize(config.mainHeadline, w - (heroBurgerData ? 78 : 24));
  doc.text(heroTitleLines, 12, y);
  y += heroTitleLines.length * 7.8 + 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.gold);
  const subLines = doc.splitTextToSize(config.secondaryHeadline, w - (heroBurgerData && y < 56 ? 78 : 24));
  doc.text(subLines, 12, y);
  y += subLines.length * 4.9 + 2.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.ivory);
  const wakeParagraph = doc.splitTextToSize(
    `Right now across Gulshan e Iqbal and Maskan, diners craving melted cheddar and seared smash patties are scrolling Instagram, TikTok, and Google Maps. Without an active conversion engine, Burger Lab, Burger O'Clock, Builder Burger, and OPTP capture that appetite first, every single night you stay quiet.`,
    w - 24,
  );
  doc.text(wakeParagraph, 12, y);
  y += wakeParagraph.length * 4.0 + 3.5;

  const gains = [
    {
      title: '01. STOP IDLE TABLES',
      desc: '20 original assets & up to 32 multi platform reels/month keep One Cheese Away top of mind before dinner rush.',
    },
    {
      title: '02. RECLAIM LOCAL DEMAND',
      desc: 'Geo fenced Meta Ads, Google Maps & AI Search capture Maskan & Gulshan buyers actively hunting burgers tonight.',
    },
    {
      title: '03. PROTECT MARGIN',
      desc: 'Margin checked bundles raise average ticket size instead of margin killing blanket delivery app discounts.',
    },
    {
      title: '04. ZERO OWNER BURNOUT',
      desc: 'One planned monthly shoot replaces daily filming chaos, inbox scrambling, and ad hoc post boosting.',
    },
  ];

  const gainW = (w - 28) / 2;
  gains.forEach((g, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const gx = 12 + col * (gainW + 4);
    const gy = y + row * 18.5;
    doc.setFillColor(...COLORS.panelDark);
    doc.setDrawColor(55, 55, 55);
    doc.rect(gx, gy, gainW, 16.5, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.gold);
    doc.text(g.title, gx + 3, gy + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...COLORS.ivory);
    const glines = doc.splitTextToSize(g.desc, gainW - 6);
    doc.text(glines, gx + 3, gy + 9.2);
  });

  y += 39;

  // CH 02 Teal Audit Band
  doc.setFillColor(...COLORS.teal);
  doc.rect(12, y, w - 24, 34, 'F');
  doc.setDrawColor(...COLORS.gold);
  doc.rect(12, y, w - 24, 34);

  drawChapterBadge(doc, 16, y + 6, 'CHAPTER 02 OF 08  //  BRAND RECEIPT & REVENUE LEAK');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.2);
  doc.setTextColor(...COLORS.white);
  doc.text('170K PEAK PROVES DEMAND. 3,661 MEDIAN SHOWS THE LEAK.', 16, y + 13);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLORS.cream);
  doc.text(
    `Followers: ${config.instagramSnapshot.followers.toLocaleString()}  |  Posts: ${config.instagramSnapshot.posts}  |  50K+ Reels: ${config.instagramSnapshot.reelsAbove50k}  |  Avg Views*: ${config.instagramSnapshot.averageViews.toLocaleString()}  |  Median*: ${config.instagramSnapshot.medianViews.toLocaleString()}`,
    16,
    y + 19.2,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ivory);
  const leakLine = doc.splitTextToSize(
    `31 out of 69 sampled reels drop below 3,000 views, leaving hungry Gulshan diners unaware for most of the month. Locking 1 planned monthly production shoot (8 reels + 12 statics across 4 platforms) stabilizes weekly order flow.`,
    w - 32,
  );
  doc.text(leakLine, 16, y + 24.8);

  y += 39;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('11 STRATEGIC GROWTH LEAKS REX MEDIA FIXES FOR YOU:', 12, y);
  y += 4;

  const oppColW = (w - 28) / 2;
  const oppCardH = 15.4;
  const oppPitch = 16.7;
  config.opportunities.forEach((opp, idx) => {
    const col = idx < 6 ? 0 : 1;
    const row = idx < 6 ? idx : idx - 6;
    const ox = 12 + col * (oppColW + 4);
    const oy = y + row * oppPitch;
    doc.setFillColor(...COLORS.panelDark);
    doc.setDrawColor(46, 46, 46);
    doc.rect(ox, oy, oppColW, oppCardH, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.3);
    doc.setTextColor(...COLORS.gold);
    doc.text(`${String(idx + 1).padStart(2, '0')}. ${opp.title}`, ox + 2.8, oy + 4.8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLORS.ivory);
    const shortFix = doc.splitTextToSize(opp.ownerBenefit, oppColW - 5.6);
    doc.text(shortFix.slice(0, 2), ox + 2.8, oy + 9.2);
  });

  // Symmetrical 12th slot: Equity We Protect summary card
  const eqX = 12 + oppColW + 4;
  const eqY = y + 5 * oppPitch;
  doc.setFillColor(...COLORS.tealDark);
  doc.setDrawColor(...COLORS.gold);
  doc.rect(eqX, eqY, oppColW, oppCardH, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.3);
  doc.setTextColor(...COLORS.gold);
  doc.text('EQUITY WE PROTECT', eqX + 2.8, eqY + 4.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(...COLORS.cream);
  doc.text(
    doc.splitTextToSize(
      'Yellow & black identity, food photography, meal bundles, and 8 reels > 50K views.',
      oppColW - 5.6,
    ).slice(0, 2),
    eqX + 2.8,
    eqY + 9.2,
  );

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    '*Preliminary screenshot based estimates requiring account verification. Private Insights are not assumed.',
    12,
    281.5,
  );

  // =========================================================================
  // PAGE 2: CH 03 (4 KARACHI RIVALS) + CH 04 (8 LAYER GROWTH ARCHITECTURE)
  // =========================================================================
  doc.addPage();
  drawDarkPageShell(doc, 2, totalPages, config, rexLogoData);

  y = 21;
  drawChapterBadge(doc, 12, y, 'CHAPTER 03 OF 08  //  DIRECT KARACHI COMPETITION');
  y += 5.8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...COLORS.cream);
  doc.text("YOUR RIVALS AREN'T WAITING. NEITHER CAN YOU.", 12, y);
  y += 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    'Every silent night transfers local Maskan & Gulshan cravings to these 4 direct brands. Here is how we counter them:',
    12,
    y,
  );
  y += 5.5;

  const rivalMatrix = [
    {
      brand: 'Burger Lab (@burgerlabpk)',
      threat: 'Always active smash visual hooks, frequent delivery retargeting, and strong Maps prominence.',
      counter: 'Win Maskan locally with crisp studio food craft, direct ordering funnels & hyperlocal geo ads.',
    },
    {
      brand: "Burger O'Clock (@burgeroclock)",
      threat: 'Aggressive late night craving positioning, combo offers, and steady Karachi creator seeding.',
      counter: 'Launch Midnight Cravings & vetted Gulshan micro creator dining nights before weekend rush.',
    },
    {
      brand: 'Builder Burger (@builderburger.pk)',
      threat: 'Distinctive craft burger framing and strong appeal among younger Gulshan diner groups.',
      counter: 'Build a founder/kitchen personality series plus Double Trouble & Student Special combos.',
    },
    {
      brand: 'OPTP (@optppakistan)',
      threat: 'Massive QSR recall, Google search dominance on "burgers near me", and fast ordering funnels.',
      counter: 'Optimize Google Business Profile, AI Search schema, and a friction free 2 tap website menu.',
    },
  ];

  rivalMatrix.forEach((r) => {
    doc.setFillColor(...COLORS.panelDark);
    doc.setDrawColor(50, 50, 50);
    doc.rect(12, y, w - 24, 17.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.gold);
    doc.text(doc.splitTextToSize(r.brand, 36), 14.5, y + 6.4);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.orange);
    doc.text('WHY THEY STEAL ORDERS:', 53, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(r.threat, 63), 53, y + 9.2);

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.green);
    doc.text('ONE CHEESE AWAY COUNTER:', 122, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.cream);
    doc.text(doc.splitTextToSize(r.counter, 72), 122, y + 9.2);

    y += 19.2;
  });

  // 3 Competitive Edges Strip under CH 03
  const edges = [
    {
      title: '01. LOCAL SPEED ADVANTAGE',
      desc: 'Large chains spread spend city wide; we focus creative & Meta ads right around Maskan & Gulshan.',
    },
    {
      title: '02. STUDIO VISUAL AUTHORITY',
      desc: 'Planned monthly shoots match major chains so hungry scrollers stop for your burgers first.',
    },
    {
      title: '03. DIRECT MARGIN PROTECTION',
      desc: 'Google Maps visibility + 2 tap website ordering convert high intent demand without heavy app fees.',
    },
  ];
  const edgeW = (w - 32) / 3;
  edges.forEach((edge, idx) => {
    const ex = 12 + idx * (edgeW + 4);
    doc.setFillColor(...COLORS.tealDark);
    doc.setDrawColor(...COLORS.teal);
    doc.rect(ex, y + 1, edgeW, 24, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLORS.gold);
    doc.text(edge.title, ex + 3, y + 6.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(edge.desc, edgeW - 6), ex + 3, y + 10.6);
  });

  y += 32;
  drawChapterBadge(doc, 12, y, 'CHAPTER 04 OF 08  //  8 LAYER GROWTH ARCHITECTURE');
  y += 5.8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.cream);
  doc.text('WHY HALF A SYSTEM LOSES MONEY (CORE GROWTH SERVICES)', 12, y);
  y += 4.6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    'All 8 connected growth services below work together inside your monthly partnership scope:',
    12,
    y,
  );
  y += 5.5;

  const burgerColW = (w - 28) / 2;
  config.burgerIngredients.forEach((ing, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 12 + col * (burgerColW + 4);
    const by = y + row * 28.2;
    const isSelected = selectedIngredientIds.includes(ing.id);

    doc.setFillColor(...(isSelected ? COLORS.tealDark : COLORS.panelDark));
    doc.setDrawColor(...(isSelected ? COLORS.gold : ([50, 50, 50] as RgbTuple)));
    doc.rect(bx, by, burgerColW, 25.8, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...(isSelected ? COLORS.gold : COLORS.mutedLight));
    doc.text(
      `${isSelected ? '[ACTIVE]' : '[INCLUDED]'} LAYER ${String(ing.layerOrder).padStart(2, '0')} · ${ing.culinaryName.toUpperCase()}`,
      bx + 3,
      by + 4.8,
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...COLORS.cream);
    doc.text(ing.marketingDiscipline, bx + 3, by + 9.6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.ivory);
    doc.text(
      doc.splitTextToSize(`${ing.businessBenefit} Focus: ${ing.recommendation}`, burgerColW - 6).slice(0, 3),
      bx + 3,
      by + 14.0,
    );
  });

  // =========================================================================
  // PAGE 3: CH 05 SEARCH/REVIEWS (+ LIVE QR), CH 06 SPECIALS, CH 07 ROADMAP
  // =========================================================================
  doc.addPage();
  drawLightPageShell(doc, 3, totalPages, config, rexLogoData);

  y = 21;
  drawChapterBadge(doc, 12, y, 'CHAPTER 05 OF 08  //  SEARCH, GOOGLE MAPS & WEBSITE CONVERSION', false);
  y += 5;

  const ch5BoxH = 34;
  doc.setFillColor(...COLORS.white);
  doc.setDrawColor(...COLORS.charcoal);
  doc.rect(12, y, w - 24, ch5BoxH, 'FD');

  const qrSize = 24;
  const qrX = w - 12 - qrSize - 4;
  const qrY = y + 3.2;
  const ch5TextW = reviewQrData ? w - 60 : w - 32;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.teal);
  doc.text('CAPTURE "BEST BURGERS NEAR MASKAN" BEFORE RIVALS TAKE THE CLICK', 16, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  doc.setTextColor(...COLORS.charcoal);
  const mapsSafe = config.storeProfile.googleMapsRating.replace(/\s*★/g, ' Stars');
  const foodpandaSafe = config.storeProfile.foodpandaRating.replace(/\s*★/g, ' Stars');
  doc.text(
    doc.splitTextToSize(
      `• Verified Baseline: ${config.storeProfile.address} | Maps: ${mapsSafe} | Foodpanda: ${foodpandaSafe}\n` +
        '• In store table QR cards turn happy dining tables into steady 5 star Google trust.\n' +
        '• 2 Tap mobile checkout care: best sellers upfront, cutting DM friction & cart drop off.',
      ch5TextW,
    ),
    16,
    y + 12.2,
  );

  if (reviewQrData) {
    try {
      doc.addImage(reviewQrData, 'PNG', qrX, qrY, qrSize, qrSize);
      doc.link(qrX, qrY, qrSize, qrSize + 5, { url: config.storeProfile.googleMapsReviewUrl });
      doc.setFont('courier', 'bold');
      doc.setFontSize(5.8);
      doc.setTextColor(...COLORS.teal);
      doc.text('SCAN OR CLICK REVIEWS', qrX + qrSize / 2, qrY + qrSize + 3.4, {
        align: 'center',
      });
    } catch {
      // ignore QR draw error
    }
  }

  y += ch5BoxH + 3.5;

  const discoveryChannels = [
    {
      title: 'GOOGLE SEARCH & SEO',
      desc: 'Maskan & Gulshan keywords, fast landing speed & Schema markup.',
    },
    {
      title: 'GOOGLE BUSINESS PROFILE',
      desc: 'Verified pin, live hours past 2 AM, review QR cards & owner replies.',
    },
    {
      title: 'AI & VOICE DISCOVERY',
      desc: 'Clear menu signals so AI assistants recommend One Cheese Away.',
    },
  ];
  const chColW = (w - 32) / 3;
  discoveryChannels.forEach((ch, idx) => {
    const cx = 12 + idx * (chColW + 4);
    doc.setFillColor(...COLORS.charcoal);
    doc.rect(cx, y, chColW, 17, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.gold);
    doc.text(ch.title, cx + 3, y + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.0);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(ch.desc, chColW - 6), cx + 3, y + 9.6);
  });

  y += 23;
  drawChapterBadge(doc, 12, y, 'CHAPTER 06 OF 08  //  KARACHI BUZZ, SPECIALS MENU & LOYALTY', false);
  y += 5;
  const spW = (w - 28) / 2;
  config.specialsMenu.forEach((sp, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 12 + col * (spW + 4);
    const sy = y + row * 19;
    const chosen = selectedCampaignIds.includes(sp.id);

    doc.setFillColor(...(chosen ? COLORS.charcoal : COLORS.white));
    doc.setDrawColor(...(chosen ? COLORS.gold : COLORS.charcoal));
    doc.rect(sx, sy, spW, 17, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(...(chosen ? COLORS.gold : COLORS.teal));
    doc.text(`${chosen ? '[SELECTED] ' : ''}${sp.name}`, sx + 3, sy + 5.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...(chosen ? COLORS.ivory : COLORS.charcoal));
    doc.text(doc.splitTextToSize(`${sp.concept} (${sp.marginNote})`, spW - 6), sx + 3, sy + 9.4);
  });

  y += 42;
  drawChapterBadge(doc, 12, y, 'CHAPTER 07 OF 08  //  6 MONTH COMPOUNDING EXECUTION ROADMAP', false);
  y += 5;

  config.roadmap.forEach((rm) => {
    doc.setFillColor(...COLORS.white);
    doc.setDrawColor(190, 185, 175);
    doc.rect(12, y, w - 24, 17, 'FD');
    doc.setFillColor(...COLORS.teal);
    doc.rect(12, y, 28, 17, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...COLORS.gold);
    doc.text(rm.label.toUpperCase(), 26, y + 6.8, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.cream);
    doc.text(doc.splitTextToSize(rm.title, 24), 26, y + 11.4, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    doc.setTextColor(...COLORS.charcoal);
    doc.text(doc.splitTextToSize(rm.objective, w - 70), 43, y + 5.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...COLORS.mutedDark);
    doc.text(
      doc.splitTextToSize(`Benefit: ${rm.businessBenefit} | Relief: ${rm.ownerBenefit}`, w - 70),
      43,
      y + 11.8,
    );

    y += 18.4;
  });

  // Bottom 3 Attribution Pillars strip filling Page 3 cleanly
  const pillars = [
    {
      tag: 'PILLAR 01 · ATTENTION',
      title: 'Consistent Local Reach',
      desc: 'Organic reel reach across Gulshan, watch retention & steady weekly cadence.',
    },
    {
      tag: 'PILLAR 02 · DISCOVERY',
      title: 'Maps, Search & Clicks',
      desc: 'Google direction taps, store calls, review velocity & direct menu visits.',
    },
    {
      tag: 'PILLAR 03 · OUTCOMES',
      title: 'POS Sales & Repeat Orders',
      desc: 'Meta Pixel attribution, average ticket lift & monthly executive review.',
    },
  ];
  pillars.forEach((p, idx) => {
    const px = 12 + idx * (chColW + 4);
    doc.setFillColor(...COLORS.teal);
    doc.rect(px, y + 2, chColW, 22, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(...COLORS.gold);
    doc.text(p.tag, px + 3, y + 6.8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.0);
    doc.setTextColor(...COLORS.white);
    doc.text(p.title, px + 3, y + 11.2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...COLORS.ivory);
    doc.text(doc.splitTextToSize(p.desc, chColW - 6), px + 3, y + 15.2);
  });

  // =========================================================================
  // PAGE 4: CH 08 INVESTMENT (PKR 350,000), SINGLE COLUMN DELIVERABLES & CTAS
  // =========================================================================
  doc.addPage();
  drawDarkPageShell(doc, 4, totalPages, config, rexLogoData);

  y = 21;
  drawChapterBadge(doc, 12, y, 'CHAPTER 08 OF 08  //  THE GROWTH MENU & PRIORITY BOOKING');
  y += 5.8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.4);
  doc.setTextColor(...COLORS.cream);
  doc.text('YOUR COMPLETE GROWTH ENGINE. ONE CLEAR MONTHLY INVESTMENT.', 12, y);
  y += 4.5;

  doc.setFillColor(...COLORS.teal);
  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.7);
  doc.rect(12, y, w - 24, 22, 'FD');
  doc.setLineWidth(0.2);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('CONFIRMED MONTHLY GROWTH PARTNERSHIP RETAINER', 16, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(...COLORS.white);
  doc.text(`${formatPkr(config.commercial.baseRetainerPkr)} / month`, 16, y + 14.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...COLORS.cream);
  doc.text(
    'Full strategy + production + media buying + local SEO team. Paid ad spend billed directly to Meta/Google.',
    16,
    y + 19.5,
  );

  y += 26;

  // Main Split: Left = 16 Included Monthly Deliverables (Single Column), Right = Exclusions + Order Your Growth
  const leftW = 108;
  const rightW = w - 24 - leftW - 4;
  const rightX = 12 + leftW + 4;
  const splitH = 160;

  // Left: Single Column 16 Monthly Deliverables
  doc.setFillColor(...COLORS.ivory);
  doc.rect(12, y, leftW, splitH, 'F');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.teal);
  doc.text('16 INCLUDED MONTHLY DELIVERABLES', 16, y + 7);

  config.commercial.deliverablesList.forEach((item, idx) => {
    const dy = y + 14.5 + idx * 9.0;
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.3);
    doc.setTextColor(...COLORS.teal);
    doc.text(String(idx + 1).padStart(2, '0'), 16, dy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.7);
    doc.setTextColor(...COLORS.charcoal);
    doc.text(doc.splitTextToSize(item, leftW - 14)[0], 22.5, dy);
    if (idx < config.commercial.deliverablesList.length - 1) {
      doc.setDrawColor(215, 210, 200);
      doc.line(16, dy + 2.6, 12 + leftW - 4, dy + 2.6);
    }
  });

  // Right Top: Exclusions
  const exclH = 70;
  doc.setFillColor(...COLORS.panelDark);
  doc.setDrawColor(60, 60, 60);
  doc.rect(rightX, y, rightW, exclH, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.gold);
  doc.text('TRANSPARENTLY EXCLUDED', rightX + 4, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(...COLORS.ivory);
  let ey = y + 13;
  config.commercial.exclusionsList.forEach((ex) => {
    const lines = doc.splitTextToSize(`• ${ex}`, rightW - 8);
    doc.text(lines, rightX + 4, ey);
    ey += lines.length * 3.9 + 1.9;
  });

  // Right Bottom: Order Your Growth (Direct Service Names Only)
  const ticketY = y + exclH + 4;
  const ticketH = splitH - exclH - 4;
  doc.setFillColor(...COLORS.cream);
  doc.setDrawColor(...COLORS.gold);
  doc.rect(rightX, ticketY, rightW, ticketH, 'FD');
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.teal);
  doc.text('ORDER YOUR GROWTH SUMMARY', rightX + 4, ticketY + 6.8);

  const selectedServiceNames = config.burgerIngredients
    .filter((i) => selectedIngredientIds.includes(i.id))
    .map((i) => i.marketingDiscipline);
  const selectedSpecialNames = config.specialsMenu
    .filter((c) => selectedCampaignIds.includes(c.id))
    .map((c) => c.name);
  const selectedOptNames = config.commercial.optionalRequirements
    .filter((o) => selectedOptionalIds.includes(o.id))
    .map(
      (o) =>
        `${o.title} (${
          o.configuredPricePkr !== null ? formatPkr(o.configuredPricePkr) : 'Custom quotation required'
        })`,
    );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(`Selected Core Services (${selectedServiceNames.length}/8):`, rightX + 4, ticketY + 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  const srvSummary = doc.splitTextToSize(
    selectedServiceNames.length > 0
      ? selectedServiceNames.join(', ')
      : 'All 8 core growth services included',
    rightW - 8,
  );
  doc.text(srvSummary, rightX + 4, ticketY + 17.2);

  let ty = ticketY + 17.2 + srvSummary.length * 3.8 + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.text(`Selected Campaign Tracks (${selectedSpecialNames.length}):`, rightX + 4, ty);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  const spSummary = doc.splitTextToSize(
    selectedSpecialNames.length > 0 ? selectedSpecialNames.join(', ') : 'None selected yet',
    rightW - 8,
  );
  doc.text(spSummary, rightX + 4, ty + 4);

  ty += 4 + spSummary.length * 3.8 + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.text(`Optional Add Ons (${selectedOptNames.length}):`, rightX + 4, ty);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  const optSummary = doc.splitTextToSize(
    selectedOptNames.length > 0
      ? selectedOptNames.join('; ')
      : 'None selected (Custom quotation required if added)',
    rightW - 8,
  );
  doc.text(optSummary, rightX + 4, ty + 4);

  y += splitH + 4;

  // Clickable Action Hyperlink Hub filling cleanly to 281mm
  const hubH = 56;
  doc.setFillColor(...COLORS.black);
  doc.setDrawColor(...COLORS.gold);
  doc.rect(12, y, w - 24, hubH, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('NEXT STEPS · CLICK ANY LINK BELOW TO LOCK GROWTH PLAN:', 16, y + 7.2);

  const shortMailBody = encodeURIComponent(
    `Hi Rex Media, we reviewed the 8 chapter ${config.proposalName} (${formatPkr(config.commercial.baseRetainerPkr)}/mo) for ${config.clientName} and want to lock our growth plan.`,
  );
  const mailtoLink = `mailto:${config.agency.email}?subject=${encodeURIComponent(
    `${config.clientName} x ${config.agency.name} · Growth Plan`,
  )}&body=${shortMailBody}`;
  const whatsappLink = `${config.agency.whatsappUrl}?text=${shortMailBody}`;

  const ctaW = (w - 36) / 2;
  doc.setFillColor(...COLORS.gold);
  doc.rect(16, y + 11.5, ctaW, 11.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.charcoal);
  doc.text(`BOOK VIA WHATSAPP (${config.agency.phone})`, 16 + ctaW / 2, y + 18.6, { align: 'center' });
  doc.link(16, y + 11.5, ctaW, 11.5, { url: whatsappLink });

  doc.setFillColor(...COLORS.teal);
  doc.rect(20 + ctaW, y + 11.5, ctaW, 11.5, 'F');
  doc.setTextColor(...COLORS.white);
  doc.text(`EMAIL ${config.agency.email.toUpperCase()}`, 20 + ctaW + ctaW / 2, y + 18.6, {
    align: 'center',
  });
  doc.link(20 + ctaW, y + 11.5, ctaW, 11.5, { url: mailtoLink });

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.ivory);
  doc.text('Official Website:', 16, y + 30.5);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('https://www.rexmedia.ae', 55, y + 30.5, { url: config.agency.website });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Email Inquiry:', 16, y + 36.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.email, 55, y + 36.8, { url: mailtoLink });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Phone / Call:', 16, y + 43.1);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink(config.agency.phone, 55, y + 43.1, { url: `tel:${config.agency.phone}` });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Instagram:', 112, y + 30.5);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('@rexmedia.ae', 142, y + 30.5, {
    url: 'https://www.instagram.com/rexmedia.ae/',
  });

  doc.setTextColor(...COLORS.ivory);
  doc.text('Branch Reviews:', 112, y + 36.8);
  doc.setTextColor(...COLORS.gold);
  doc.textWithLink('Google Maps Listing', 142, y + 36.8, {
    url: config.storeProfile.googleMapsReviewUrl,
  });

  const isCustomPublicHost =
    typeof window !== 'undefined' &&
    /^https?:/i.test(window.location.href) &&
    /(rexmedia\.ae|onecheeseaway\.com)$/i.test(window.location.hostname);

  if (isCustomPublicHost) {
    doc.setTextColor(...COLORS.ivory);
    doc.text('Interactive Web:', 112, y + 43.1);
    doc.setTextColor(...COLORS.gold);
    doc.textWithLink('Open Live Proposal', 142, y + 43.1, { url: window.location.href });
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    'Note: This PDF proposal is an exploratory planning document and not a legally binding agreement. Generated ' +
      formatReadableDate() +
      '.',
    16,
    y + 52,
  );

  void CHAPTERS;
  doc.save(`${config.slug}-rex-media-growth-proposal.pdf`);
}

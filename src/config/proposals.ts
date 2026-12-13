export interface BrandColors {
  agencyPrimary: string; // Dark teal #004643
  agencySurface: string; // Warm ivory #F0EDE5
  agencyBlack: string; // #000000
  clientPrimary: string; // Cheese yellow #FFCA28
  clientSecondary: string; // Orange #FF9F1C
  clientDark: string; // Charcoal #121212
  clientLight: string; // Warm cream #FFF4DE
}

export interface CompetitorEntry {
  id: string;
  name: string;
  handle?: string;
  foundedYear?: number;
  category: 'direct' | 'benchmark';
  notes: string;
}

export interface StorePublicProfile {
  address: string;
  storePhone: string;
  googleMapsRating: string;
  googleMapsReviewUrl: string;
  foodpandaRating: string;
  operatingHoursNote: string;
  pricePerPersonPkr: string;
  menuAnchors: string[];
  publicReviewStrengths: string;
  publicReviewGaps: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  currentChallenge: string;
  strategicSolution: string;
  customerImpact: string;
  businessImpact: string;
  ownerBenefit: string;
}

export interface GrowthBurgerIngredient {
  id: string;
  layerOrder: number;
  meshType:
    | 'bottomBun'
    | 'pickles'
    | 'patty'
    | 'cheese'
    | 'tomato'
    | 'lettuce'
    | 'sauce'
    | 'topBun';
  culinaryName: string;
  marketingDiscipline: string;
  summary: string;
  recommendation: string;
  businessBenefit: string;
}

export interface ServiceDeliverableDetail {
  id: string;
  name: string;
  category: 'Production' | 'Distribution' | 'Performance' | 'Search & Web';
  problemSolved: string;
  whatRexWillDo: string;
  whyItMatters: string;
  customerExperienceImpact: string;
  profitabilitySupport: string;
  ownerWorkloadReduction: string;
  operationalPeaceOfMind: string;
}

export interface OptionalRequirement {
  id: string;
  title: string;
  description: string;
  configuredPricePkr: number | null;
}

export interface ProposalChapterMeta {
  number: string;
  id: string;
  title: string;
  shortTitle: string;
  theme: 'dark' | 'cheese' | 'ivory' | 'teal';
}

export interface ProposalClientConfig {
  slug: string;
  clientName: string;
  industry: string;
  location: string;
  proposalName: string;
  mainHeadline: string;
  secondaryHeadline: string;
  clientLogoUrl: string;
  clientWebsite: string;
  clientInstagram: string;
  storeProfile: StorePublicProfile;
  agency: {
    name: string;
    tagline: string;
    website: string;
    instagram: string;
    linktree: string;
    email: string;
    phone: string;
    whatsappUrl: string;
    bookingUrl: string;
  };
  colors: BrandColors;
  instagramSnapshot: {
    snapshotDate: string;
    followers: number;
    posts: number;
    following: number;
    sampleNote: string;
    readableReels: number;
    combinedViews: number;
    averageViews: number;
    medianViews: number;
    highestReelViews: number;
    reelsAbove10k: number;
    reelsAbove50k: number;
    distribution: { label: string; count: number }[];
    topContent: { title: string; viewsLabel: string; viewsNumeric: number }[];
  };
  competitors: CompetitorEntry[];
  strengths: string[];
  opportunities: OpportunityItem[];
  burgerIngredients: GrowthBurgerIngredient[];
  specialsMenu: {
    id: string;
    name: string;
    tagline: string;
    concept: string;
    idealWindow: string;
    marginNote: string;
    image: string;
  }[];
  roadmap: {
    month: number;
    label: string;
    title: string;
    objective: string;
    activities: string[];
    expectedImprovements: string;
    businessBenefit: string;
    ownerBenefit: string;
  }[];
  commercial: {
    baseRetainerPkr: number;
    currency: string;
    deliverablesList: string[];
    exclusionsList: string[];
    services: ServiceDeliverableDetail[];
    optionalRequirements: OptionalRequirement[];
  };
  assetManifest: {
    logos: { label: string; path: string; status: 'supplied' | 'placeholder' }[];
    conceptVisuals: { label: string; path: string; note: string }[];
  };
  soundDefaults: {
    enabledByDefault: boolean;
    sfxVolume: number;
    musicVolume: number;
  };
}

export const CHAPTERS: ProposalChapterMeta[] = [
  { number: '01', id: 'ch-01', title: 'The Urgent Wake Up: Hungry for Growth', shortTitle: 'Wake Up', theme: 'dark' },
  { number: '02', id: 'ch-02', title: 'Brand Receipt & The Revenue Leak', shortTitle: 'Receipt & Audit', theme: 'ivory' },
  { number: '03', id: 'ch-03', title: 'The Competitive Kitchen: 4 Karachi Rivals', shortTitle: 'Competitors', theme: 'dark' },
  { number: '04', id: 'ch-04', title: 'Build Your 3D Growth Architecture', shortTitle: '3D Stack', theme: 'dark' },
  { number: '05', id: 'ch-05', title: 'Own Search, Google Reviews & Website', shortTitle: 'Search & Web', theme: 'ivory' },
  { number: '06', id: 'ch-06', title: 'Karachi Buzz, Specials & Repeat Loyalty', shortTitle: 'Buzz & Loyalty', theme: 'cheese' },
  { number: '07', id: 'ch-07', title: '6 Month Roadmap & Accountability', shortTitle: 'Roadmap', theme: 'ivory' },
  { number: '08', id: 'ch-08', title: 'The Growth Menu & Priority Booking', shortTitle: 'Investment', theme: 'dark' },
];

export const ONE_CHEESE_AWAY_CONFIG: ProposalClientConfig = {
  slug: 'onecheeseaway',
  clientName: 'One Cheese Away',
  industry: 'Food & Beverage',
  location: 'Shop #24, Lucky Centre, Block 4, Gulshan e Iqbal (Maskan), Karachi',
  proposalName: 'The Growth Menu · 8 Chapter Edition',
  mainHeadline: 'EVERY NIGHT KARACHI ORDERS WITHOUT YOU.',
  secondaryHeadline: '170K view cravings exist. Let us capture the orders before rivals take your tables.',
  clientLogoUrl: './assets/brand/one-cheese-away-logo.jpg',
  clientWebsite: 'https://www.onecheeseaway.com',
  clientInstagram: 'https://www.instagram.com/onecheeseaway/',
  storeProfile: {
    address: 'Shop #24, Ground Floor, Lucky Centre, Allama Shabbir Ahmed Usmani Rd, Block 4, Gulshan e Iqbal, Karachi',
    storePhone: '+92 300 1243373',
    googleMapsRating: '4.4 ★ (330+ map reviews)',
    googleMapsReviewUrl:
      'https://www.google.com/maps/place/One+Cheese+Away/@24.9304253,67.0962277,17z/data=!4m16!1m7!3m6!1s0x3eb3394467dfdc99:0x4d09e31587661779!2sOne+Cheese+Away!8m2!3d24.9304253!4d67.0988026!16s%2Fg%2F11kp_y1p9x!3m7!1s0x3eb3394467dfdc99:0x4d09e31587661779!8m2!3d24.9304253!4d67.0988026!9m1!1b1!16s%2Fg%2F11kp_y1p9x?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
    foodpandaRating: '4.5 ★ (100+ delivery reviews)',
    operatingHoursNote: 'Open late past 2:00 AM',
    pricePerPersonPkr: 'PKR 1,000 to 2,000',
    menuAnchors: [
      'Single Smash Burgers (PKR 749 to 1,095)',
      'Sides & Cheesy Sticks (PKR 449 to 559)',
      'Smash Fix Combo (PKR 1,960 to 2,450)',
      'Mighty / Family Fix (PKR 2,879 to 4,699)',
    ],
    publicReviewStrengths: 'Strong smash burger flavor and proactive management calls for replacements.',
    publicReviewGaps: 'Occasional delivery vs dine in portion complaints on loaded fries & pasta.',
  },
  agency: {
    name: 'Rex Media',
    tagline: 'Strategy. Creativity. Digital Growth.',
    website: 'https://www.rexmedia.ae',
    instagram: 'https://www.instagram.com/rexmedia.ae/',
    linktree: 'https://linktr.ee/rexmedia.ae',
    email: 'contact@rexmedia.ae',
    phone: '+923102908090',
    whatsappUrl: 'https://wa.me/923102908090',
    bookingUrl: '',
  },
  colors: {
    agencyPrimary: '#004643',
    agencySurface: '#F0EDE5',
    agencyBlack: '#000000',
    clientPrimary: '#FFCA28',
    clientSecondary: '#FF9F1C',
    clientDark: '#121212',
    clientLight: '#FFF4DE',
  },
  instagramSnapshot: {
    snapshotDate: '11 December 2026',
    followers: 4701,
    posts: 484,
    following: 6,
    sampleNote: 'Preliminary screenshot based estimates requiring account verification.',
    readableReels: 69,
    combinedViews: 1270000,
    averageViews: 18422,
    medianViews: 3661,
    highestReelViews: 170000,
    reelsAbove10k: 25,
    reelsAbove50k: 8,
    distribution: [
      { label: 'Below 3,000 views', count: 31 },
      { label: '3,000 to 10,000 views', count: 13 },
      { label: '10,000 to 50,000 views', count: 17 },
      { label: 'Above 50,000 views', count: 8 },
    ],
    topContent: [
      { title: 'DHA branch opening', viewsLabel: '170K', viewsNumeric: 170000 },
      { title: 'Burger close up', viewsLabel: '144K', viewsNumeric: 144000 },
      { title: 'In car cheesy food experience', viewsLabel: '132K', viewsNumeric: 132000 },
      { title: 'Food variety showcase', viewsLabel: '95.4K', viewsNumeric: 95400 },
      { title: 'Cheesy Dream creator content', viewsLabel: '71K', viewsNumeric: 71000 },
      { title: 'Burger showcase', viewsLabel: '59.9K', viewsNumeric: 59900 },
      { title: 'Burger product reel', viewsLabel: '55.3K', viewsNumeric: 55300 },
      { title: 'Brand logo showcase', viewsLabel: '51.2K', viewsNumeric: 51200 },
    ],
  },
  competitors: [
    {
      id: 'oca',
      name: 'One Cheese Away',
      handle: '@onecheeseaway',
      category: 'direct',
      notes: 'Observed snapshot from 11 Dec 2026 plus 4.4★ Google Maps & 4.5★ Foodpanda footprint.',
    },
    {
      id: 'burger-lab',
      name: 'Burger Lab',
      handle: '@burgerlabpk',
      foundedYear: 2014,
      category: 'direct',
      notes: 'Direct smash burger rival across Karachi.',
    },
    {
      id: 'burger-oclock',
      name: "Burger O'Clock",
      handle: '@burgeroclock',
      foundedYear: 2015,
      category: 'direct',
      notes: 'Direct late night burger rival across Karachi.',
    },
    {
      id: 'builder-burger',
      name: 'Builder Burger',
      handle: '@builderburger.pk',
      category: 'direct',
      notes: 'Active Karachi gourmet smash rival across Gulshan & DHA.',
    },
    {
      id: 'optp',
      name: 'OPTP',
      handle: '@optppakistan',
      foundedYear: 1998,
      category: 'direct',
      notes: 'Nationwide QSR smash burger and fries powerhouse.',
    },
  ],
  strengths: [
    'Recognizable yellow and black identity',
    'Existing professional food photography',
    'Promotional campaigns',
    'Influencer collaborations',
    'Meal bundles',
    'Existing website ordering promotions',
    'Strong historical reel performances (8 reels above 50K views)',
  ],
  opportunities: [
    {
      id: 'opp-hooks',
      title: 'Stronger video hooks',
      currentChallenge: 'Several reels take too long to reach the visual payoff, losing scrolling viewers in the opening two seconds.',
      strategicSolution: 'Lead every reel with immediate macro motion: sizzling beef sear, crisp crust cuts, or a direct verbal provocation.',
      customerImpact: 'Viewers immediately recognize the signature craving rather than scrolling past.',
      businessImpact: 'Higher 3 second hold rates signal distribution algorithms to push content to wider local feeds.',
      ownerBenefit: 'Every production day generates assets built to stop thumbs, without extra shoot hours.',
    },
    {
      id: 'opp-story',
      title: 'Better storytelling',
      currentChallenge: 'Product shots look appetizing but rarely connect to a repeatable narrative arc or neighborhood identity.',
      strategicSolution: 'Structure reels around bite sized story beats: craving trigger, craft moment, and local Maskan / Gulshan payoff.',
      customerImpact: 'The brand feels memorable and distinctive instead of blending into generic burger feeds.',
      businessImpact: 'Stronger recall drives branded search and direct website visits instead of price only competition.',
      ownerBenefit: 'Clear creative direction eliminates last minute scrambling for shoot ideas.',
    },
    {
      id: 'opp-consistency',
      title: 'More consistent video production',
      currentChallenge: 'Median reel views (3,661) trail the average (18,422), showing sporadic breakout hits without a steady weekly cadence.',
      strategicSolution: 'Anchor a planned monthly shoot yielding 8 edited reels and 12 static creatives published on a disciplined calendar.',
      customerImpact: 'Regularly reminds local diners why One Cheese Away belongs in their weekly rotation.',
      businessImpact: 'Stabilizes baseline reach and reduces reliance on unpredictable viral spikes.',
      ownerBenefit: 'Predictable monthly output managed end to end by Rex Media.',
    },
    {
      id: 'opp-food-content',
      title: 'Attention grabbing food content',
      currentChallenge: 'Standard menu angles understate the indulgent melted cheddar positioning that separates the brand.',
      strategicSolution: 'Introduce ASMR audio, high frame rate macro grill shots, and tactile packaging reveals.',
      customerImpact: 'Triggers visceral appetite and makes the product look unmistakably rich before the first visit.',
      businessImpact: 'Boosts share to DM rates among friend groups deciding where to eat.',
      ownerBenefit: 'Your food looks as good online as it tastes fresh off the grill.',
    },
    {
      id: 'opp-conversion',
      title: 'Stronger conversion focused campaigns',
      currentChallenge: 'High view content does not always bridge viewers toward an online order or table visit.',
      strategicSolution: 'Pair organic appetite reels with conversion structured offers, clear CTAs, and direct ordering links.',
      customerImpact: 'Hungry viewers move from reel to menu in two taps without hunting for details.',
      businessImpact: 'Converts existing attention into measurable orders and footfall.',
      ownerBenefit: 'Marketing shifts from vanity views to tangible till activity.',
    },
    {
      id: 'opp-personality',
      title: 'Recognizable brand personality',
      currentChallenge: 'Feeds without human presence can feel transactional compared to founder led Karachi favorites.',
      strategicSolution: 'Introduce recurring kitchen, founder, and customer reaction series without forcing uncomfortable scripts.',
      customerImpact: 'Diners build genuine familiarity and trust with the people behind the grill.',
      businessImpact: 'Higher engagement loyalty and organic word of mouth.',
      ownerBenefit: 'Natural on camera formats captured efficiently during the single monthly shoot.',
    },
    {
      id: 'opp-distribution',
      title: 'Improved content distribution',
      currentChallenge: 'Great reels limited to a single platform leave local audiences on TikTok, Facebook, and Shorts untouched.',
      strategicSolution: 'Adapt each shoot across Instagram, Facebook, TikTok, and YouTube Shorts with platform native captions and local keywords.',
      customerImpact: 'Customers encounter the brand consistently wherever they browse.',
      businessImpact: 'Multiplies impressions per rupee of production cost.',
      ownerBenefit: 'One shoot feeds four channels without multiplying your calendar.',
    },
    {
      id: 'opp-ads',
      title: 'Potential advertising optimization',
      currentChallenge: 'Ad hoc post boosting optimizes for cheap reactions rather than neighborhood orders.',
      strategicSolution: 'Audit the ad account, structure local geo targeted funnels around Maskan & Gulshan, and configure conversion tracking.',
      customerImpact: 'Relevant neighborhood offers reach hungry locals at peak meal windows.',
      businessImpact: 'Cleaner attribution and disciplined cost per acquired order.',
      ownerBenefit: 'Every rupee of ad spend is tracked against commercial objectives.',
    },
    {
      id: 'opp-influencers',
      title: 'Expanded influencer collaboration',
      currentChallenge: 'Sporadic creator visits lack structured briefs, consistent deliverables, and follow up tracking.',
      strategicSolution: 'Run a vetted Karachi food creator program built around complimentary dining experiences and clear deliverable tracking.',
      customerImpact: 'Authentic peer recommendations reduce hesitation for first time buyers.',
      businessImpact: 'Expands neighborhood social proof cost effectively.',
      ownerBenefit: 'Outreach, scheduling, and follow up handled without owner chasing.',
    },
    {
      id: 'opp-search',
      title: 'Better search visibility',
      currentChallenge: 'High intent diners searching "best burgers near Maskan" or asking AI tools may overlook the brand.',
      strategicSolution: 'Optimize Google Business Profile, local SEO keywords, structured schema, and AI search discoverability.',
      customerImpact: 'Hungry searchers find accurate hours, directions, reviews, and ordering links immediately.',
      businessImpact: 'Captures existing purchase intent without paying per click on every discovery.',
      ownerBenefit: 'Turn key search hygiene maintained alongside routine site care.',
    },
    {
      id: 'opp-retention',
      title: 'Customer retention opportunities',
      currentChallenge: 'Acquiring a customer once is expensive if there is no structured reason to come back next week.',
      strategicSolution: 'Map repeat purchase loops, review to loyalty touchpoints, and optional opt in retention campaigns.',
      customerImpact: 'Returning guests feel recognized and rewarded.',
      businessImpact: 'Higher order frequency improves overall customer lifetime value.',
      ownerBenefit: 'Builds a reliable base of regulars rather than starting from zero every month.',
    },
  ],
  burgerIngredients: [
    {
      id: 'bottomBun',
      layerOrder: 1,
      meshType: 'bottomBun',
      culinaryName: 'Foundation Layer',
      marketingDiscipline: 'SEO & Website Infrastructure',
      summary: 'A sturdy foundation ensuring your website loads fast, ranks locally in Gulshan e Iqbal, and converts visitors smoothly.',
      recommendation: 'Optimize Google Business Profile, local schema, and direct ordering calls to action.',
      businessBenefit: 'Captures high intent neighborhood searches and reduces friction before checkout.',
    },
    {
      id: 'pickles',
      layerOrder: 2,
      meshType: 'pickles',
      culinaryName: 'Distribution Layer',
      marketingDiscipline: 'Social Media Distribution',
      summary: 'Sharp, consistent placement across Instagram, Facebook, TikTok, and YouTube Shorts.',
      recommendation: 'Adapt 8 monthly original reels into up to 32 multi platform video placements.',
      businessBenefit: 'Expands local reach across every feed without requiring extra shoot days.',
    },
    {
      id: 'patty',
      layerOrder: 3,
      meshType: 'patty',
      culinaryName: 'Acquisition Layer',
      marketingDiscipline: 'Performance Marketing',
      summary: 'The commercial engine turning appetite into measurable local orders through structured Meta ad campaigns.',
      recommendation: 'Implement local geo targeting, creative A/B testing, and Meta Pixel / CAPI tracking.',
      businessBenefit: 'Directs ad spend toward orders and visits rather than passive post boosts.',
    },
    {
      id: 'cheese',
      layerOrder: 4,
      meshType: 'cheese',
      culinaryName: 'Production Layer',
      marketingDiscipline: 'Creative Content Production',
      summary: 'Your signature visual hook with studio lighting, sizzling grill audio, and cinema grade food storytelling.',
      recommendation: 'Execute one planned monthly shoot producing 8 edited reels and 12 static creatives.',
      businessBenefit: 'Elevates perceived product quality and closes the gap between average and median views.',
    },
    {
      id: 'tomato',
      layerOrder: 5,
      meshType: 'tomato',
      culinaryName: 'Storytelling Layer',
      marketingDiscipline: 'Brand Personality',
      summary: 'Human warmth and authenticity from the founders, kitchen team, and real diners in Karachi.',
      recommendation: 'Launch recurring team and customer series captured naturally during shoot day.',
      businessBenefit: 'Builds emotional trust that competitors cannot easily copy with discounts.',
    },
    {
      id: 'sauce',
      layerOrder: 6,
      meshType: 'sauce',
      culinaryName: 'Social Proof Layer',
      marketingDiscipline: 'Influencer Marketing',
      summary: 'Credible Karachi food creators adding local social proof and word of mouth momentum.',
      recommendation: 'Coordinate vetted complimentary dining collaborations with structured deliverables.',
      businessBenefit: 'Accelerates neighborhood trial through trusted peer voices.',
    },
    {
      id: 'lettuce',
      layerOrder: 7,
      meshType: 'lettuce',
      culinaryName: 'Reputation Layer',
      marketingDiscipline: 'Community Engagement',
      summary: 'Active comment replies, DM guidance, review responses, and customer sentiment care.',
      recommendation: 'Pair daily social community management with structured Google review QR touchpoints.',
      businessBenefit: 'Strengthens reputation and turns satisfied guests into repeat advocates.',
    },
    {
      id: 'topBun',
      layerOrder: 8,
      meshType: 'topBun',
      culinaryName: 'Direction Layer',
      marketingDiscipline: 'Brand Strategy',
      summary: 'The unifying direction connecting content, offers, ads, and search into one cohesive growth system.',
      recommendation: 'Commit to a disciplined 6 month optimization and commercial reporting cadence.',
      businessBenefit: 'Replaces fragmented marketing tasks with one accountable growth partner.',
    },
  ],
  specialsMenu: [
    {
      id: 'double-trouble',
      name: 'DOUBLE TROUBLE',
      tagline: 'Two person meal bundles',
      concept: 'Paired signature burgers, shared fries, and two drinks built to raise average ticket size on duo orders.',
      idealWindow: 'Weekday dinners & weekend hangouts',
      marginNote: 'Bundle pricing calibrated so added fries and drinks protect gross margin per ticket.',
      image: './src/assets/images/karachi_food_culture_1797087717983.jpg',
    },
    {
      id: 'student-special',
      name: 'STUDENT SPECIAL',
      tagline: 'Nearby campus & student community offer',
      concept: 'Time boxed weekday afternoon combo tailored to university and college crowds around Gulshan e Iqbal.',
      idealWindow: 'Afternoon off peak hours (Mon to Thu)',
      marginNote: 'Fills idle kitchen capacity without discounting peak weekend dinner slots.',
      image: './src/assets/images/hero_smash_cheeseburger_1797087715650.jpg',
    },
    {
      id: 'midnight-cravings',
      name: 'MIDNIGHT CRAVINGS',
      tagline: 'Late night demand generation',
      concept: 'Geo fenced late evening push highlighting hot off the grill delivery or dine in during actual late operating hours.',
      idealWindow: 'Late evening (strictly aligned with live operating hours)',
      marginNote: 'Focused on high margin signature melts and quick prep sides.',
      image: './src/assets/images/concept_midnight_craving_1797087715275.jpg',
    },
    {
      id: 'limited-drop',
      name: 'LIMITED EDITION DROP',
      tagline: 'Limited time product launches',
      concept: 'Monthly or bi monthly scarcity drop creating fresh urgency and repeat neighborhood conversation.',
      idealWindow: '14 day limited window',
      marginNote: 'Uses existing core inventory with one specialty topping to keep kitchen complexity low.',
      image: './src/assets/images/concept_kitchen_craft_1797087718651.jpg',
    },
  ],
  roadmap: [
    {
      month: 1,
      label: 'Month 01',
      title: 'Foundation and audit',
      objective: 'Verify baseline data, unify tracking, refresh Google Business Profile, and execute the first planned shoot.',
      activities: [
        'Audit Meta Ad account, Instagram Insights, website ordering flow, and GBP listing',
        'Verify Meta Pixel / Conversions API and UTM structure where supported',
        'Plan and execute Shoot #1 (8 reels + 12 static creatives)',
        'Deploy Google Review table QR touchpoints in store',
      ],
      expectedImprovements: 'Cleaner tracking visibility, cohesive feed aesthetic, accurate search listing.',
      businessBenefit: 'Eliminates blind spots before scaling paid spend.',
      ownerBenefit: 'One structured kickoff workshop replaces fragmented daily marketing decisions.',
    },
    {
      month: 2,
      label: 'Month 02',
      title: 'Testing and learning',
      objective: 'Test multiple video hooks, meal bundle angles, and Gulshan / Maskan geo targeted ad sets.',
      activities: [
        'A/B test sensory food hooks vs human led story hooks across 4 platforms',
        'Launch structured local awareness & conversion ad tests',
        'Initiate vetted Karachi micro influencer dining collaborations',
        'Publish Month 2 shoot deliverables and monitor watch time drop offs',
      ],
      expectedImprovements: 'Clear winner patterns in creative hooks, audience pockets, and offer response.',
      businessBenefit: 'Stops budget from flowing into low intent formats.',
      ownerBenefit: 'Weekly clarity on what actually drives clicks and orders.',
    },
    {
      month: 3,
      label: 'Month 03',
      title: 'Optimization',
      objective: 'Double down on winning creative formats, refine ad CPA, and tighten website ordering conversion.',
      activities: [
        'Reallocate ad budget toward top performing creatives and meal bundles',
        'Refine local SEO content, structured data, and menu accessibility',
        'Scale top converting creator partnerships',
        'Launch first limited time offer test (Double Trouble or Student Special)',
      ],
      expectedImprovements: 'More consistent baseline reel views and improved ad efficiency.',
      businessBenefit: 'Narrows the gap between occasional viral spikes and steady weekly orders.',
      ownerBenefit: 'Predictable creative pipeline with less manual oversight.',
    },
    {
      month: 4,
      label: 'Month 04',
      title: 'Expansion',
      objective: 'Broaden reach across Karachi neighborhoods and introduce limited time product drops.',
      activities: [
        'Launch Limited Edition Drop or Midnight Cravings campaign concept',
        'Expand lookalike and retargeting layers from engaged video viewers and site visitors',
        'Deepen multi platform distribution on TikTok & YouTube Shorts',
        'Grow review volume and response cadence on Google Maps',
      ],
      expectedImprovements: 'Wider neighborhood brand recall beyond immediate walk in radius.',
      businessBenefit: 'Drives incremental new customer trials across peak and off peak windows.',
      ownerBenefit: 'Turn key campaign launches coordinated with kitchen readiness.',
    },
    {
      month: 5,
      label: 'Month 05',
      title: 'Customer retention',
      objective: 'Activate repeat purchase loops so acquired diners return reliably.',
      activities: [
        'Deploy remarketing offers aimed at past engagers and site visitors',
        'Introduce returning customer mechanics and optional loyalty / WhatsApp planning',
        'Highlight customer stories and community proof in content calendar',
        'Optimize POS promo code attribution with kitchen & counter team',
      ],
      expectedImprovements: 'Higher repeat order consideration and stronger word of mouth advocacy.',
      businessBenefit: 'Improves customer lifetime value and lowers effective acquisition cost.',
      ownerBenefit: 'Steadier weekday baseline rather than chasing brand new buyers daily.',
    },
    {
      month: 6,
      label: 'Month 06',
      title: 'Performance consolidation',
      objective: 'Review the 6 month optimization period, lock in winning playbooks, and plan next stage scale.',
      activities: [
        'Comprehensive 6 month commercial impact & attribution review',
        'Document highest performing creative archetypes and seasonal offer winners',
        'Refine website UX, SEO authority, and search visibility for ongoing compounding',
        'Set commercial targets and production roadmap for Months 7 to 12',
      ],
      expectedImprovements: 'Mature, repeatable content, search, and paid acquisition engine.',
      businessBenefit: 'A sustainable, measurable marketing asset built around store profitability.',
      ownerBenefit: 'Full peace of mind knowing brand growth runs on a proven system.',
    },
  ],
  commercial: {
    baseRetainerPkr: 350000,
    currency: 'PKR',
    deliverablesList: [
      '8 professionally edited reels',
      '12 static creatives',
      '20 original monthly content deliverables',
      'One planned monthly production shoot',
      'Food photography and videography',
      'Creative direction',
      'Social media management',
      'Platform specific publishing (Instagram, Facebook, TikTok, YouTube Shorts)',
      'Performance marketing management',
      'SEO, GEO and AI search optimization',
      'Local SEO & Google Business Profile management',
      'Reputation management',
      'Routine website maintenance',
      'Influencer outreach and coordination',
      'Promotional strategy',
      'Performance reporting',
    ],
    exclusionsList: [
      'Paid advertising expenditure (billed directly to Meta/Google)',
      'Paid influencer talent fees (if paid creators are chosen)',
      'Complimentary meals for dining collaborations',
      'Additional production shoots beyond 1 planned monthly shoot',
      'Major website redevelopment or custom ecommerce rebuilds',
      'Third party software subscriptions (e.g., paid loyalty/WhatsApp SaaS)',
    ],
    services: [
      {
        id: 'srv-production',
        name: 'Monthly Production Shoot (8 Reels + 12 Static Creatives)',
        category: 'Production',
        problemSolved: 'Inconsistent visual quality and sporadic content gaps that keep median views far below peak potential.',
        whatRexWillDo: 'Plan and direct one full monthly shoot covering macro food videography, photography, and human led series delivering 8 edited reels and 12 static creatives.',
        whyItMatters: 'High craft visuals earn attention in crowded Karachi feeds and justify signature burger pricing.',
        customerExperienceImpact: 'Guests crave the food before arriving because every visual captures real texture and freshness.',
        profitabilitySupport: 'Higher performing creatives reduce wasted ad impressions and support higher margin bundle sales.',
        ownerWorkloadReduction: 'No daily phone filming or editing scrambles; one scheduled shoot handles the month.',
        operationalPeaceOfMind: 'Approved shot lists mean minimal disruption to active kitchen service.',
      },
      {
        id: 'srv-distribution',
        name: 'Social Media Management & Multi Platform Publishing',
        category: 'Distribution',
        problemSolved: 'Great assets trapped on a single feed without platform native formatting, timing, or community replies.',
        whatRexWillDo: 'Schedule, adapt, caption, keyword tag, and publish across Instagram, Facebook, TikTok, and YouTube Shorts alongside community management.',
        whyItMatters: 'Turns 8 original reels into up to 32 video placements, compounding organic discovery across demographics.',
        customerExperienceImpact: 'Diners get fast, warm replies to menu, location, and timing questions in comments and DMs.',
        profitabilitySupport: 'Multiplies organic impressions per production rupee spent.',
        ownerWorkloadReduction: 'Eliminates late night posting and manual inbox triaging.',
        operationalPeaceOfMind: 'Consistent brand voice and visual discipline across every public channel.',
      },
      {
        id: 'srv-performance',
        name: 'Performance Marketing Management (Meta Ads)',
        category: 'Performance',
        problemSolved: 'Unstructured post boosting that chases cheap likes rather than measurable neighborhood orders.',
        whatRexWillDo: 'Audit the ad account, restructure Awareness/Consideration/Conversion/Retention funnels, run local geo targeting, A/B test creatives, and manage Pixel/CAPI tracking.',
        whyItMatters: 'Disciplined paid media turns existing appetite into repeatable daily order volume.',
        customerExperienceImpact: 'Shows relevant offers and nearest location details to diners already nearby and hungry.',
        profitabilitySupport: 'Tracks cost per acquired order against real contribution margin rather than vanity clicks.',
        ownerWorkloadReduction: 'Zero time wasted navigating Ads Manager or guessing daily budgets.',
        operationalPeaceOfMind: 'Clear budget boundaries with commercial reporting tied to real orders.',
      },
      {
        id: 'srv-search',
        name: 'SEO, GEO, AI Search & Google Business Profile',
        category: 'Search & Web',
        problemSolved: 'High intent hungry searchers around Maskan & Gulshan finding competitors first on Google Maps or AI recommendations.',
        whatRexWillDo: 'Optimize Google Business Profile, local keywords, structured schema data, website metadata, and AI search discoverability cues.',
        whyItMatters: 'Captures customers who already decided they want a cheeseburger tonight.',
        customerExperienceImpact: 'Accurate pin location, live hours, crisp photos, and one tap ordering reduce frustration.',
        profitabilitySupport: 'Organic search & Maps discovery lowers long term blended customer acquisition cost.',
        ownerWorkloadReduction: 'Routine profile updates, holiday hours, and technical hygiene managed proactively.',
        operationalPeaceOfMind: 'Your digital storefront stays accurate, backed up, and search ready.',
      },
      {
        id: 'srv-reputation',
        name: 'Reputation Management & Routine Website Care',
        category: 'Search & Web',
        problemSolved: 'Unanswered reviews and slow or outdated site pages quietly leaking ready to buy orders.',
        whatRexWillDo: 'Design in store review QR touchpoints, monitor sentiment, craft thoughtful review responses, and maintain routine website updates, backups, and analytics.',
        whyItMatters: 'Credible reviews remove hesitation for first time diners while smooth mobile UX protects conversion.',
        customerExperienceImpact: 'Guests feel heard after dining and enjoy effortless mobile browsing before ordering.',
        profitabilitySupport: 'Small improvements in mobile conversion and rating trust compound across all traffic sources.',
        ownerWorkloadReduction: 'Removes the stress of monitoring reviews or fixing routine site glitches yourself.',
        operationalPeaceOfMind: 'Protected brand reputation and dependable web presence.',
      },
      {
        id: 'srv-influencers',
        name: 'Influencer Coordination & Promotional Strategy',
        category: 'Distribution',
        problemSolved: 'Unstructured creator visits and reactive discounts that erode margins.',
        whatRexWillDo: 'Identify vetted local Karachi food creators, coordinate complimentary dining collaborations, verify deliverables, and design margin safe promotions.',
        whyItMatters: 'Local creators accelerate neighborhood word of mouth while disciplined bundles raise average order value.',
        customerExperienceImpact: 'Authentic recommendations and fun limited time drops keep the brand exciting.',
        profitabilitySupport: 'Combines zero cash fee creator reach with margin checked promotional mechanics.',
        ownerWorkloadReduction: 'Rex Media handles creator outreach, scheduling, and follow up.',
        operationalPeaceOfMind: 'Every promotion is evaluated against food cost and kitchen throughput first.',
      },
    ],
    optionalRequirements: [
      {
        id: 'opt-extra-shoot',
        title: 'Additional Monthly Production Shoot',
        description: 'Extra dedicated studio/on location shoot day for seasonal launches or branch openings.',
        configuredPricePkr: null,
      },
      {
        id: 'opt-web-rebuild',
        title: 'Full Custom Website / Ordering Experience Redesign',
        description: 'End to end redesign and custom development beyond routine maintenance.',
        configuredPricePkr: null,
      },
      {
        id: 'opt-whatsapp-loyalty',
        title: 'Opt in WhatsApp Marketing & Digital Loyalty Integration',
        description: 'Setup and campaign management (excludes external third party SaaS subscription fees).',
        configuredPricePkr: null,
      },
      {
        id: 'opt-paid-creators',
        title: 'Paid Tier 1 Creator & Talent Management',
        description: 'Negotiation and production coordination for paid celebrity/macro influencer campaigns.',
        configuredPricePkr: null,
      },
    ],
  },
  assetManifest: {
    logos: [
      {
        label: 'One Cheese Away Official Logo',
        path: './assets/brand/one-cheese-away-logo.jpg',
        status: 'supplied',
      },
      {
        label: 'Rex Media Official Logo',
        path: './assets/brand/rex-media-logo.png',
        status: 'supplied',
      },
    ],
    conceptVisuals: [
      {
        label: 'Studio Smash Cheeseburger Concept',
        path: './src/assets/images/hero_smash_cheeseburger_1797087715650.jpg',
        note: 'Concept visual replaceable with Shoot #1 photography when available.',
      },
      {
        label: 'The Midnight Craving Vertical Concept',
        path: './src/assets/images/concept_midnight_craving_1797087715275.jpg',
        note: 'Storyboard concept preview.',
      },
      {
        label: 'Behind the Bite Kitchen Concept',
        path: './src/assets/images/concept_kitchen_craft_1797087718651.jpg',
        note: 'Storyboard & Brand Face series concept preview.',
      },
      {
        label: 'Commercial Food Shoot Studio',
        path: './src/assets/images/portfolio_studio_table_1797087716463.jpg',
        note: 'Studio craft demonstration visual.',
      },
      {
        label: 'Urban Dining Social Proof Concept',
        path: './src/assets/images/karachi_food_culture_1797087717983.jpg',
        note: 'Lifestyle & creator collaboration concept preview.',
      },
    ],
  },
  soundDefaults: {
    enabledByDefault: false,
    sfxVolume: 0.65,
    musicVolume: 0.28,
  },
};

export const PROPOSAL_REGISTRY: Record<string, ProposalClientConfig> = {
  onecheeseaway: ONE_CHEESE_AWAY_CONFIG,
  greenhouse: {
    ...ONE_CHEESE_AWAY_CONFIG,
    slug: 'greenhouse',
    clientName: 'Greenhouse',
    proposalName: 'The Greenhouse Growth Blueprint',
  },
  feen: {
    ...ONE_CHEESE_AWAY_CONFIG,
    slug: 'feen',
    clientName: 'Feen',
    proposalName: 'The Feen Growth Blueprint',
  },
  gohar: {
    ...ONE_CHEESE_AWAY_CONFIG,
    slug: 'gohar',
    clientName: 'Gohar',
    proposalName: 'The Gohar Growth Blueprint',
  },
};

export function resolveActiveProposal(): ProposalClientConfig {
  if (typeof window === 'undefined') return ONE_CHEESE_AWAY_CONFIG;
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('client')?.toLowerCase().trim();
  if (querySlug && PROPOSAL_REGISTRY[querySlug]) {
    return PROPOSAL_REGISTRY[querySlug];
  }
  const pathSeg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (pathSeg && PROPOSAL_REGISTRY[pathSeg]) {
    return PROPOSAL_REGISTRY[pathSeg];
  }
  return ONE_CHEESE_AWAY_CONFIG;
}

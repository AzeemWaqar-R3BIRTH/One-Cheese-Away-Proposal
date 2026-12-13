import { useCallback, useEffect, useMemo, useState } from 'react';
import Lenis from 'lenis';
import { CHAPTERS, resolveActiveProposal } from './config/proposals';
import { CustomCursor } from './components/ui/CustomCursor';
import { ChapterNav } from './components/layout/ChapterNav';
import { Chapter00Preloader } from './components/chapters/Chapter00Preloader';
import { DeliveryIntro } from './components/chapters/DeliveryIntro';
import { Chapter01HeroUrgency } from './components/chapters/Chapter01HeroUrgency';
import { Chapter02ReceiptAudit } from './components/chapters/Chapter02ReceiptAudit';
import { Chapter03Competitors } from './components/chapters/Chapter03Competitors';
import { Chapter04GrowthBurger } from './components/chapters/Chapter04GrowthBurger';
import { Chapter05CreativeBlitz } from './components/chapters/Chapter05CreativeBlitz';
import { Chapter06FunnelSimulator } from './components/chapters/Chapter06FunnelSimulator';
import { Chapter07SearchReviewsWeb } from './components/chapters/Chapter07SearchReviewsWeb';
import { Chapter08BuzzSpecialsLoyalty } from './components/chapters/Chapter08BuzzSpecialsLoyalty';
import { Chapter09RoadmapControl } from './components/chapters/Chapter09RoadmapControl';
import { Chapter10InvestmentClose } from './components/chapters/Chapter10InvestmentClose';
import { trackProposalEvent } from './utils/analytics';

type ExperienceStage = 'preloader' | 'delivery' | 'proposal';

const PREFS_STORAGE_KEY = 'rex_unfold_selections_v1';

export default function App() {
  const config = useMemo(() => resolveActiveProposal(), []);

  const initialAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [stage, setStage] = useState<ExperienceStage>(
    initialAutostart ? 'proposal' : 'preloader',
  );
  const [activeChapterId, setActiveChapterId] = useState<string>('ch-01');
  const [scrollProgressPct, setScrollProgressPct] = useState<number>(0);

  // Persisted visitor selections
  const [selectedIngredientIds, setSelectedIngredientIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['bottomBun', 'patty', 'cheese', 'topBun'];
    try {
      const saved = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.ingredients)) return parsed.ingredients;
      }
    } catch {
      // ignore
    }
    return ['bottomBun', 'patty', 'cheese', 'topBun'];
  });

  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['double-trouble', 'cheese-drop'];
    try {
      const saved = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.campaigns)) return parsed.campaigns;
      }
    } catch {
      // ignore
    }
    return ['double-trouble', 'cheese-drop'];
  });

  const [selectedOptionalIds, setSelectedOptionalIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.optionals)) return parsed.optionals;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [discoveredEggs, setDiscoveredEggs] = useState<string[]>([]);
  const [visitedChapters, setVisitedChapters] = useState<string[]>(['ch-01']);

  const unlockEgg = useCallback((eggId: string) => {
    setDiscoveredEggs((prev) => (prev.includes(eggId) ? prev : [...prev, eggId]));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          ingredients: selectedIngredientIds,
          campaigns: selectedCampaignIds,
          optionals: selectedOptionalIds,
        }),
      );
    } catch {
      // ignore
    }
  }, [selectedIngredientIds, selectedCampaignIds, selectedOptionalIds]);

  useEffect(() => {
    trackProposalEvent({ type: 'proposal_visit', slug: config.slug });
  }, [config.slug]);

  useEffect(() => {
    if (stage !== 'proposal') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    }

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct =
        docHeight > 0
          ? Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)))
          : 0;
      setScrollProgressPct(pct);

      const markerY = window.innerHeight * 0.35;
      for (let i = CHAPTERS.length - 1; i >= 0; i--) {
        const el = document.getElementById(CHAPTERS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= markerY) {
            const chId = CHAPTERS[i].id;
            setActiveChapterId(chId);
            setVisitedChapters((prev) =>
              prev.includes(chId) ? prev : [...prev, chId],
            );
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [stage]);

  const navigateToChapter = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      trackProposalEvent({ type: 'chapter_engagement', chapterId: id });
    }
  }, []);

  const toggleIngredient = useCallback((id: string) => {
    setSelectedIngredientIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const toggleCampaign = useCallback((id: string) => {
    setSelectedCampaignIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const toggleOptional = useCallback((id: string) => {
    setSelectedOptionalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const allChaptersVisited = visitedChapters.length >= CHAPTERS.length - 1;

  return (
    <div data-stage={stage}>
      <CustomCursor />

      {stage === 'preloader' && (
        <Chapter00Preloader
          config={config}
          onComplete={() => setStage('delivery')}
          onDinoEasterEgg={() => unlockEgg('dino-3x')}
        />
      )}

      {stage === 'delivery' && (
        <DeliveryIntro
          config={config}
          onEnterProposal={() => {
            setStage('proposal');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {stage === 'proposal' && (
        <>
          <ChapterNav
            config={config}
            activeChapterId={activeChapterId}
            scrollProgressPct={scrollProgressPct}
            discoveredEggsCount={discoveredEggs.length + (allChaptersVisited ? 1 : 0)}
            totalEggsCount={8}
            onNavigateChapter={navigateToChapter}
            onRestartExperience={() => {
              window.scrollTo({ top: 0 });
              setStage('delivery');
            }}
          />

          <main>
            <Chapter01HeroUrgency
              config={config}
              onExploreNext={() => navigateToChapter('ch-02')}
              onJumpToInvestment={() => navigateToChapter('ch-10')}
            />
            <Chapter02ReceiptAudit
              config={config}
              onUnlockPrinterEgg={() => unlockEgg('printer-click')}
              onUnlockCheeseSliceEgg={() => unlockEgg('cheese-slice')}
            />
            <Chapter03Competitors config={config} />
            <Chapter04GrowthBurger
              config={config}
              selectedIngredientIds={selectedIngredientIds}
              onToggleIngredient={toggleIngredient}
              onSetAllIngredients={setSelectedIngredientIds}
              onCompleteBurgerEgg={() => unlockEgg('complete-burger')}
            />
            <Chapter05CreativeBlitz
              config={config}
              onUnlockCheesePullEgg={() => unlockEgg('cheese-pull')}
            />
            <Chapter06FunnelSimulator />
            <Chapter07SearchReviewsWeb config={config} />
            <Chapter08BuzzSpecialsLoyalty
              config={config}
              selectedCampaignIds={selectedCampaignIds}
              onToggleCampaign={toggleCampaign}
            />
            <Chapter09RoadmapControl config={config} />
            <Chapter10InvestmentClose
              config={config}
              selectedIngredientIds={selectedIngredientIds}
              selectedCampaignIds={selectedCampaignIds}
              selectedOptionalIds={selectedOptionalIds}
              allChaptersVisited={allChaptersVisited}
              onToggleOptional={toggleOptional}
              onUnlockBellEgg={() => unlockEgg('order-bell')}
              onUnlockKitchenTicketEgg={() => unlockEgg('kitchen-ticket')}
              onDinoEasterEgg={() => unlockEgg('dino-3x')}
              onRestartExperience={() => {
                window.scrollTo({ top: 0 });
                setStage('delivery');
              }}
            />
          </main>
        </>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { Check, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { GrowthBurgerScene } from '../../three/GrowthBurgerScene';
import { LazySceneViewport } from '../../three/LazySceneViewport';
import { soundManager } from '../../audio/SoundManager';
import { trackProposalEvent } from '../../utils/analytics';
import { formatPkr } from '../../utils/calculators';

interface Chapter04GrowthBurgerProps {
  config: ProposalClientConfig;
  selectedIngredientIds: string[];
  onToggleIngredient: (id: string) => void;
  onSetAllIngredients: (ids: string[]) => void;
  onCompleteBurgerEgg: () => void;
}

export const Chapter04GrowthBurger: React.FC<Chapter04GrowthBurgerProps> = ({
  config,
  selectedIngredientIds,
  onToggleIngredient,
  onSetAllIngredients,
  onCompleteBurgerEgg,
}) => {
  const [exploded, setExploded] = useState(false);
  const [activeInspectId, setActiveInspectId] = useState<string>('cheese');

  const ingredients = config.burgerIngredients;
  const allComplete = selectedIngredientIds.length === ingredients.length;

  const activeItem =
    ingredients.find((i) => i.id === activeInspectId) ?? ingredients[0];

  const handleToggle = (id: string, index: number) => {
    const isAdding = !selectedIngredientIds.includes(id);
    soundManager.playIngredientPlace(index);
    onToggleIngredient(id);
    setActiveInspectId(id);
    trackProposalEvent({
      type: 'burger_ingredient_toggle',
      ingredientId: id,
      active: isAdding,
    });
    if (isAdding && selectedIngredientIds.length + 1 === ingredients.length) {
      soundManager.playConfirm();
      onCompleteBurgerEgg();
    }
  };

  const handleCompleteRecipe = () => {
    soundManager.playConfirm();
    onSetAllIngredients(ingredients.map((i) => i.id));
    setExploded(false);
    onCompleteBurgerEgg();
  };

  const handleReset = () => {
    soundManager.playPaperUnfold();
    onSetAllIngredients(['bottomBun', 'patty', 'cheese', 'topBun']);
    setExploded(false);
  };

  return (
    <section
      id="ch-04"
      aria-label="Chapter 04: Build Your 3D Growth Architecture"
      className="bg-[#111111] text-[#F0EDE5] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#F0EDE5]/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFCA28] mb-3">
              Chapter 04 of 08 · Signature 3D Growth Architecture
            </p>
            <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#FFF4DE]">
              WHY HALF A SYSTEM LOSES MONEY.
            </h2>
            <p className="text-sm md:text-base text-[#F0EDE5]/80 mt-3 max-w-2xl">
              Great reels without Paid Ads don&apos;t scale. Paid Ads without a fast Website &amp; Google Maps foundation burn margin. Toggle every layer below to see how all 8 disciplines lock together into one revenue engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundManager.playConfirm();
                setExploded((e) => !e);
              }}
              className={`inline-flex items-center gap-2 px-4 min-h-[42px] font-mono text-xs uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exploded
                  ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28] font-semibold'
                  : 'border-[#F0EDE5]/30 text-[#F0EDE5] hover:border-[#FFCA28]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{exploded ? 'Collapse Stack' : 'Exploded View'}</span>
            </button>

            <button
              type="button"
              onClick={handleCompleteRecipe}
              className="inline-flex items-center gap-2 px-5 min-h-[42px] bg-[#004643] text-[#F0EDE5] font-mono text-xs uppercase tracking-wider hover:bg-[#005a56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FFCA28]" />
              <span>Activate Full 8 Layer Stack</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 min-h-[42px] border border-[#F0EDE5]/25 text-[#F0EDE5]/80 font-mono text-xs uppercase tracking-wider hover:text-[#FFCA28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="md:col-span-5 lg:col-span-4 space-y-2">
            {[...ingredients].reverse().map((item, idx) => {
              const selected = selectedIngredientIds.includes(item.id);
              const inspecting = activeInspectId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggle(item.id, idx)}
                  className={`w-full p-3.5 text-left border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    selected
                      ? inspecting
                        ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28]'
                        : 'bg-[#1D1D1D] text-[#FFF4DE] border-[#FFCA28]/50'
                      : 'bg-[#151515] text-[#F0EDE5]/55 border-[#F0EDE5]/10 hover:border-[#F0EDE5]/35'
                  }`}
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-75">
                      {item.culinaryName}
                    </p>
                    <p className="font-semibold text-sm">{item.marketingDiscipline}</p>
                  </div>
                  <span
                    className={`w-6 h-6 flex items-center justify-center border shrink-0 ${
                      selected
                        ? inspecting
                          ? 'bg-[#121212] text-[#FFCA28] border-[#121212]'
                          : 'bg-[#FFCA28] text-[#121212] border-[#FFCA28]'
                        : 'border-current/30'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 lg:col-span-5 h-[320px] sm:h-[420px] md:h-[490px] lg:h-[540px] border border-[#F0EDE5]/15 bg-[#111111] relative">
            <LazySceneViewport fallbackLabel="Loading 3D Growth Burger...">
              <GrowthBurgerScene
                ingredients={ingredients}
                selectedIds={selectedIngredientIds}
                exploded={exploded}
                activeId={activeInspectId}
                onSelectIngredient={(id) => {
                  soundManager.playIngredientPlace(2);
                  setActiveInspectId(id);
                }}
              />
            </LazySceneViewport>
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none font-mono text-[11px] text-[#F0EDE5]/65">
              <span>Layers Active: {selectedIngredientIds.length} / {ingredients.length}</span>
              <span>Drag to rotate · Click layer</span>
            </div>
          </div>

          <div className="md:col-span-12 lg:col-span-3 flex flex-col justify-between border border-[#F0EDE5]/15 bg-[#161616] p-5 sm:p-6">
            <div className="space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#FFCA28]">
                  Selected Layer Strategy
                </p>
                <h3 className="font-display text-3xl text-[#FFF4DE] mt-1">
                  {activeItem.marketingDiscipline}
                </h3>
                <p className="font-mono text-xs text-[#F0EDE5]/60 mt-1">
                  Layer: {activeItem.culinaryName}
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF9F1C] mb-1">
                    Why Skipping This Hurts
                  </p>
                  <p className="text-[#F0EDE5]/85 leading-relaxed">{activeItem.summary}</p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF9F1C] mb-1">
                    Rex Media Execution
                  </p>
                  <p className="text-[#F0EDE5]/85 leading-relaxed">
                    {activeItem.recommendation}
                  </p>
                </div>

                <div className="p-3.5 bg-[#004643]/40 border border-[#004643]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFCA28] mb-1">
                    Direct Store Benefit
                  </p>
                  <p className="text-[#F0EDE5] leading-relaxed">
                    {activeItem.businessBenefit}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#F0EDE5]/15 space-y-2">
              {allComplete && (
                <div className="p-3 bg-[#FFCA28] text-[#121212] font-mono text-xs font-bold uppercase tracking-wider">
                  ALL 8 GROWTH LAYERS ACTIVATED.
                </div>
              )}
              <p className="text-[11px] text-[#F0EDE5]/60 leading-relaxed">
                All 8 disciplines are included in your {formatPkr(config.commercial.baseRetainerPkr)} monthly partnership scope.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

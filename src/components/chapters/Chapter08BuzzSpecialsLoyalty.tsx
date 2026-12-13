import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { ProposalClientConfig } from '../../config/proposals';
import { soundManager } from '../../audio/SoundManager';

interface Chapter08BuzzSpecialsLoyaltyProps {
  config: ProposalClientConfig;
  selectedCampaignIds: string[];
  onToggleCampaign: (id: string) => void;
}

export const Chapter08BuzzSpecialsLoyalty: React.FC<Chapter08BuzzSpecialsLoyaltyProps> = ({
  config,
  selectedCampaignIds,
  onToggleCampaign,
}) => {
  const [stamps, setStamps] = useState(3);

  const selectedObjects = config.specialsMenu.filter((s) =>
    selectedCampaignIds.includes(s.id),
  );

  return (
    <section
      id="ch-06"
      aria-label="Chapter 06: Karachi Buzz, Specials and Repeat Loyalty"
      className="bg-[#FFCA28] text-[#121212] py-14 sm:py-20 lg:py-28 px-4 sm:px-6 md:px-12 border-b border-[#121212]/15 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#004643] font-semibold mb-3">
              Chapter 06 of 08 · Karachi Word of Mouth, Offers &amp; Retention
            </p>
            <h2 className="font-display text-4xl md:text-6xl leading-[0.95] text-[#121212]">
              MAKE GULSHAN TALK ABOUT YOU AND KEEP COMING BACK.
            </h2>
          </div>
          <div className="lg:col-span-5 text-sm md:text-base text-[#121212]/85 leading-relaxed">
            Acquiring a customer once leaves profit on the table. Combine zero cash fee Karachi micro creator buzz, margin safe menu specials, and repeat loyalty so regulars stop checking competitor apps.
          </div>
        </div>

        {/* Interactive Specials Selector (Synced to Checkout) */}
        <div className="bg-[#121212] text-[#F0EDE5] p-5 sm:p-8 border-2 border-[#121212] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#FFCA28]">
                Select Promotional Specials to Activate ({selectedObjects.length} Selected)
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#FFF4DE] mt-1">
                THE SPECIALS MENU (SYNCED TO YOUR ORDER TICKET)
              </h3>
            </div>
            <span className="font-mono text-xs text-[#FF9F1C]">
              Margin checked before launch
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.specialsMenu.map((item) => {
              const isSelected = selectedCampaignIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundManager.playConfirm();
                    onToggleCampaign(item.id);
                  }}
                  className={`text-left border transition-colors flex flex-col sm:flex-row overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'border-[#FFCA28] bg-[#1C1A12]'
                      : 'border-[#F0EDE5]/15 bg-[#171717] hover:border-[#FFCA28]/60'
                  }`}
                >
                  <div className="sm:w-36 h-36 sm:h-auto shrink-0 bg-[#101010]">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[10px] uppercase text-[#FF9F1C]">
                          {item.tagline}
                        </p>
                        <h4 className="font-display text-2xl text-[#FFF4DE]">{item.name}</h4>
                      </div>
                      <span
                        className={`w-6 h-6 flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28]'
                            : 'border-[#F0EDE5]/30'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </div>
                    <p className="text-xs text-[#F0EDE5]/80 leading-relaxed">{item.concept}</p>
                    <p className="text-[11px] font-mono text-[#FFCA28]/90 pt-1">
                      {item.marginNote}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Loyalty Card */}
        <div className="bg-[#004643] text-[#F0EDE5] border-2 border-[#121212] p-5 sm:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFCA28]">
                Optional Retention Loop Concept
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#FFF4DE]">THE CHEESE CLUB</h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#FFCA28]">
              {stamps}/6 Visits
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
            {Array.from({ length: 6 }, (_, i) => {
              const filled = i < stamps;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Loyalty stamp ${i + 1}`}
                  onClick={() => {
                    soundManager.playConfirm();
                    setStamps(i + 1);
                  }}
                  className={`aspect-square sm:aspect-[4/3] border font-mono text-xs sm:text-sm font-bold flex items-center justify-center cursor-pointer ${
                    filled
                      ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28]'
                      : 'bg-[#003331] text-[#F0EDE5]/50 border-[#F0EDE5]/20 hover:border-[#FFCA28]'
                  }`}
                >
                  {filled ? '★' : i + 1}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0EDE5]/15 text-xs sm:text-sm">
            <span className="text-[#F0EDE5]/85">
              {stamps >= 6
                ? 'Reward unlocked: Loaded Fries / Melt Upgrade!'
                : `${6 - stamps} more visits to reward repeat patronage.`}
            </span>
            <button
              type="button"
              onClick={() => {
                soundManager.playConfirm();
                setStamps((s) => (s >= 6 ? 1 : s + 1));
              }}
              className="px-5 min-h-[42px] bg-[#FFCA28] text-[#121212] font-mono text-xs font-bold uppercase shrink-0 cursor-pointer"
            >
              Tap Stamp
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

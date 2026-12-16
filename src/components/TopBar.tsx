import React from 'react';
import { Plus } from 'lucide-react';
import { SatinBowIllustration } from './CoquetteMotifs';

export type NavTab = 'today' | 'calendar' | 'streaks' | 'manage';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onAddHabit: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'streaks', label: 'Streaks' },
  { id: 'manage', label: 'Rituals' },
];

export function TopBar({ activeTab, onSelectTab, onAddHabit }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F8F7F2]/90 backdrop-blur-md border-b border-[#DCEBFA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex items-center gap-2.5 text-[#405C78] hover:text-[#2F465E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#637F9D] rounded-lg"
        >
          <SatinBowIllustration className="w-7 h-5 shrink-0" tone="baby" />
          <span className="font-serif-editorial text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0">
            Little Rituals
          </span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#637F9D] rounded ${
                  isActive
                    ? 'text-[#2F465E] font-semibold'
                    : 'text-[#637F9D] hover:text-[#405C78]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#637F9D]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddHabit}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#405C78] text-[#F8F7F2] text-sm font-medium hover:bg-[#2F465E] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#637F9D]"
          >
            <Plus className="w-4 h-4" />
            <span>New Ritual</span>
          </button>
        </div>
      </div>
    </header>
  );
}

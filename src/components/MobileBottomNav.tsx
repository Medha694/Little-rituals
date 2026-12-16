import React from 'react';
import { CalendarDays, Flame, ListChecks, Sparkles } from 'lucide-react';
import { NavTab } from './TopBar';

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const MOBILE_TABS: {
  id: NavTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'today', label: 'Today', Icon: Sparkles },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'streaks', label: 'Streaks', Icon: Flame },
  { id: 'manage', label: 'Rituals', Icon: ListChecks },
];

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F7F2]/95 backdrop-blur-md border-t border-[#BBD5F0]"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
                isActive ? 'text-[#2F465E]' : 'text-[#637F9D]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              <span className={`text-[11px] mt-0.5 whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

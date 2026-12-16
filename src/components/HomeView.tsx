import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Edit3,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react';
import { DailyLog, Habit, TimeOfDay } from '../types/rituals';
import { formatLongDate, getTodayKey, getWeekStrip } from '../utils/dates';
import { calculateHabitStreakSummary } from '../utils/streaks';
import {
  BlueFlameIcon,
  BlueHeartIcon,
  HabitMotifIcon,
  PearlDivider,
  SatinBowIllustration,
  SilverSparkleIcon,
  SparkleBurst,
  WhiteFlowerIcon,
} from './CoquetteMotifs';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  habits: Habit[];
  logsByDate: Record<string, DailyLog>;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onSaveDailyNote: (dateKey: string, note: string) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onAddHabit: () => void;
  journalTitle: string;
  userEmail: string | null;
  userName: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  authBusy: boolean;
  overallStreak: number;
}

const FILTER_OPTIONS: ('All' | TimeOfDay)[] = [
  'All',
  'Morning',
  'Afternoon',
  'Evening',
  'Anytime',
];

export function HomeView({
  habits,
  logsByDate,
  selectedDateKey,
  onSelectDateKey,
  onToggleHabit,
  onSaveDailyNote,
  onEditHabit,
  onDeleteHabit,
  onAddHabit,
  journalTitle,
  userEmail,
  userName,
  onSignIn,
  onSignOut,
  authBusy,
  overallStreak,
}: HomeViewProps) {
  const [timeFilter, setTimeFilter] = useState<'All' | TimeOfDay>('All');
  const [recentlyCheckedId, setRecentlyCheckedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const currentLog = logsByDate[selectedDateKey];
  const completedSet = useMemo(
    () => new Set(currentLog?.completedHabitIds || []),
    [currentLog]
  );

  const [noteDraft, setNoteDraft] = useState(currentLog?.note || '');
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNoteDraft(currentLog?.note || '');
    setNoteSavedToast(false);
  }, [selectedDateKey, currentLog?.note]);

  const totalCount = activeHabits.length;
  const completedCount = activeHabits.filter((h) => completedSet.has(h.id)).length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredHabits = useMemo(() => {
    if (timeFilter === 'All') return activeHabits;
    return activeHabits.filter((h) => h.timeOfDay === timeFilter);
  }, [activeHabits, timeFilter]);

  const weekStrip = useMemo(() => getWeekStrip(selectedDateKey), [selectedDateKey]);
  const todayKey = getTodayKey();

  const handleCheckClick = (habitId: string) => {
    const wasDone = completedSet.has(habitId);
    onToggleHabit(habitId, selectedDateKey);
    if (!wasDone) {
      setRecentlyCheckedId(habitId);
      window.setTimeout(() => {
        setRecentlyCheckedId((curr) => (curr === habitId ? null : curr));
      }, 700);
    }
  };

  const handleNoteCommit = () => {
    if (noteDraft.trim() !== (currentLog?.note || '').trim()) {
      onSaveDailyNote(selectedDateKey, noteDraft.trim());
      setNoteSavedToast(true);
      window.setTimeout(() => setNoteSavedToast(false), 1800);
    }
  };

  // SVG progress circle math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPct / 100) * circumference;

  return (
    <div className="space-y-8">
      {/* Hero Stationery Card */}
      <section className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl shadow-stationery overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Welcome, Progress Ring, Cloud Sync */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-xs font-medium text-[#637F9D] tracking-wide">
                  {journalTitle} <span aria-hidden="true">·</span> {formatLongDate(selectedDateKey)}
                </p>

                <div className="flex items-center gap-3 flex-wrap">
                  <PWAInstallButton variant="inline" />
                  {userEmail ? (
                    <div className="flex items-center gap-2 text-xs text-[#637F9D]">
                      <Cloud className="w-3.5 h-3.5 text-[#637F9D]" />
                      <span className="truncate max-w-[160px]">{userName || userEmail}</span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="inline-flex items-center gap-1 text-[#405C78] hover:text-[#2F465E] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignIn}
                      disabled={authBusy}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#405C78] hover:text-[#2F465E] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      <span>{authBusy ? 'Connecting...' : 'Sync diary with Google'}</span>
                    </button>
                  )}
                </div>
              </div>

              <h1 className="font-handwritten-accent text-3xl sm:text-4xl font-semibold text-[#405C78] leading-tight text-balance pt-1">
                A little progress every day ♡
              </h1>
              <p className="text-sm text-[#637F9D] max-w-xl leading-relaxed">
                Keep your daily moments gentle and deliberate. Check off each ritual to tie another ribbon onto your week.
              </p>
            </div>

            {/* Powder-Blue Daily Progress Circle & Quiet Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 bg-[#DCEBFA]/45 border border-[#BBD5F0]/80 rounded-2xl p-5">
              <div className="relative w-32 h-32 shrink-0 flex items-center justify-center mx-auto sm:mx-0">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="#F8F7F2"
                    stroke="#DCEBFA"
                    strokeWidth="10"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#637F9D"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif-editorial text-3xl font-bold text-[#405C78] tabular-nums leading-none">
                    {completionPct}%
                  </span>
                  <span className="text-[11px] font-medium text-[#637F9D] mt-1">
                    {selectedDateKey === todayKey ? 'today' : 'selected'}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-3 text-center sm:text-left">
                <div>
                  <p className="font-serif-editorial text-xl font-semibold text-[#405C78]">
                    {completedCount === totalCount && totalCount > 0
                      ? 'Every ritual completed with grace'
                      : `${completedCount} of ${totalCount} rituals checked off`}
                  </p>
                  <p className="font-handwritten-accent text-base text-[#637F9D] mt-0.5">
                    {completionPct === 100 && totalCount > 0
                      ? 'You kept every promise to yourself today.'
                      : 'Soft consistency builds the sweetest days.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-[#405C78] pt-1">
                  <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
                    <BlueFlameIcon className="w-4 h-4" lit={overallStreak > 0} />
                    {overallStreak} day overall streak
                  </span>
                  <span aria-hidden="true" className="text-[#8FB5DC]">·</span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums font-medium">
                    <BlueHeartIcon className="w-4 h-4" variant={completedCount > 0 ? 'filled' : 'outline'} />
                    {totalCount - completedCount} remaining
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Blue Coquette Stationery Image */}
          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#DCEBFA]/50 border-t lg:border-t-0 lg:border-l border-[#DCEBFA]">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/blue_coquette_ribbon_hero_1797441133630.jpg"
                alt="Powder blue satin bows, cream stationery cards, pearls, and white flowers"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-blue-gingham text-center">
                <SatinBowIllustration className="w-16 h-10 mb-3" tone="baby" />
                <p className="font-handwritten-accent text-lg text-[#405C78]">
                  Little Rituals Stationery
                </p>
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#405C78]/15 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* 7-Day Ribbon Date Scroller */}
      <section aria-label="Choose day">
        <div className="bg-[#F8F7F2] border border-[#DCEBFA] rounded-2xl p-3 shadow-xs">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {weekStrip.map((day) => {
              const isSelected = day.dateKey === selectedDateKey;
              const log = logsByDate[day.dateKey];
              const dayCompletedCount = activeHabits.filter((h) =>
                log?.completedHabitIds.includes(h.id)
              ).length;
              const allDone = totalCount > 0 && dayCompletedCount === totalCount;
              const someDone = dayCompletedCount > 0;

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => onSelectDateKey(day.dateKey)}
                  className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl min-h-[64px] transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#405C78] text-[#F8F7F2] shadow-xs'
                      : 'bg-[#DCEBFA]/35 text-[#405C78] hover:bg-[#DCEBFA]/70'
                  }`}
                >
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-[#DCEBFA]' : 'text-[#637F9D]'
                    }`}
                  >
                    {day.weekdayShort}
                  </span>
                  <span className="text-base font-semibold tabular-nums mt-0.5">
                    {day.dayNumber}
                  </span>
                  <span className="mt-1 h-3 flex items-center justify-center">
                    {allDone ? (
                      <BlueHeartIcon className="w-3 h-3" variant={isSelected ? 'soft' : 'filled'} />
                    ) : someDone ? (
                      <BlueHeartIcon className="w-3 h-3" variant="soft" />
                    ) : (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          day.isToday
                            ? isSelected
                              ? 'bg-[#F8F7F2]'
                              : 'bg-[#637F9D]'
                            : 'bg-transparent'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section Heading with Blue Bow Decorations + Filter Tabs */}
      <section aria-labelledby="todays-rituals-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SatinBowIllustration className="w-8 h-5 shrink-0" tone="baby" />
            <h2
              id="todays-rituals-heading"
              className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#405C78]"
            >
              {selectedDateKey === todayKey
                ? "Today's Rituals"
                : `Rituals for ${formatLongDate(selectedDateKey)}`}
            </h2>
            <SatinBowIllustration className="w-8 h-5 shrink-0 hidden sm:block" tone="powder" />
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter rituals by time of day"
            className="flex items-center gap-1 p-1 bg-[#DCEBFA]/60 border border-[#BBD5F0]/70 rounded-xl overflow-x-auto"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = timeFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTimeFilter(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F8F7F2] text-[#2F465E] shadow-xs'
                      : 'text-[#637F9D] hover:text-[#405C78]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Habit Cards List */}
        {filteredHabits.length === 0 ? (
          <div className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-10 text-center shadow-xs">
            <div className="flex justify-center mb-3">
              <WhiteFlowerIcon className="w-8 h-8" />
            </div>
            <p className="font-serif-editorial text-xl font-semibold text-[#405C78] mb-1">
              {activeHabits.length === 0
                ? 'Your ritual diary is ready for its first entry'
                : `No ${timeFilter.toLowerCase()} rituals scheduled`}
            </p>
            <p className="text-sm text-[#637F9D] mb-5">
              Add a soft daily habit to start building your blue satin streak.
            </p>
            <button
              type="button"
              onClick={onAddHabit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#405C78] text-[#F8F7F2] text-sm font-medium hover:bg-[#2F465E] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Ritual</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHabits.map((habit) => {
              const isCompleted = completedSet.has(habit.id);
              const isSparkling = recentlyCheckedId === habit.id;
              const streakInfo = calculateHabitStreakSummary(
                habit.id,
                logsByDate,
                todayKey
              );
              const isConfirmingDelete = confirmDeleteId === habit.id;

              return (
                <div
                  key={habit.id}
                  className={`relative rounded-2xl border p-5 transition-all duration-200 ${
                    isCompleted
                      ? 'bg-[#DCEBFA]/75 border-[#8FB5DC] shadow-xs'
                      : 'bg-[#DCEBFA]/35 border-[#BBD5F0]/80 hover:bg-[#DCEBFA]/55'
                  } ${isSparkling ? 'animate-ribbon-pop' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Tactile Check-Off Button */}
                    <button
                      type="button"
                      onClick={() => handleCheckClick(habit.id)}
                      aria-label={
                        isCompleted
                          ? `Mark ${habit.title} as incomplete`
                          : `Complete ${habit.title}`
                      }
                      aria-pressed={isCompleted}
                      className={`relative mt-0.5 min-w-[44px] min-h-[44px] rounded-2xl border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isCompleted
                          ? 'bg-[#405C78] border-[#405C78] text-[#F8F7F2] shadow-xs'
                          : 'bg-[#F8F7F2] border-[#8FB5DC] text-[#637F9D] hover:border-[#405C78]'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5 stroke-[2.4]" />
                      ) : (
                        <HabitMotifIcon icon={habit.icon} className="w-5 h-5" />
                      )}
                      <SparkleBurst active={isSparkling} />
                    </button>

                    {/* Ritual Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleCheckClick(habit.id)}
                          className="text-left cursor-pointer group"
                        >
                          <h3
                            className={`font-serif-editorial text-xl font-semibold leading-snug transition-colors ${
                              isCompleted
                                ? 'text-[#405C78] line-through decoration-[#8FB5DC]'
                                : 'text-[#2F465E] group-hover:text-[#405C78]'
                            }`}
                          >
                            {habit.title}
                          </h3>
                        </button>

                        {isCompleted && (
                          <SilverSparkleIcon className="w-4 h-4 shrink-0 mt-1" />
                        )}
                      </div>

                      {habit.description && (
                        <p className="text-xs text-[#637F9D] mt-1 leading-relaxed">
                          {habit.description}
                        </p>
                      )}

                      {/* Unboxed Metadata + Actions */}
                      <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#BBD5F0]/50">
                        <div className="flex items-center gap-2 text-xs text-[#637F9D] truncate">
                          <span>{habit.timeOfDay}</span>
                          <span aria-hidden="true">·</span>
                          <span>{habit.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-[#405C78] font-medium">
                            <BlueFlameIcon
                              className="w-3.5 h-3.5"
                              lit={streakInfo.currentStreak > 0}
                            />
                            {streakInfo.currentStreak}d
                          </span>
                        </div>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteHabit(habit.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] cursor-pointer whitespace-nowrap"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg text-xs text-[#637F9D] hover:text-[#2F465E] cursor-pointer whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => onEditHabit(habit)}
                              aria-label={`Edit ${habit.title}`}
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#637F9D] hover:text-[#2F465E] hover:bg-[#F8F7F2]/80 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(habit.id)}
                              aria-label={`Delete ${habit.title}`}
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#637F9D] hover:text-[#2F465E] hover:bg-[#F8F7F2]/80 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <PearlDivider />

      {/* Daily Handwritten Reflection Note */}
      <section aria-labelledby="daily-note-heading">
        <div className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2.5">
              <WhiteFlowerIcon className="w-5 h-5" />
              <h2
                id="daily-note-heading"
                className="font-serif-editorial text-xl font-semibold text-[#405C78]"
              >
                Evening Margin Note
              </h2>
            </div>
            {noteSavedToast && (
              <span className="font-handwritten-accent text-sm text-[#637F9D]">
                Saved to diary ♡
              </span>
            )}
          </div>

          <textarea
            rows={2}
            maxLength={300}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onBlur={handleNoteCommit}
            placeholder="Jot down a gentle thought, tea flavor, or quiet highlight from today..."
            className="w-full px-4 py-3 rounded-2xl bg-[#DCEBFA]/25 border border-[#DCEBFA] text-[#2F465E] placeholder:text-[#8FB5DC] font-handwritten-accent text-lg leading-relaxed focus:outline-none focus:border-[#8FB5DC] resize-none"
          />

          <div className="flex items-center justify-between mt-2.5">
            <span className="text-xs text-[#8FB5DC] tabular-nums">
              {noteDraft.length} / 300 characters
            </span>
            <button
              type="button"
              onClick={handleNoteCommit}
              className="px-3.5 py-1.5 rounded-xl bg-[#DCEBFA] text-[#405C78] text-xs font-medium hover:bg-[#BBD5F0] transition-colors cursor-pointer"
            >
              Save Note
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

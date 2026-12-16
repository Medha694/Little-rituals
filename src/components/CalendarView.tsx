import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { DailyLog, Habit } from '../types/rituals';
import {
  formatLongDate,
  formatMonthYear,
  getMonthCalendarCells,
  getMonthPrefix,
  getTodayKey,
} from '../utils/dates';
import {
  BlueHeartIcon,
  HabitMotifIcon,
  SatinBowIllustration,
  SilverSparkleIcon,
} from './CoquetteMotifs';

interface CalendarViewProps {
  habits: Habit[];
  logsByDate: Record<string, DailyLog>;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onSaveDailyNote: (dateKey: string, note: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({
  habits,
  logsByDate,
  selectedDateKey,
  onSelectDateKey,
  onToggleHabit,
  onSaveDailyNote,
}: CalendarViewProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );
  const activeIdSet = useMemo(
    () => new Set(activeHabits.map((h) => h.id)),
    [activeHabits]
  );

  const cells = useMemo(
    () => getMonthCalendarCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthPrefix = getMonthPrefix(viewYear, viewMonth);

  // Monthly progress calculations
  const monthStats = useMemo(() => {
    const monthCells = cells.filter((c) => c.inCurrentMonth && !c.isFuture);
    const elapsedDays = Math.max(1, monthCells.length);
    let activeDays = 0;
    let perfectDays = 0;
    let totalCheckIns = 0;

    for (const cell of monthCells) {
      const log = logsByDate[cell.dateKey];
      const count = (log?.completedHabitIds || []).filter((id) =>
        activeIdSet.has(id)
      ).length;
      if (count > 0) activeDays += 1;
      if (activeHabits.length > 0 && count === activeHabits.length) {
        perfectDays += 1;
      }
      totalCheckIns += count;
    }

    const possibleCheckIns = elapsedDays * Math.max(1, activeHabits.length);
    const completionRate =
      activeHabits.length > 0
        ? Math.min(100, Math.round((totalCheckIns / possibleCheckIns) * 100))
        : 0;

    return {
      activeDays,
      perfectDays,
      totalCheckIns,
      completionRate,
      elapsedDays,
    };
  }, [cells, logsByDate, activeIdSet, activeHabits.length]);

  const selectedLog = logsByDate[selectedDateKey];
  const selectedCompletedSet = useMemo(
    () => new Set(selectedLog?.completedHabitIds || []),
    [selectedLog]
  );
  const [dayNoteDraft, setDayNoteDraft] = useState(selectedLog?.note || '');

  useEffect(() => {
    setDayNoteDraft(selectedLog?.note || '');
  }, [selectedDateKey, selectedLog?.note]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDateKey(getTodayKey());
  };

  return (
    <div className="space-y-8">
      {/* Monthly Header & Pastel-Blue Progress Banner */}
      <section className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl shadow-stationery overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <SatinBowIllustration className="w-7 h-5" tone="baby" />
                  <h1 className="font-serif-editorial text-3xl font-semibold text-[#405C78]">
                    {formatMonthYear(viewYear, viewMonth)}
                  </h1>
                </div>
                <p className="font-handwritten-accent text-lg text-[#637F9D] mt-1">
                  Every tiny blue heart marks a day you tended to yourself ♡
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-center">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Previous month"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#DCEBFA]/60 border border-[#BBD5F0] text-[#405C78] hover:bg-[#DCEBFA] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goToToday}
                  className="px-3.5 min-h-[40px] rounded-xl bg-[#DCEBFA]/60 border border-[#BBD5F0] text-xs font-medium text-[#405C78] hover:bg-[#DCEBFA] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Next month"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#DCEBFA]/60 border border-[#BBD5F0] text-[#405C78] hover:bg-[#DCEBFA] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pastel-Blue Monthly Progress Indicators */}
            <div className="space-y-4 bg-[#DCEBFA]/40 border border-[#BBD5F0]/80 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-[#405C78]">
                  Monthly Rhythm ({monthPrefix})
                </span>
                <span className="font-serif-editorial text-xl font-bold text-[#405C78] tabular-nums">
                  {monthStats.completionRate}%
                </span>
              </div>

              <div className="w-full h-3 rounded-full bg-[#F8F7F2] border border-[#BBD5F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#BBD5F0] via-[#8FB5DC] to-[#637F9D] transition-all duration-500"
                  style={{ width: `${monthStats.completionRate}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 pt-1">
                <div>
                  <p className="text-xs text-[#637F9D]">Active Days</p>
                  <p className="font-serif-editorial text-2xl font-semibold text-[#405C78] tabular-nums">
                    {monthStats.activeDays}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#637F9D]">Full Heart Days</p>
                  <p className="font-serif-editorial text-2xl font-semibold text-[#405C78] tabular-nums">
                    {monthStats.perfectDays}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#637F9D]">Rituals Kept</p>
                  <p className="font-serif-editorial text-2xl font-semibold text-[#405C78] tabular-nums">
                    {monthStats.totalCheckIns}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[190px] lg:min-h-full bg-[#DCEBFA]/50 border-t lg:border-t-0 lg:border-l border-[#DCEBFA]">
            {!coverImgFailed ? (
              <img
                src="/src/assets/images/blue_gingham_diary_cover_1797441133356.jpg"
                alt="Blue gingham fabric with satin bow, pearls, and chamomile flowers"
                referrerPolicy="no-referrer"
                onError={() => setCoverImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full bg-blue-gingham flex items-center justify-center p-6">
                <SatinBowIllustration className="w-14 h-9" tone="dusty" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Gingham Calendar + Selected Day Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Blue Gingham-Inspired Calendar Frame */}
        <section
          aria-label="Monthly calendar grid"
          className="lg:col-span-7 bg-blue-gingham p-3 sm:p-5 rounded-3xl border border-[#BBD5F0] shadow-stationery"
        >
          <div className="bg-[#F8F7F2]/95 rounded-2xl border border-[#DCEBFA] p-4 sm:p-5">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-semibold text-[#637F9D] py-1.5"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Day Cells */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {cells.map((cell) => {
                const log = logsByDate[cell.dateKey];
                const completedCount = (log?.completedHabitIds || []).filter((id) =>
                  activeIdSet.has(id)
                ).length;
                const total = activeHabits.length;
                const isFull = total > 0 && completedCount === total;
                const isPartial = completedCount > 0 && !isFull;
                const isSelected = cell.dateKey === selectedDateKey;

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => onSelectDateKey(cell.dateKey)}
                    className={`relative flex flex-col items-center justify-between py-2 px-1 min-h-[60px] sm:min-h-[68px] rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#DCEBFA] border-[#405C78] shadow-xs'
                        : cell.inCurrentMonth
                          ? 'bg-white/85 border-[#DCEBFA] hover:border-[#8FB5DC]'
                          : 'bg-[#F8F7F2]/60 border-transparent text-[#8FB5DC]'
                    }`}
                  >
                    <span
                      className={`text-xs sm:text-sm tabular-nums ${
                        cell.isToday
                          ? 'font-bold text-[#2F465E] underline underline-offset-2'
                          : cell.inCurrentMonth
                            ? 'font-medium text-[#405C78]'
                            : 'text-[#8FB5DC]'
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    <div className="flex items-center justify-center h-5">
                      {isFull ? (
                        <div className="relative flex items-center justify-center">
                          <BlueHeartIcon className="w-4 h-4 sm:w-5 sm:h-5" variant="filled" />
                          <SilverSparkleIcon className="w-2.5 h-2.5 absolute -top-1 -right-1.5" />
                        </div>
                      ) : isPartial ? (
                        <BlueHeartIcon className="w-4 h-4 sm:w-5 sm:h-5" variant="soft" />
                      ) : (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            cell.inCurrentMonth ? 'bg-[#DCEBFA]' : 'bg-transparent'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-5 mt-5 pt-4 border-t border-[#DCEBFA] text-xs text-[#637F9D]">
              <span className="inline-flex items-center gap-1.5">
                <BlueHeartIcon className="w-3.5 h-3.5" variant="filled" />
                <span>All rituals kept</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BlueHeartIcon className="w-3.5 h-3.5" variant="soft" />
                <span>Partial progress</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#BBD5F0]" />
                <span>Unchecked</span>
              </span>
            </div>
          </div>
        </section>

        {/* Selected Date Diary Page */}
        <aside
          aria-label="Selected day details"
          className="lg:col-span-5 bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-6 shadow-stationery space-y-5"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#DCEBFA]">
            <div>
              <p className="text-xs font-medium text-[#637F9D]">Diary Entry</p>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#405C78] mt-0.5">
                {formatLongDate(selectedDateKey)}
              </h2>
            </div>
            <SatinBowIllustration className="w-7 h-5 shrink-0 mt-1" tone="powder" />
          </div>

          {activeHabits.length === 0 ? (
            <p className="text-sm text-[#637F9D]">
              Add a ritual from the Today or Rituals tab to track it on your calendar.
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeHabits.map((habit) => {
                const done = selectedCompletedSet.has(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabit(habit.id, selectedDateKey)}
                    className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer min-h-[52px] ${
                      done
                        ? 'bg-[#DCEBFA]/70 border-[#8FB5DC]'
                        : 'bg-white/80 border-[#DCEBFA] hover:border-[#BBD5F0]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#F8F7F2] border border-[#BBD5F0] flex items-center justify-center shrink-0">
                        <HabitMotifIcon icon={habit.icon} className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-sm font-medium truncate ${
                          done ? 'text-[#405C78] line-through decoration-[#8FB5DC]' : 'text-[#2F465E]'
                        }`}
                      >
                        {habit.title}
                      </span>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-[#405C78] border-[#405C78] text-[#F8F7F2]'
                          : 'bg-[#F8F7F2] border-[#8FB5DC]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-2 space-y-2">
            <label
              htmlFor="calendar-day-note"
              className="block text-xs font-semibold text-[#405C78]"
            >
              Day Reflection
            </label>
            <textarea
              id="calendar-day-note"
              rows={2}
              maxLength={300}
              value={dayNoteDraft}
              onChange={(e) => setDayNoteDraft(e.target.value)}
              onBlur={() => {
                if (dayNoteDraft.trim() !== (selectedLog?.note || '').trim()) {
                  onSaveDailyNote(selectedDateKey, dayNoteDraft.trim());
                }
              }}
              placeholder="Write a brief memory for this date..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#DCEBFA]/25 border border-[#DCEBFA] text-[#2F465E] placeholder:text-[#8FB5DC] font-handwritten-accent text-base focus:outline-none focus:border-[#8FB5DC] resize-none"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

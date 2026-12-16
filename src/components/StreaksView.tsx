import React, { useMemo, useState } from 'react';
import { DailyLog, Habit } from '../types/rituals';
import { getTodayKey } from '../utils/dates';
import {
  calculateHabitStreakSummary,
  calculateLongestOverallStreak,
  calculateOverallStreak,
  getMilestones,
} from '../utils/streaks';
import {
  BlueFlameIcon,
  BlueHeartIcon,
  HabitMotifIcon,
  PearlDivider,
  SatinBowIllustration,
  SilverSparkleIcon,
} from './CoquetteMotifs';

interface StreaksViewProps {
  habits: Habit[];
  logsByDate: Record<string, DailyLog>;
}

export function StreaksView({ habits, logsByDate }: StreaksViewProps) {
  const [emblemFailed, setEmblemFailed] = useState(false);
  const todayKey = getTodayKey();

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const activeIdSet = useMemo(
    () => new Set(activeHabits.map((h) => h.id)),
    [activeHabits]
  );

  const currentOverallStreak = useMemo(
    () => calculateOverallStreak(logsByDate, activeIdSet, todayKey),
    [logsByDate, activeIdSet, todayKey]
  );

  const longestOverallStreak = useMemo(
    () => calculateLongestOverallStreak(logsByDate, activeIdSet),
    [logsByDate, activeIdSet]
  );

  const totalCheckIns = useMemo(() => {
    return Object.values(logsByDate).reduce((sum, log) => {
      return sum + log.completedHabitIds.filter((id) => activeIdSet.has(id)).length;
    }, 0);
  }, [logsByDate, activeIdSet]);

  const milestones = useMemo(
    () => getMilestones(longestOverallStreak, currentOverallStreak),
    [longestOverallStreak, currentOverallStreak]
  );

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-8">
      {/* Streak Hero Summary */}
      <section className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl shadow-stationery overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <BlueFlameIcon className="w-7 h-7" lit={currentOverallStreak > 0} />
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#405C78]">
                  Ritual Streaks & Ribbons
                </h1>
              </div>
              <p className="font-handwritten-accent text-lg text-[#637F9D] mt-1">
                Quiet devotion, collected one blue flame at a time ♡
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#DCEBFA]/55 border border-[#BBD5F0] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[#637F9D]">
                    Current Streak
                  </span>
                  <BlueFlameIcon className="w-5 h-5" lit={currentOverallStreak > 0} />
                </div>
                <p className="font-serif-editorial text-4xl font-bold text-[#405C78] tabular-nums">
                  {currentOverallStreak}
                  <span className="text-base font-normal text-[#637F9D] ml-1.5">
                    {currentOverallStreak === 1 ? 'day' : 'days'}
                  </span>
                </p>
              </div>

              <div className="bg-[#DCEBFA]/35 border border-[#BBD5F0] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[#637F9D]">
                    Longest Streak
                  </span>
                  <SatinBowIllustration className="w-6 h-4" tone="dusty" />
                </div>
                <p className="font-serif-editorial text-4xl font-bold text-[#405C78] tabular-nums">
                  {longestOverallStreak}
                  <span className="text-base font-normal text-[#637F9D] ml-1.5">
                    {longestOverallStreak === 1 ? 'day' : 'days'}
                  </span>
                </p>
              </div>

              <div className="bg-[#DCEBFA]/35 border border-[#BBD5F0] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[#637F9D]">
                    Total Kept
                  </span>
                  <SilverSparkleIcon className="w-5 h-5" />
                </div>
                <p className="font-serif-editorial text-4xl font-bold text-[#405C78] tabular-nums">
                  {totalCheckIns}
                  <span className="text-base font-normal text-[#637F9D] ml-1.5">
                    rituals
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[200px] lg:min-h-full bg-[#F8F7F2] border-t lg:border-t-0 lg:border-l border-[#DCEBFA] flex items-center justify-center p-4">
            {!emblemFailed ? (
              <img
                src="/src/assets/images/blue_cloud_ribbon_emblem_1797441134216.jpg"
                alt="Watercolor powder blue ribbon bow with pearls, clouds, and silver sparkles"
                referrerPolicy="no-referrer"
                onError={() => setEmblemFailed(true)}
                className="w-full h-full max-h-[260px] object-contain rounded-2xl"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[#DCEBFA]/30 rounded-2xl p-6">
                <SatinBowIllustration className="w-20 h-14" tone="baby" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Milestone Celebrations with Ribbons & Sparkles */}
      <section aria-labelledby="milestones-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SatinBowIllustration className="w-7 h-5" tone="baby" />
            <h2
              id="milestones-heading"
              className="font-serif-editorial text-2xl font-semibold text-[#405C78]"
            >
              Ribbon Milestones
            </h2>
          </div>
          <span className="text-xs font-medium text-[#637F9D] tabular-nums">
            {unlockedCount} of {milestones.length} ribbons earned
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestones.map((m) => (
            <div
              key={m.days}
              className={`rounded-2xl border p-5 transition-all ${
                m.unlocked
                  ? 'bg-[#DCEBFA]/65 border-[#8FB5DC] shadow-xs'
                  : 'bg-[#F8F7F2] border-[#DCEBFA]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <SatinBowIllustration
                  className="w-9 h-6"
                  tone={m.unlocked ? 'dusty' : 'powder'}
                />
                {m.unlocked ? (
                  <SilverSparkleIcon className="w-4 h-4" />
                ) : (
                  <span className="text-xs text-[#8FB5DC] tabular-nums font-medium">
                    {m.progress}%
                  </span>
                )}
              </div>

              <h3 className="font-serif-editorial text-lg font-semibold text-[#405C78]">
                {m.title}
              </h3>
              <p className="text-xs text-[#637F9D] mt-0.5">
                {m.subtitle} · <span className="tabular-nums">{m.days} days</span>
              </p>

              <div className="mt-4 h-1.5 w-full rounded-full bg-[#F8F7F2] border border-[#DCEBFA] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    m.unlocked ? 'bg-[#405C78]' : 'bg-[#BBD5F0]'
                  }`}
                  style={{ width: `${m.unlocked ? 100 : m.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <PearlDivider />

      {/* Individual Ritual Streak-Count Cards */}
      <section aria-labelledby="per-ritual-streaks-heading" className="space-y-4">
        <div className="flex items-center gap-3">
          <BlueFlameIcon className="w-6 h-6" lit />
          <h2
            id="per-ritual-streaks-heading"
            className="font-serif-editorial text-2xl font-semibold text-[#405C78]"
          >
            Streak Cards by Ritual
          </h2>
        </div>

        {activeHabits.length === 0 ? (
          <div className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-8 text-center">
            <p className="text-sm text-[#637F9D]">
              Create a ritual to begin tracking individual flame streaks.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeHabits.map((habit) => {
              const summary = calculateHabitStreakSummary(
                habit.id,
                logsByDate,
                todayKey
              );
              const weeklyMet = summary.weeklyCompletions >= habit.targetDaysPerWeek;

              return (
                <div
                  key={habit.id}
                  className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-2xl p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-[#DCEBFA]/70 border border-[#BBD5F0] flex items-center justify-center shrink-0">
                        <HabitMotifIcon icon={habit.icon} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-serif-editorial text-xl font-semibold text-[#405C78] truncate">
                          {habit.title}
                        </h3>
                        <p className="text-xs text-[#637F9D]">
                          {habit.category} · {habit.timeOfDay}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 bg-[#DCEBFA]/60 border border-[#BBD5F0] rounded-xl px-3 py-1.5 shrink-0">
                      <BlueFlameIcon
                        className="w-4 h-4"
                        lit={summary.currentStreak > 0}
                      />
                      <span className="font-serif-editorial text-lg font-bold text-[#405C78] tabular-nums">
                        {summary.currentStreak}d
                      </span>
                    </div>
                  </div>

                  {/* 7-day mini heart trail */}
                  <div className="flex items-center justify-between gap-2 bg-[#DCEBFA]/30 border border-[#DCEBFA] rounded-xl px-3.5 py-2.5">
                    <span className="text-xs font-medium text-[#637F9D]">
                      Last 7 days
                    </span>
                    <div className="flex items-center gap-2">
                      {summary.last7Days.map((d) => (
                        <span
                          key={d.dateKey}
                          title={d.dateKey}
                          className="flex items-center justify-center"
                        >
                          <BlueHeartIcon
                            className="w-4 h-4"
                            variant={d.completed ? 'filled' : 'outline'}
                          />
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Unboxed bottom stats */}
                  <div className="flex items-center justify-between text-xs text-[#637F9D] pt-1">
                    <span className="tabular-nums">
                      Weekly goal:{' '}
                      <strong className="text-[#405C78] font-semibold">
                        {summary.weeklyCompletions}/{habit.targetDaysPerWeek}
                      </strong>
                      {weeklyMet ? ' ♡' : ''}
                    </span>
                    <span className="tabular-nums">
                      Best: <strong className="text-[#405C78]">{summary.bestStreak}d</strong> · Total:{' '}
                      <strong className="text-[#405C78]">{summary.totalCompletions}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

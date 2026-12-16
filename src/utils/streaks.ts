import { DailyLog, Habit, HabitStreakSummary, Milestone } from '../types/rituals';
import { addDays, getTodayKey } from './dates';

export const MILESTONE_DEFINITIONS: { days: number; title: string; subtitle: string }[] = [
  { days: 3, title: 'First Satin Bow', subtitle: '3-day gentle rhythm' },
  { days: 7, title: 'Powder Blue Ribbon', subtitle: 'One serene week' },
  { days: 14, title: 'Freshwater Pearl', subtitle: 'Two weeks of grace' },
  { days: 21, title: 'Morning Dewdrop', subtitle: '21-day ritual bloom' },
  { days: 30, title: 'Midnight Glass Slipper', subtitle: 'A full month of care' },
  { days: 60, title: 'Sapphire Keepsake', subtitle: '60 days of devotion' },
  { days: 100, title: 'Heirloom Diary', subtitle: '100-day timeless streak' },
];

export function createStarterHabits(ownerId: string): Habit[] {
  return [
    {
      id: 'ritual_morning_water',
      ownerId,
      title: 'Warm Lemon Water by the Window',
      description: 'Begin the morning gently before checking messages',
      category: 'Morning',
      timeOfDay: 'Morning',
      icon: 'tea',
      targetDaysPerWeek: 7,
      archived: false,
      order: 0,
    },
    {
      id: 'ritual_silk_skincare',
      ownerId,
      title: 'Silk Ribbon Skincare Routine',
      description: 'Cleanser, hydrating mist, and SPF with unhurried care',
      category: 'Skincare',
      timeOfDay: 'Morning',
      icon: 'pearl',
      targetDaysPerWeek: 7,
      archived: false,
      order: 1,
    },
    {
      id: 'ritual_gentle_pilates',
      ownerId,
      title: '20-Min Morning Stretch & Posture',
      description: 'Slow mat movement to wake up shoulders and spine',
      category: 'Movement',
      timeOfDay: 'Morning',
      icon: 'bow',
      targetDaysPerWeek: 5,
      archived: false,
      order: 2,
    },
    {
      id: 'ritual_chapter_reading',
      ownerId,
      title: 'Read One Quiet Chapter',
      description: 'Fiction or poetry with a porcelain cup of tea',
      category: 'Study',
      timeOfDay: 'Afternoon',
      icon: 'book',
      targetDaysPerWeek: 6,
      archived: false,
      order: 3,
    },
    {
      id: 'ritual_gratitude_diary',
      ownerId,
      title: 'Three Soft Things Diary Note',
      description: 'Write three small moments worth keeping from today',
      category: 'Mindfulness',
      timeOfDay: 'Evening',
      icon: 'sparkle',
      targetDaysPerWeek: 7,
      archived: false,
      order: 4,
    },
  ];
}

export function createStarterLogs(ownerId: string): Record<string, DailyLog> {
  const today = getTodayKey();
  const d1 = addDays(today, -1);
  const d2 = addDays(today, -2);
  const d3 = addDays(today, -3);
  const d4 = addDays(today, -4);
  const d5 = addDays(today, -5);

  return {
    [d5]: {
      dateKey: d5,
      ownerId,
      completedHabitIds: ['ritual_morning_water', 'ritual_silk_skincare', 'ritual_gratitude_diary'],
      note: 'Quiet blue sky outside the window.',
    },
    [d4]: {
      dateKey: d4,
      ownerId,
      completedHabitIds: [
        'ritual_morning_water',
        'ritual_silk_skincare',
        'ritual_gentle_pilates',
        'ritual_chapter_reading',
        'ritual_gratitude_diary',
      ],
      note: 'Finished every little ritual before dusk.',
    },
    [d3]: {
      dateKey: d3,
      ownerId,
      completedHabitIds: [
        'ritual_morning_water',
        'ritual_silk_skincare',
        'ritual_gentle_pilates',
        'ritual_gratitude_diary',
      ],
      note: 'Chamomile tea and crisp linen sheets.',
    },
    [d2]: {
      dateKey: d2,
      ownerId,
      completedHabitIds: [
        'ritual_morning_water',
        'ritual_silk_skincare',
        'ritual_chapter_reading',
        'ritual_gratitude_diary',
      ],
      note: 'Slow afternoon reading by the balcony.',
    },
    [d1]: {
      dateKey: d1,
      ownerId,
      completedHabitIds: [
        'ritual_morning_water',
        'ritual_silk_skincare',
        'ritual_gentle_pilates',
        'ritual_chapter_reading',
        'ritual_gratitude_diary',
      ],
      note: 'Tied a satin ribbon around my journal.',
    },
    [today]: {
      dateKey: today,
      ownerId,
      completedHabitIds: ['ritual_morning_water', 'ritual_silk_skincare'],
      note: '',
    },
  };
}

export function isDayActive(log: DailyLog | undefined, activeHabitIds: Set<string>): boolean {
  if (!log) return false;
  return log.completedHabitIds.some((id) => activeHabitIds.has(id));
}

export function calculateOverallStreak(
  logsByDate: Record<string, DailyLog>,
  activeHabitIds: Set<string>,
  referenceDateKey: string = getTodayKey()
): number {
  if (activeHabitIds.size === 0) return 0;

  let cursor = referenceDateKey;
  if (!isDayActive(logsByDate[cursor], activeHabitIds)) {
    const yesterday = addDays(referenceDateKey, -1);
    if (!isDayActive(logsByDate[yesterday], activeHabitIds)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (isDayActive(logsByDate[cursor], activeHabitIds)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function calculateLongestOverallStreak(
  logsByDate: Record<string, DailyLog>,
  activeHabitIds: Set<string>
): number {
  if (activeHabitIds.size === 0) return 0;
  const activeDates = Object.values(logsByDate)
    .filter((log) => isDayActive(log, activeHabitIds))
    .map((log) => log.dateKey)
    .sort();

  if (activeDates.length === 0) return 0;

  let best = 1;
  let current = 1;
  for (let i = 1; i < activeDates.length; i++) {
    if (addDays(activeDates[i - 1], 1) === activeDates[i]) {
      current += 1;
      if (current > best) best = current;
    } else if (activeDates[i - 1] !== activeDates[i]) {
      current = 1;
    }
  }
  return best;
}

export function calculateHabitStreakSummary(
  habitId: string,
  logsByDate: Record<string, DailyLog>,
  referenceDateKey: string = getTodayKey()
): HabitStreakSummary {
  const hasOnDate = (dk: string) => Boolean(logsByDate[dk]?.completedHabitIds.includes(habitId));

  // Current streak
  let cursor = referenceDateKey;
  if (!hasOnDate(cursor)) {
    const yesterday = addDays(referenceDateKey, -1);
    cursor = hasOnDate(yesterday) ? yesterday : '';
  }

  let currentStreak = 0;
  if (cursor) {
    for (let i = 0; i < 365; i++) {
      if (hasOnDate(cursor)) {
        currentStreak += 1;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }
  }

  // Best streak & total completions
  const completedDates = Object.values(logsByDate)
    .filter((log) => log.completedHabitIds.includes(habitId))
    .map((log) => log.dateKey)
    .sort();

  let bestStreak = completedDates.length > 0 ? 1 : 0;
  let run = 1;
  for (let i = 1; i < completedDates.length; i++) {
    if (addDays(completedDates[i - 1], 1) === completedDates[i]) {
      run += 1;
      if (run > bestStreak) bestStreak = run;
    } else if (completedDates[i - 1] !== completedDates[i]) {
      run = 1;
    }
  }

  // Last 7 days (oldest -> newest)
  const last7Days: { dateKey: string; completed: boolean }[] = [];
  let weeklyCompletions = 0;
  for (let offset = -6; offset <= 0; offset++) {
    const dk = addDays(referenceDateKey, offset);
    const completed = hasOnDate(dk);
    if (completed) weeklyCompletions += 1;
    last7Days.push({ dateKey: dk, completed });
  }

  return {
    habitId,
    currentStreak,
    bestStreak,
    weeklyCompletions,
    totalCompletions: completedDates.length,
    last7Days,
  };
}

export function getMilestones(longestStreak: number, currentStreak: number): Milestone[] {
  const highestAchieved = Math.max(longestStreak, currentStreak);
  return MILESTONE_DEFINITIONS.map((def) => ({
    ...def,
    unlocked: highestAchieved >= def.days,
    progress: Math.min(100, Math.round((currentStreak / def.days) * 100)),
  }));
}

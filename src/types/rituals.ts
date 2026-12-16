export type HabitCategory =
  | 'Morning'
  | 'Mindfulness'
  | 'Movement'
  | 'Skincare'
  | 'Evening'
  | 'Study';

export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Anytime';

export type HabitIcon =
  | 'bow'
  | 'pearl'
  | 'flower'
  | 'cloud'
  | 'sparkle'
  | 'book'
  | 'tea'
  | 'moon';

export interface Habit {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  icon: HabitIcon;
  targetDaysPerWeek: number;
  archived: boolean;
  order: number;
  createdAtMs?: number;
}

export interface DailyLog {
  dateKey: string;
  ownerId: string;
  completedHabitIds: string[];
  note: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  journalTitle: string;
  dailyNote: string;
}

export interface Milestone {
  days: number;
  title: string;
  subtitle: string;
  unlocked: boolean;
  progress: number;
}

export interface HabitStreakSummary {
  habitId: string;
  currentStreak: number;
  bestStreak: number;
  weeklyCompletions: number;
  totalCompletions: number;
  last7Days: { dateKey: string; completed: boolean }[];
}

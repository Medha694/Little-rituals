export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return toDateKey(date);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function formatLongDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortMonthDay(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export interface WeekStripDay {
  dateKey: string;
  weekdayShort: string;
  dayNumber: number;
  isToday: boolean;
}

export function getWeekStrip(anchorDateKey: string): WeekStripDay[] {
  const todayKey = getTodayKey();
  const days: WeekStripDay[] = [];
  for (let offset = -3; offset <= 3; offset++) {
    const dk = addDays(anchorDateKey, offset);
    const d = parseDateKey(dk);
    days.push({
      dateKey: dk,
      weekdayShort: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      dayNumber: d.getDate(),
      isToday: dk === todayKey,
    });
  }
  return days;
}

export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export function getMonthCalendarCells(year: number, monthIndex: number): CalendarCell[] {
  const todayKey = getTodayKey();
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = new Date(year, monthIndex, -i, 12, 0, 0, 0);
    const dk = toDateKey(d);
    cells.push({
      dateKey: dk,
      dayNumber: d.getDate(),
      inCurrentMonth: false,
      isToday: dk === todayKey,
      isFuture: dk > todayKey,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day, 12, 0, 0, 0);
    const dk = toDateKey(d);
    cells.push({
      dateKey: dk,
      dayNumber: day,
      inCurrentMonth: true,
      isToday: dk === todayKey,
      isFuture: dk > todayKey,
    });
  }

  // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
  const totalNeeded = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalNeeded) {
    const d = new Date(year, monthIndex + 1, nextDay++, 12, 0, 0, 0);
    const dk = toDateKey(d);
    cells.push({
      dateKey: dk,
      dayNumber: d.getDate(),
      inCurrentMonth: false,
      isToday: dk === todayKey,
      isFuture: dk > todayKey,
    });
  }

  return cells;
}

export function getMonthPrefix(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  Cloud,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { Habit } from '../types/rituals';
import {
  CloudSparkleMotif,
  HabitMotifIcon,
  PearlDivider,
  SatinBowIllustration,
} from './CoquetteMotifs';
import { PWAInstallButton } from './PWAInstallButton';

interface ManageRitualsViewProps {
  habits: Habit[];
  journalTitle: string;
  onUpdateJournalTitle: (title: string) => void;
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onToggleArchive: (habit: Habit) => void;
  onMoveHabit: (habitId: string, direction: 'up' | 'down') => void;
  userEmail: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onImportLocalToCloud?: () => void;
  hasLocalToImport?: boolean;
}

export function ManageRitualsView({
  habits,
  journalTitle,
  onUpdateJournalTitle,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
  onToggleArchive,
  onMoveHabit,
  userEmail,
  onSignIn,
  onSignOut,
  onImportLocalToCloud,
  hasLocalToImport,
}: ManageRitualsViewProps) {
  const [titleDraft, setTitleDraft] = useState(journalTitle);
  const [titleSaved, setTitleSaved] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const archivedHabits = useMemo(
    () => habits.filter((h) => h.archived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const handleSaveTitle = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = titleDraft.trim();
    if (!trimmed || trimmed.length > 80) return;
    onUpdateJournalTitle(trimmed);
    setTitleSaved(true);
    window.setTimeout(() => setTitleSaved(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Diary Stationery Settings */}
      <section className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-6 sm:p-8 shadow-stationery">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <SatinBowIllustration className="w-7 h-5" tone="baby" />
              <h1 className="font-serif-editorial text-3xl font-semibold text-[#405C78]">
                Ritual Library & Diary Cover
              </h1>
            </div>
            <p className="font-handwritten-accent text-lg text-[#637F9D]">
              Curate your routines, reorder your morning flow, and keep your stationery personal ♡
            </p>
          </div>

          <CloudSparkleMotif className="w-16 h-10 shrink-0 hidden md:block" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 pt-6 border-t border-[#DCEBFA]">
          {/* Diary Title Form */}
          <form onSubmit={handleSaveTitle} className="space-y-2">
            <label
              htmlFor="diary-title-input"
              className="block text-xs font-semibold text-[#405C78]"
            >
              Diary Title
            </label>
            <div className="flex items-center gap-2">
              <input
                id="diary-title-input"
                type="text"
                maxLength={80}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#BBD5F0] text-sm text-[#2F465E] focus:outline-none focus:border-[#637F9D]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#DCEBFA] text-[#405C78] text-xs font-semibold hover:bg-[#BBD5F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                {titleSaved ? 'Saved ♡' : 'Save Title'}
              </button>
            </div>
          </form>

          {/* Cloud Sync Card */}
          <div className="bg-[#DCEBFA]/45 border border-[#BBD5F0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#405C78]">
                <Cloud className="w-4 h-4 shrink-0" />
                <span>{userEmail ? 'Cloud Diary Synced' : 'Local Browser Diary'}</span>
              </div>
              <p className="text-xs text-[#637F9D] truncate">
                {userEmail
                  ? `Signed in as ${userEmail}`
                  : 'Sign in with Google to save your rituals across devices.'}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <PWAInstallButton variant="card" />
              {userEmail ? (
                <>
                  {hasLocalToImport && onImportLocalToCloud && (
                    <button
                      type="button"
                      onClick={onImportLocalToCloud}
                      className="px-3 py-2 rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] cursor-pointer whitespace-nowrap"
                    >
                      Import Local
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="px-3.5 py-2 rounded-xl bg-[#F8F7F2] border border-[#BBD5F0] text-[#405C78] text-xs font-medium hover:bg-white cursor-pointer whitespace-nowrap"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="px-4 py-2 rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] cursor-pointer whitespace-nowrap"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Active Rituals Management List */}
      <section aria-labelledby="active-rituals-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SatinBowIllustration className="w-7 h-5" tone="dusty" />
            <h2
              id="active-rituals-heading"
              className="font-serif-editorial text-2xl font-semibold text-[#405C78]"
            >
              Active Rituals ({activeHabits.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onAddHabit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Ritual</span>
          </button>
        </div>

        {activeHabits.length === 0 ? (
          <div className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-8 text-center">
            <p className="text-sm text-[#637F9D]">
              No active rituals yet. Click &ldquo;Add Ritual&rdquo; to begin.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeHabits.map((habit, index) => {
              const isConfirming = confirmDeleteId === habit.id;
              return (
                <div
                  key={habit.id}
                  className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-[#DCEBFA]/70 border border-[#BBD5F0] flex items-center justify-center shrink-0">
                      <HabitMotifIcon icon={habit.icon} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif-editorial text-xl font-semibold text-[#405C78] truncate">
                        {habit.title}
                      </h3>
                      <p className="text-xs text-[#637F9D] truncate">
                        {habit.timeOfDay} · {habit.category} · {habit.targetDaysPerWeek}d/week
                        {habit.description ? ` · ${habit.description}` : ''}
                      </p>
                    </div>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <span className="text-xs text-[#405C78]">Remove permanently?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteHabit(habit.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3 py-1.5 rounded-xl text-xs text-[#637F9D] hover:text-[#2F465E] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMoveHabit(habit.id, 'up')}
                        aria-label={`Move ${habit.title} up`}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === activeHabits.length - 1}
                        onClick={() => onMoveHabit(habit.id, 'down')}
                        aria-label={`Move ${habit.title} down`}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/60 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditHabit(habit)}
                        aria-label={`Edit ${habit.title}`}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/60 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleArchive(habit)}
                        aria-label={`Archive ${habit.title}`}
                        title="Archive ritual"
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/60 cursor-pointer"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(habit.id)}
                        aria-label={`Delete ${habit.title}`}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/60 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Archived Rituals */}
      {archivedHabits.length > 0 && (
        <>
          <PearlDivider />
          <section aria-labelledby="archived-rituals-heading" className="space-y-4">
            <h2
              id="archived-rituals-heading"
              className="font-serif-editorial text-xl font-semibold text-[#637F9D]"
            >
              Archived Rituals ({archivedHabits.length})
            </h2>
            <div className="space-y-2.5">
              {archivedHabits.map((habit) => (
                <div
                  key={habit.id}
                  className="bg-[#F8F7F2]/75 border border-[#DCEBFA] rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HabitMotifIcon icon={habit.icon} className="w-5 h-5 opacity-60 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-serif-editorial text-lg font-medium text-[#637F9D] truncate">
                        {habit.title}
                      </p>
                      <p className="text-xs text-[#8FB5DC]">
                        {habit.timeOfDay} · {habit.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleArchive(habit)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DCEBFA]/70 text-[#405C78] text-xs font-medium hover:bg-[#DCEBFA] cursor-pointer"
                    >
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHabit(habit.id)}
                      aria-label={`Delete ${habit.title}`}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl text-[#8FB5DC] hover:text-[#405C78] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  Habit,
  HabitCategory,
  HabitIcon,
  TimeOfDay,
} from '../types/rituals';
import { HabitMotifIcon, SatinBowIllustration } from './CoquetteMotifs';

export interface HabitFormValues {
  title: string;
  description: string;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  icon: HabitIcon;
  targetDaysPerWeek: number;
}

interface HabitModalProps {
  isOpen: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSave: (values: HabitFormValues) => Promise<void> | void;
}

const CATEGORIES: HabitCategory[] = [
  'Morning',
  'Mindfulness',
  'Movement',
  'Skincare',
  'Evening',
  'Study',
];

const TIMES_OF_DAY: TimeOfDay[] = ['Morning', 'Afternoon', 'Evening', 'Anytime'];

const ICONS: { id: HabitIcon; label: string }[] = [
  { id: 'bow', label: 'Bow' },
  { id: 'pearl', label: 'Pearls' },
  { id: 'flower', label: 'Blossom' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'book', label: 'Journal' },
  { id: 'tea', label: 'Tea' },
  { id: 'moon', label: 'Moon' },
];

export function HabitModal({
  isOpen,
  editingHabit,
  onClose,
  onSave,
}: HabitModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Morning');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('Morning');
  const [icon, setIcon] = useState<HabitIcon>('bow');
  const [targetDaysPerWeek, setTargetDaysPerWeek] = useState<number>(7);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingHabit) {
      setTitle(editingHabit.title);
      setDescription(editingHabit.description);
      setCategory(editingHabit.category);
      setTimeOfDay(editingHabit.timeOfDay);
      setIcon(editingHabit.icon);
      setTargetDaysPerWeek(editingHabit.targetDaysPerWeek);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Morning');
      setTimeOfDay('Morning');
      setIcon('bow');
      setTargetDaysPerWeek(7);
    }
    setError('');
  }, [isOpen, editingHabit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a name for this ritual.');
      return;
    }
    if (trimmedTitle.length > 80) {
      setError('Ritual name must be 80 characters or fewer.');
      return;
    }
    const trimmedDesc = description.trim();
    if (trimmedDesc.length > 160) {
      setError('Description must be 160 characters or fewer.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: trimmedDesc,
        category,
        timeOfDay,
        icon,
        targetDaysPerWeek,
      });
      onClose();
    } catch {
      setError('Could not save this ritual. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F465E]/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      <div className="w-full max-w-lg bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl shadow-stationery overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-[#DCEBFA]/45 border-b border-[#DCEBFA] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SatinBowIllustration className="w-7 h-5" tone="baby" />
            <h2
              id="habit-modal-title"
              className="font-serif-editorial text-2xl font-semibold text-[#405C78]"
            >
              {editingHabit ? 'Edit Little Ritual' : 'Create Little Ritual'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div>
            <label
              htmlFor="ritual-title"
              className="block text-xs font-semibold text-[#405C78] mb-1.5"
            >
              Ritual Name
            </label>
            <input
              id="ritual-title"
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Rosewater mist & morning sunlight"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#BBD5F0] text-[#2F465E] placeholder:text-[#8FB5DC] text-sm focus:outline-none focus:border-[#637F9D] focus:ring-2 focus:ring-[#BBD5F0]/50"
            />
          </div>

          <div>
            <label
              htmlFor="ritual-description"
              className="block text-xs font-semibold text-[#405C78] mb-1.5"
            >
              Gentle Note (Optional)
            </label>
            <input
              id="ritual-description"
              type="text"
              maxLength={160}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A quiet cue to make it feel effortless"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#BBD5F0] text-[#2F465E] placeholder:text-[#8FB5DC] text-sm focus:outline-none focus:border-[#637F9D] focus:ring-2 focus:ring-[#BBD5F0]/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ritual-category"
                className="block text-xs font-semibold text-[#405C78] mb-1.5"
              >
                Chapter
              </label>
              <select
                id="ritual-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BBD5F0] text-[#2F465E] text-sm focus:outline-none focus:border-[#637F9D]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ritual-time"
                className="block text-xs font-semibold text-[#405C78] mb-1.5"
              >
                Time of Day
              </label>
              <select
                id="ritual-time"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#BBD5F0] text-[#2F465E] text-sm focus:outline-none focus:border-[#637F9D]"
              >
                {TIMES_OF_DAY.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#405C78] mb-2">
              Stationery Motif
            </span>
            <div className="grid grid-cols-4 gap-2">
              {ICONS.map((item) => {
                const selected = icon === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIcon(item.id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-xs transition-all cursor-pointer min-h-[58px] ${
                      selected
                        ? 'bg-[#DCEBFA] border-[#637F9D] text-[#2F465E] font-semibold shadow-xs'
                        : 'bg-white border-[#DCEBFA] text-[#637F9D] hover:border-[#BBD5F0]'
                    }`}
                  >
                    <HabitMotifIcon icon={item.id} className="w-5 h-5" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="ritual-target"
                className="text-xs font-semibold text-[#405C78]"
              >
                Weekly Goal
              </label>
              <span className="text-xs text-[#637F9D] tabular-nums font-medium">
                {targetDaysPerWeek} {targetDaysPerWeek === 1 ? 'day' : 'days'} / week
              </span>
            </div>
            <input
              id="ritual-target"
              type="range"
              min={1}
              max={7}
              value={targetDaysPerWeek}
              onChange={(e) => setTargetDaysPerWeek(Number(e.target.value))}
              className="w-full accent-[#637F9D] cursor-pointer"
            />
          </div>

          {error && (
            <p className="text-xs text-[#405C78] bg-[#DCEBFA] border border-[#8FB5DC] rounded-xl px-3.5 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#DCEBFA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-medium text-[#637F9D] hover:text-[#2F465E] hover:bg-[#DCEBFA]/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 min-h-[42px] rounded-xl bg-[#405C78] text-[#F8F7F2] text-sm font-medium hover:bg-[#2F465E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {saving ? 'Saving...' : editingHabit ? 'Save Changes' : 'Add to Diary'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

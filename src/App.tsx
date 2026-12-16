import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CalendarView } from './components/CalendarView';
import { PearlDivider, SatinBowIllustration } from './components/CoquetteMotifs';
import { HabitFormValues, HabitModal } from './components/HabitModal';
import { HomeView } from './components/HomeView';
import { ManageRitualsView } from './components/ManageRitualsView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { StreaksView } from './components/StreaksView';
import { NavTab, TopBar } from './components/TopBar';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import { DailyLog, Habit } from './types/rituals';
import { getTodayKey } from './utils/dates';
import {
  calculateOverallStreak,
  createStarterHabits,
  createStarterLogs,
} from './utils/streaks';

const LS_HABITS_KEY = 'little_rituals_blue_habits_v1';
const LS_LOGS_KEY = 'little_rituals_blue_logs_v1';
const LS_TITLE_KEY = 'little_rituals_blue_title_v1';
const DEFAULT_JOURNAL_TITLE = 'My Blue Ribbon Diary';

function loadLocalHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(LS_HABITS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Habit[];
    }
  } catch {
    // Fallback to starters
  }
  const starters = createStarterHabits('local');
  localStorage.setItem(LS_HABITS_KEY, JSON.stringify(starters));
  return starters;
}

function loadLocalLogs(): Record<string, DailyLog> {
  try {
    const raw = localStorage.getItem(LS_LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, DailyLog>;
      }
    }
  } catch {
    // Fallback to starters
  }
  const starters = createStarterLogs('local');
  localStorage.setItem(LS_LOGS_KEY, JSON.stringify(starters));
  return starters;
}

function loadLocalTitle(): string {
  try {
    return localStorage.getItem(LS_TITLE_KEY) || DEFAULT_JOURNAL_TITLE;
  } catch {
    return DEFAULT_JOURNAL_TITLE;
  }
}

function generateValidId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(getTodayKey);

  // Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Local state (used when signed out, and retained as import candidate)
  const [localHabits, setLocalHabits] = useState<Habit[]>(loadLocalHabits);
  const [localLogs, setLocalLogs] = useState<Record<string, DailyLog>>(loadLocalLogs);
  const [localTitle, setLocalTitle] = useState<string>(loadLocalTitle);

  // Cloud state (used when signed in)
  const [cloudHabits, setCloudHabits] = useState<Habit[]>([]);
  const [cloudLogs, setCloudLogs] = useState<Record<string, DailyLog>>({});
  const [cloudTitle, setCloudTitle] = useState<string>(DEFAULT_JOURNAL_TITLE);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [profileReady, setProfileReady] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(LS_HABITS_KEY, JSON.stringify(localHabits));
    } catch {
      // Ignore storage quota errors
    }
  }, [localHabits]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOGS_KEY, JSON.stringify(localLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [localLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_TITLE_KEY, localTitle);
    } catch {
      // Ignore storage quota errors
    }
  }, [localTitle]);

  // Listen to Firebase Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCloudHabits([]);
        setCloudLogs({});
        setCloudTitle(DEFAULT_JOURNAL_TITLE);
        setProfileReady(false);
        setCloudLoading(false);
      }
    });
    return unsub;
  }, []);

  // Ensure /users/{uid} profile doc exists when signed in
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    setCloudLoading(true);
    const uid = user.uid;
    const profilePath = `users/${uid}`;

    async function ensureProfile() {
      try {
        const ref = doc(db, 'users', uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          const displayName = (user?.displayName || 'Diary Keeper').slice(0, 80);
          await setDoc(ref, {
            uid,
            displayName: displayName || 'Diary Keeper',
            journalTitle: DEFAULT_JOURNAL_TITLE,
            dailyNote: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!cancelled) setCloudTitle(DEFAULT_JOURNAL_TITLE);
        } else {
          const data = snap.data();
          if (!cancelled && typeof data.journalTitle === 'string') {
            setCloudTitle(data.journalTitle);
          }
        }
        if (!cancelled) setProfileReady(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, profilePath);
      } finally {
        if (!cancelled) setCloudLoading(false);
      }
    }

    void ensureProfile();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Subscribe to cloud habits & dailyLogs once profile is ready
  useEffect(() => {
    if (!authReady || !user || !profileReady) return;
    const uid = user.uid;

    const habitsPath = `users/${uid}/habits`;
    const habitsQuery = query(
      collection(db, 'users', uid, 'habits'),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubHabits = onSnapshot(
      habitsQuery,
      (snapshot) => {
        const items: Habit[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id || d.id),
            ownerId: String(data.ownerId || uid),
            title: String(data.title || ''),
            description: String(data.description || ''),
            category: data.category,
            timeOfDay: data.timeOfDay,
            icon: data.icon,
            targetDaysPerWeek: Number(data.targetDaysPerWeek || 7),
            archived: Boolean(data.archived),
            order: Number(data.order || 0),
          };
        });
        items.sort((a, b) => a.order - b.order);
        setCloudHabits(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, habitsPath);
      }
    );

    const logsPath = `users/${uid}/dailyLogs`;
    const logsQuery = query(
      collection(db, 'users', uid, 'dailyLogs'),
      where('ownerId', '==', uid),
      limit(180)
    );

    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        const nextMap: Record<string, DailyLog> = {};
        snapshot.docs.forEach((d) => {
          const data = d.data();
          const dateKey = String(data.dateKey || d.id);
          nextMap[dateKey] = {
            dateKey,
            ownerId: String(data.ownerId || uid),
            completedHabitIds: Array.isArray(data.completedHabitIds)
              ? data.completedHabitIds.map(String)
              : [],
            note: String(data.note || ''),
          };
        });
        setCloudLogs(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, logsPath);
      }
    );

    return () => {
      unsubHabits();
      unsubLogs();
    };
  }, [authReady, user, profileReady]);

  const isCloudMode = Boolean(user);
  const habits = isCloudMode ? cloudHabits : localHabits;
  const logsByDate = isCloudMode ? cloudLogs : localLogs;
  const journalTitle = isCloudMode ? cloudTitle : localTitle;

  const activeIdSet = useMemo(
    () => new Set(habits.filter((h) => !h.archived).map((h) => h.id)),
    [habits]
  );

  const overallStreak = useMemo(
    () => calculateOverallStreak(logsByDate, activeIdSet, getTodayKey()),
    [logsByDate, activeIdSet]
  );

  const handleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Could not complete Google sign-in right now. Your local diary remains saved.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthNotice(null);
    await signOut(auth);
  }, []);

  const handleImportLocalToCloud = useCallback(async () => {
    if (!user || !profileReady) return;
    const uid = user.uid;
    try {
      const batch = writeBatch(db);
      const idMap = new Map<string, string>();

      localHabits.slice(0, 30).forEach((h, idx) => {
        const cleanId = h.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100) || generateValidId('ritual');
        idMap.set(h.id, cleanId);
        const ref = doc(db, 'users', uid, 'habits', cleanId);
        batch.set(ref, {
          id: cleanId,
          ownerId: uid,
          title: h.title.slice(0, 80),
          description: h.description.slice(0, 160),
          category: h.category,
          timeOfDay: h.timeOfDay,
          icon: h.icon,
          targetDaysPerWeek: Math.min(7, Math.max(1, h.targetDaysPerWeek)),
          archived: Boolean(h.archived),
          order: idx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      Object.values(localLogs)
        .filter((l) => /^\d{4}-\d{2}-\d{2}$/.test(l.dateKey))
        .slice(0, 30)
        .forEach((log) => {
          const mappedIds = log.completedHabitIds
            .map((id) => idMap.get(id) || id)
            .slice(0, 50);
          const ref = doc(db, 'users', uid, 'dailyLogs', log.dateKey);
          batch.set(ref, {
            dateKey: log.dateKey,
            ownerId: uid,
            completedHabitIds: mappedIds,
            note: (log.note || '').slice(0, 300),
            updatedAt: serverTimestamp(),
          });
        });

      await batch.commit();
      setAuthNotice('Imported your local rituals into your cloud diary ♡');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/habits`);
    }
  }, [user, profileReady, localHabits, localLogs]);

  const handleSaveHabit = useCallback(
    async (values: HabitFormValues) => {
      if (!isCloudMode || !user) {
        if (editingHabit) {
          setLocalHabits((prev) =>
            prev.map((h) => (h.id === editingHabit.id ? { ...h, ...values } : h))
          );
        } else {
          const newHabit: Habit = {
            id: generateValidId('ritual'),
            ownerId: 'local',
            ...values,
            archived: false,
            order: localHabits.length,
          };
          setLocalHabits((prev) => [...prev, newHabit]);
        }
        return;
      }

      const uid = user.uid;
      if (editingHabit) {
        const path = `users/${uid}/habits/${editingHabit.id}`;
        try {
          await updateDoc(doc(db, 'users', uid, 'habits', editingHabit.id), {
            title: values.title.slice(0, 80),
            description: values.description.slice(0, 160),
            category: values.category,
            timeOfDay: values.timeOfDay,
            icon: values.icon,
            targetDaysPerWeek: Math.min(7, Math.max(1, values.targetDaysPerWeek)),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      } else {
        const newId = generateValidId('ritual');
        const path = `users/${uid}/habits/${newId}`;
        try {
          await setDoc(doc(db, 'users', uid, 'habits', newId), {
            id: newId,
            ownerId: uid,
            title: values.title.slice(0, 80),
            description: values.description.slice(0, 160),
            category: values.category,
            timeOfDay: values.timeOfDay,
            icon: values.icon,
            targetDaysPerWeek: Math.min(7, Math.max(1, values.targetDaysPerWeek)),
            archived: false,
            order: Math.min(500, cloudHabits.length),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [isCloudMode, user, editingHabit, localHabits.length, cloudHabits.length]
  );

  const handleDeleteHabit = useCallback(
    async (habitId: string) => {
      if (!isCloudMode || !user) {
        setLocalHabits((prev) => prev.filter((h) => h.id !== habitId));
        return;
      }
      const uid = user.uid;
      const path = `users/${uid}/habits/${habitId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'habits', habitId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [isCloudMode, user]
  );

  const handleToggleArchive = useCallback(
    async (habit: Habit) => {
      if (!isCloudMode || !user) {
        setLocalHabits((prev) =>
          prev.map((h) => (h.id === habit.id ? { ...h, archived: !h.archived } : h))
        );
        return;
      }
      const uid = user.uid;
      const path = `users/${uid}/habits/${habit.id}`;
      try {
        await updateDoc(doc(db, 'users', uid, 'habits', habit.id), {
          archived: !habit.archived,
          order: habit.order,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [isCloudMode, user]
  );

  const handleMoveHabit = useCallback(
    async (habitId: string, direction: 'up' | 'down') => {
      const active = habits
        .filter((h) => !h.archived)
        .sort((a, b) => a.order - b.order);
      const idx = active.findIndex((h) => h.id === habitId);
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx < 0 || targetIdx < 0 || targetIdx >= active.length) return;

      const current = active[idx];
      const swapWith = active[targetIdx];

      if (!isCloudMode || !user) {
        setLocalHabits((prev) =>
          prev.map((h) => {
            if (h.id === current.id) return { ...h, order: targetIdx };
            if (h.id === swapWith.id) return { ...h, order: idx };
            return h;
          })
        );
        return;
      }

      const uid = user.uid;
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'users', uid, 'habits', current.id), {
          archived: current.archived,
          order: targetIdx,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'users', uid, 'habits', swapWith.id), {
          archived: swapWith.archived,
          order: idx,
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/habits`);
      }
    },
    [habits, isCloudMode, user]
  );

  const handleToggleHabit = useCallback(
    async (habitId: string, dateKey: string) => {
      const existing = logsByDate[dateKey];
      const currentIds = existing?.completedHabitIds || [];
      const hasIt = currentIds.includes(habitId);
      const nextIds = (
        hasIt ? currentIds.filter((id) => id !== habitId) : [...currentIds, habitId]
      ).slice(0, 50);

      if (!isCloudMode || !user) {
        setLocalLogs((prev) => ({
          ...prev,
          [dateKey]: {
            dateKey,
            ownerId: 'local',
            completedHabitIds: nextIds,
            note: prev[dateKey]?.note || '',
          },
        }));
        return;
      }

      const uid = user.uid;
      const path = `users/${uid}/dailyLogs/${dateKey}`;
      try {
        if (existing) {
          await updateDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), {
            completedHabitIds: nextIds,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), {
            dateKey,
            ownerId: uid,
            completedHabitIds: nextIds,
            note: '',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [logsByDate, isCloudMode, user]
  );

  const handleSaveDailyNote = useCallback(
    async (dateKey: string, note: string) => {
      const trimmedNote = note.slice(0, 300);
      const existing = logsByDate[dateKey];

      if (!isCloudMode || !user) {
        setLocalLogs((prev) => ({
          ...prev,
          [dateKey]: {
            dateKey,
            ownerId: 'local',
            completedHabitIds: prev[dateKey]?.completedHabitIds || [],
            note: trimmedNote,
          },
        }));
        return;
      }

      const uid = user.uid;
      const path = `users/${uid}/dailyLogs/${dateKey}`;
      try {
        if (existing) {
          await updateDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), {
            note: trimmedNote,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'users', uid, 'dailyLogs', dateKey), {
            dateKey,
            ownerId: uid,
            completedHabitIds: [],
            note: trimmedNote,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [logsByDate, isCloudMode, user]
  );

  const handleUpdateJournalTitle = useCallback(
    async (title: string) => {
      const trimmed = title.slice(0, 80);
      if (!isCloudMode || !user) {
        setLocalTitle(trimmed);
        return;
      }
      const uid = user.uid;
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          journalTitle: trimmed,
          updatedAt: serverTimestamp(),
        });
        setCloudTitle(trimmed);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [isCloudMode, user]
  );

  const openCreateModal = () => {
    setEditingHabit(null);
    setModalOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-stationery-paper text-[#2F465E] flex flex-col pb-20 md:pb-0">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAddHabit={openCreateModal}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        {authNotice && (
          <div className="bg-[#DCEBFA] border border-[#8FB5DC] rounded-2xl px-4 py-3 flex items-center justify-between gap-4 text-xs text-[#2F465E]">
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="font-semibold text-[#405C78] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Signed-in empty cloud prompt to import local rituals */}
        {isCloudMode && !cloudLoading && profileReady && cloudHabits.length === 0 && localHabits.length > 0 && (
          <div className="bg-[#F8F7F2] border border-[#BBD5F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <SatinBowIllustration className="w-8 h-5 shrink-0" tone="baby" />
              <div>
                <p className="font-serif-editorial text-lg font-semibold text-[#405C78]">
                  Welcome to your Cloud Diary
                </p>
                <p className="text-xs text-[#637F9D]">
                  Would you like to bring your {localHabits.length} local rituals and check-ins into your cloud account?
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleImportLocalToCloud}
                className="px-4 py-2 rounded-xl bg-[#405C78] text-[#F8F7F2] text-xs font-medium hover:bg-[#2F465E] cursor-pointer whitespace-nowrap"
              >
                Import Rituals
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-4 py-2 rounded-xl bg-[#DCEBFA] text-[#405C78] text-xs font-medium hover:bg-[#BBD5F0] cursor-pointer whitespace-nowrap"
              >
                Start Fresh
              </button>
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <HomeView
            habits={habits}
            logsByDate={logsByDate}
            selectedDateKey={selectedDateKey}
            onSelectDateKey={setSelectedDateKey}
            onToggleHabit={handleToggleHabit}
            onSaveDailyNote={handleSaveDailyNote}
            onEditHabit={openEditModal}
            onDeleteHabit={handleDeleteHabit}
            onAddHabit={openCreateModal}
            journalTitle={journalTitle}
            userEmail={user?.email || null}
            userName={user?.displayName || null}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            authBusy={authBusy}
            overallStreak={overallStreak}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            habits={habits}
            logsByDate={logsByDate}
            selectedDateKey={selectedDateKey}
            onSelectDateKey={setSelectedDateKey}
            onToggleHabit={handleToggleHabit}
            onSaveDailyNote={handleSaveDailyNote}
          />
        )}

        {activeTab === 'streaks' && (
          <StreaksView habits={habits} logsByDate={logsByDate} />
        )}

        {activeTab === 'manage' && (
          <ManageRitualsView
            habits={habits}
            journalTitle={journalTitle}
            onUpdateJournalTitle={handleUpdateJournalTitle}
            onAddHabit={openCreateModal}
            onEditHabit={openEditModal}
            onDeleteHabit={handleDeleteHabit}
            onToggleArchive={handleToggleArchive}
            onMoveHabit={handleMoveHabit}
            userEmail={user?.email || null}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onImportLocalToCloud={handleImportLocalToCloud}
            hasLocalToImport={localHabits.length > 0 && cloudHabits.length === 0}
          />
        )}
      </main>

      <footer className="hidden md:block max-w-6xl w-full mx-auto px-8 py-8 mt-6">
        <PearlDivider className="mb-5" />
        <div className="flex items-center justify-between text-xs text-[#637F9D]">
          <span className="font-handwritten-accent text-base text-[#405C78]">
            Little Rituals ♡ Soft stationery for unhurried days
          </span>
          <span>
            {isCloudMode ? 'Synced to your private diary' : 'Saved locally in your browser'}
          </span>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <OfflineIndicator />

      <HabitModal
        isOpen={modalOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
      />
    </div>
  );
}

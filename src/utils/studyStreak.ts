export interface StudyStreakRecord {
  currentStreak: number;
  bestStreak: number;
  lastLoginDate: string;
  checkedDates: string[];
  justIncrementedToday: boolean;
}

export interface StreakDaySlot {
  dateKey: string;
  dayLabel: string;
  isToday: boolean;
  completed: boolean;
}

const STORAGE_PREFIX = 'secc_study_streak_v1_';

const BN_SHORT_DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

const INITIAL_PRIOR_STREAKS: Record<string, number> = {
  'SECC-2026-101': 5,
  'SECC-2026-204': 6,
  'SECC-2026-112': 3,
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysToKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

function buildSeededHistory(studentId: string, todayKey: string): {
  currentStreak: number;
  bestStreak: number;
  lastLoginDate: string;
  checkedDates: string[];
} {
  const priorDays = INITIAL_PRIOR_STREAKS[studentId] ?? 2;
  const checkedDates: string[] = [];
  for (let offset = priorDays; offset >= 1; offset -= 1) {
    checkedDates.push(addDaysToKey(todayKey, -offset));
  }
  return {
    currentStreak: priorDays,
    bestStreak: priorDays,
    lastLoginDate: addDaysToKey(todayKey, -1),
    checkedDates,
  };
}

export function recordDailyStudentLogin(studentId: string): StudyStreakRecord {
  const todayKey = getLocalDateKey();
  const yesterdayKey = addDaysToKey(todayKey, -1);
  const storageKey = `${STORAGE_PREFIX}${studentId}`;

  let stored: {
    currentStreak: number;
    bestStreak: number;
    lastLoginDate: string;
    checkedDates: string[];
  } | null = null;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{
        currentStreak: number;
        bestStreak: number;
        lastLoginDate: string;
        checkedDates: string[];
      }>;
      if (
        typeof parsed.currentStreak === 'number' &&
        typeof parsed.bestStreak === 'number' &&
        typeof parsed.lastLoginDate === 'string' &&
        Array.isArray(parsed.checkedDates)
      ) {
        stored = {
          currentStreak: parsed.currentStreak,
          bestStreak: parsed.bestStreak,
          lastLoginDate: parsed.lastLoginDate,
          checkedDates: parsed.checkedDates.filter(
            (d): d is string => typeof d === 'string'
          ),
        };
      }
    }
  } catch {
    stored = null;
  }

  if (!stored) {
    stored = buildSeededHistory(studentId, todayKey);
  }

  // Already checked in today -> preserve state without double counting
  if (stored.lastLoginDate === todayKey) {
    return {
      ...stored,
      justIncrementedToday: false,
    };
  }

  const nextStreak =
    stored.lastLoginDate === yesterdayKey ? stored.currentStreak + 1 : 1;
  const nextBest = Math.max(stored.bestStreak, nextStreak);
  const mergedDates = Array.from(new Set([...stored.checkedDates, todayKey])).slice(
    -14
  );

  const updated = {
    currentStreak: nextStreak,
    bestStreak: nextBest,
    lastLoginDate: todayKey,
    checkedDates: mergedDates,
  };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues safely
  }

  return {
    ...updated,
    justIncrementedToday: true,
  };
}

export function getLastSevenDaySlots(
  checkedDates: string[]
): StreakDaySlot[] {
  const todayKey = getLocalDateKey();
  const checkedSet = new Set(checkedDates);
  const slots: StreakDaySlot[] = [];

  for (let offset = -6; offset <= 0; offset += 1) {
    const dateKey = addDaysToKey(todayKey, offset);
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const dayLabel = offset === 0 ? 'আজ' : BN_SHORT_DAYS[dt.getDay()];
    slots.push({
      dateKey,
      dayLabel,
      isToday: offset === 0,
      completed: checkedSet.has(dateKey),
    });
  }

  return slots;
}

export function getStreakMotivationMessage(streak: number): string {
  if (streak >= 7) {
    return 'অসাধারণ! টানা এক সপ্তাহ বা তার বেশি নিয়মিত পড়াশোনার ধারাবাহিকতা বজায় রেখেছেন।';
  }
  if (streak >= 4) {
    return 'দারুণ গতি! প্রতিদিন লগইন করে নিয়মিত অনুশীলন চালিয়ে যাচ্ছেন।';
  }
  if (streak >= 2) {
    return 'চমৎকার শুরু! আগামীকাল লগইন করে আপনার স্টাডি স্ট্রিক আরও এগিয়ে নিন।';
  }
  return 'আজকের অনুশীলন শুরু হয়েছে — প্রতিদিন নিয়মিত লগইনে স্ট্রিক গড়ে তুলুন।';
}

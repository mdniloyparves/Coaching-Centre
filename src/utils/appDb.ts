import { DEFAULT_TUITION_FEES } from '../constants/feesData';
import { DEFAULT_NOTICES } from '../constants/noticesData';
import {
  countResourceRules,
  ensureMinimumTenRules,
  LECTURE_RESOURCES,
  type LectureResource,
  type ResourceCategory,
} from '../constants/resourcesData';
import { MODEL_TESTS, type ModelTestItem, type ScheduleBatchFilter } from '../constants/scheduleData';
import {
  DEFAULT_BATCH_CAPACITY,
  INITIAL_STUDENTS,
  type ExamProgressRecord,
  type FeeStatus,
  type StudentPaymentRecord,
  type StudentProfile,
} from '../constants/studentPortalData';
import {
  DEFAULT_BOARD_EXAMS,
  findBoardSubjectById,
} from '../constants/boardQuestionsData';
import {
  buildComputedResult,
  DEFAULT_PUBLISHED_RESULTS,
} from '../constants/resultsData';
import { DEFAULT_ONLINE_MODEL_TESTS } from '../constants/onlineModelTestsData';
import type { AdmissionSubmission } from '../types/admission';

export type AdmissionFormInput = Omit<
  AdmissionSubmission,
  'referenceId' | 'submittedAt'
>;
import type {
  AdmissionStatus,
  BoardExamItem,
  CheckResultExamName,
  EducationBoard,
  ExamLevel,
  FeeTier,
  ModelTestLevel,
  ModelTestSubject,
  NoticeCategory,
  NoticeItem,
  OnlineModelTestExam,
  OnlineModelTestQuestion,
  PersistedAdmission,
  PublicRosterEntry,
  PublicSiteData,
  PublishedExamResult,
  SecureWatermarkStamp,
  SmsAlertLog,
  SmsSettings,
  SubjectMarkEntry,
  WatermarkSettings,
} from '../types/coaching';

export const APP_DB_STORAGE_KEY = 'app_db';
export const APP_DB_UPDATED_EVENT = 'secc-app-db-updated';

export interface AdminCredentialHash {
  salt: string;
  hash: string;
}

export interface AppDatabase {
  adminCredential: AdminCredentialHash | null;
  admissions: PersistedAdmission[];
  notices: NoticeItem[];
  modelTests: ModelTestItem[];
  students: StudentProfile[];
  resources: LectureResource[];
  tuitionFees: FeeTier[];
  boardExams: BoardExamItem[];
  publishedResults: PublishedExamResult[];
  onlineModelTests: OnlineModelTestExam[];
  watermarkSettings: WatermarkSettings;
  smsSettings: SmsSettings;
  smsLogs: SmsAlertLog[];
}

export type AppCollectionKey =
  | 'admissions'
  | 'notices'
  | 'modelTests'
  | 'students'
  | 'resources'
  | 'tuitionFees'
  | 'boardExams'
  | 'publishedResults'
  | 'onlineModelTests'
  | 'smsLogs';

export const DEFAULT_WATERMARK_SETTINGS: WatermarkSettings = {
  customText: 'SPECIAL ENGLISH COACHING CENTRE',
  opacity: 0.11,
};

export const DEFAULT_SMS_SETTINGS: SmsSettings = {
  enabledOnApproval: true,
  sendToGuardian: false,
  messageTemplate:
    'অভিনন্দন {studentName}! Special English Coaching Centre-এ আপনার {batch} ({courseOption}) ভর্তি আবেদন ({referenceId}) অনুমোদিত হয়েছে। সময়: {batchTime}। যোগাযোগ: 01571236697',
};

const DEFAULT_ADMISSIONS: PersistedAdmission[] = [
  {
    referenceId: 'SECC-2026-4812',
    studentName: 'সাজ্জাদ হোসেন',
    batch: 'HSC 1st Year',
    studyMode: 'Offline Campus',
    mobile: '01723456789',
    guardianMobile: '01711223344',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    courseOption: 'Combo',
    institution: 'শালিখা সরকারি মহাবিদ্যালয়',
    submittedAt: '১২ ডিসেম্বর ২০২৬',
    createdAtIso: '2026-12-12T09:15:00.000Z',
    status: 'Approved',
  },
  {
    referenceId: 'SECC-2026-5190',
    studentName: 'তাসনিম তাবাসসুম',
    batch: 'Class 9',
    studyMode: 'Offline Campus',
    mobile: '01834567890',
    guardianMobile: '01812345678',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    courseOption: 'English',
    institution: 'চতুর বাড়িয়া মাধ্যমিক বিদ্যালয়',
    submittedAt: '১৩ ডিসেম্বর ২০২৬',
    createdAtIso: '2026-12-13T11:40:00.000Z',
    status: 'Contacted',
  },
  {
    referenceId: 'SECC-2026-6044',
    studentName: 'আরিফুল ইসলাম',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    mobile: '01945678901',
    guardianMobile: '01911998877',
    batchTime: 'সন্ধ্যার ব্যাচ (সন্ধ্যা ৬:০০ – ৮:০০)',
    courseOption: 'ICT',
    institution: 'আড়পাড়া ডিগ্রি কলেজ',
    submittedAt: '১৪ ডিসেম্বর ২০২৬',
    createdAtIso: '2026-12-14T06:30:00.000Z',
    status: 'Pending',
  },
];

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: number | string): string {
  return String(value)
    .split('')
    .map((ch) => {
      const idx = Number(ch);
      return Number.isInteger(idx) && ch >= '0' && ch <= '9'
        ? BENGALI_DIGITS[idx]
        : ch;
    })
    .join('');
}

export function toAsciiDigits(value: string): string {
  return value.replace(/[০-৯]/g, (digit) => {
    const idx = BENGALI_DIGITS.indexOf(digit);
    return idx >= 0 ? String(idx) : digit;
  });
}

export function formatBengaliDate(date: Date = new Date()): string {
  const day = toBengaliDigits(date.getDate());
  const month = BENGALI_MONTHS[date.getMonth()] ?? 'ডিসেম্বর';
  const year = toBengaliDigits(date.getFullYear());
  return `${day} ${month} ${year}`;
}

function deepClone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createDefaultDb(): AppDatabase {
  return {
    adminCredential: null,
    admissions: deepClone(DEFAULT_ADMISSIONS),
    notices: deepClone(DEFAULT_NOTICES),
    modelTests: deepClone(MODEL_TESTS),
    students: deepClone(INITIAL_STUDENTS),
    resources: deepClone(LECTURE_RESOURCES),
    tuitionFees: deepClone(DEFAULT_TUITION_FEES),
    boardExams: deepClone(DEFAULT_BOARD_EXAMS),
    publishedResults: deepClone(DEFAULT_PUBLISHED_RESULTS),
    onlineModelTests: deepClone(DEFAULT_ONLINE_MODEL_TESTS),
    watermarkSettings: deepClone(DEFAULT_WATERMARK_SETTINGS),
    smsSettings: deepClone(DEFAULT_SMS_SETTINGS),
    smsLogs: [],
  };
}

let inMemoryFallbackDb: AppDatabase | null = null;

function readRawStorage(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(APP_DB_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRawStorage(serialized: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    window.localStorage.setItem(APP_DB_STORAGE_KEY, serialized);
    window.dispatchEvent(new CustomEvent(APP_DB_UPDATED_EVENT));
    return true;
  } catch {
    return false;
  }
}

function normalizeResources(resources: LectureResource[]): LectureResource[] {
  return resources.map((res) => {
    if (countResourceRules(res) >= 10) {
      return res;
    }
    const upgradedSeed = LECTURE_RESOURCES.find((s) => s.id === res.id);
    if (upgradedSeed) {
      return {
        ...res,
        subtitle: upgradedSeed.subtitle,
        summary: upgradedSeed.summary,
        sections: deepClone(upgradedSeed.sections),
        examTip: upgradedSeed.examTip,
      };
    }
    return {
      ...res,
      sections: ensureMinimumTenRules(res.sections, res.category),
    };
  });
}

function normalizeHydratedBoardExams(
  saved: BoardExamItem[],
  defaults: BoardExamItem[]
): BoardExamItem[] {
  const cleaned = saved
    .filter((item) => item.subjectId !== 'ssc-ict')
    .map((item) =>
      item.subjectId === 'ssc-math' && item.subjectName === 'General Mathematics'
        ? { ...item, subjectName: 'Math' }
        : item
    );
  const hasScience = cleaned.some((item) => item.subjectId === 'ssc-science');
  if (!hasScience) {
    const scienceDefaults = defaults.filter(
      (item) => item.subjectId === 'ssc-science'
    );
    return [...cleaned, ...scienceDefaults];
  }
  return cleaned;
}

function hydrateDb(parsed: Partial<AppDatabase>): AppDatabase {
  const defaults = createDefaultDb();
  return {
    adminCredential:
      parsed.adminCredential &&
      typeof parsed.adminCredential.salt === 'string' &&
      typeof parsed.adminCredential.hash === 'string'
        ? parsed.adminCredential
        : null,
    admissions: Array.isArray(parsed.admissions)
      ? parsed.admissions
      : defaults.admissions,
    notices: Array.isArray(parsed.notices) ? parsed.notices : defaults.notices,
    modelTests: Array.isArray(parsed.modelTests)
      ? parsed.modelTests
      : defaults.modelTests,
    students: Array.isArray(parsed.students) ? parsed.students : defaults.students,
    resources: Array.isArray(parsed.resources)
      ? normalizeResources(parsed.resources)
      : defaults.resources,
    tuitionFees: Array.isArray(parsed.tuitionFees)
      ? parsed.tuitionFees
      : defaults.tuitionFees,
    boardExams: Array.isArray(parsed.boardExams)
      ? normalizeHydratedBoardExams(parsed.boardExams, defaults.boardExams)
      : defaults.boardExams,
    publishedResults: Array.isArray(parsed.publishedResults)
      ? parsed.publishedResults
      : defaults.publishedResults,
    onlineModelTests: Array.isArray(parsed.onlineModelTests)
      ? parsed.onlineModelTests
      : defaults.onlineModelTests,
    watermarkSettings:
      parsed.watermarkSettings &&
      typeof parsed.watermarkSettings.customText === 'string' &&
      typeof parsed.watermarkSettings.opacity === 'number'
        ? {
            customText:
              parsed.watermarkSettings.customText.trim() ||
              DEFAULT_WATERMARK_SETTINGS.customText,
            opacity: Math.max(
              0.03,
              Math.min(0.4, parsed.watermarkSettings.opacity)
            ),
          }
        : defaults.watermarkSettings,
    smsSettings:
      parsed.smsSettings && typeof parsed.smsSettings.messageTemplate === 'string'
        ? {
            enabledOnApproval:
              typeof parsed.smsSettings.enabledOnApproval === 'boolean'
                ? parsed.smsSettings.enabledOnApproval
                : DEFAULT_SMS_SETTINGS.enabledOnApproval,
            sendToGuardian:
              typeof parsed.smsSettings.sendToGuardian === 'boolean'
                ? parsed.smsSettings.sendToGuardian
                : DEFAULT_SMS_SETTINGS.sendToGuardian,
            messageTemplate:
              parsed.smsSettings.messageTemplate.trim() ||
              DEFAULT_SMS_SETTINGS.messageTemplate,
          }
        : defaults.smsSettings,
    smsLogs: Array.isArray(parsed.smsLogs) ? parsed.smsLogs : [],
  };
}

/**
 * Reads the unified app_db store from localStorage.
 * Initializes localStorage with realistic default Bengali seed data ONLY if empty.
 */
export function getData(): AppDatabase {
  const raw = readRawStorage();
  if (!raw || !raw.trim()) {
    const seeded = inMemoryFallbackDb ?? createDefaultDb();
    inMemoryFallbackDb = seeded;
    writeRawStorage(JSON.stringify(seeded));
    return deepClone(seeded);
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AppDatabase>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid app_db payload');
    }
    const hydrated = hydrateDb(parsed);
    inMemoryFallbackDb = hydrated;
    return deepClone(hydrated);
  } catch {
    const seeded = createDefaultDb();
    inMemoryFallbackDb = seeded;
    writeRawStorage(JSON.stringify(seeded));
    return deepClone(seeded);
  }
}

/**
 * Writes the full app_db snapshot back to localStorage and broadcasts an update event.
 */
export function saveData(nextDb: AppDatabase): AppDatabase {
  const snapshot = deepClone(nextDb);
  inMemoryFallbackDb = snapshot;
  writeRawStorage(JSON.stringify(snapshot));
  return deepClone(snapshot);
}

/**
 * Adds a record to one of the typed collections inside app_db.
 */
export function addRecord<K extends AppCollectionKey>(
  collection: K,
  record: AppDatabase[K][number],
  position: 'start' | 'end' = 'start'
): AppDatabase {
  const db = getData();
  const current = db[collection] as AppDatabase[K][number][];
  const updated =
    position === 'start' ? [record, ...current] : [...current, record];
  return saveData({
    ...db,
    [collection]: updated,
  });
}

/**
 * Updates matching record(s) in one of the typed collections inside app_db.
 */
export function updateRecord<K extends AppCollectionKey>(
  collection: K,
  matcher: (item: AppDatabase[K][number]) => boolean,
  updater:
    | Partial<AppDatabase[K][number]>
    | ((item: AppDatabase[K][number]) => AppDatabase[K][number])
): AppDatabase {
  const db = getData();
  const current = db[collection] as AppDatabase[K][number][];
  const updated = current.map((item) => {
    if (!matcher(item)) return item;
    if (typeof updater === 'function') {
      return updater(item);
    }
    return { ...item, ...updater };
  });
  return saveData({
    ...db,
    [collection]: updated,
  });
}

/**
 * Deletes matching record(s) from one of the typed collections inside app_db.
 */
export function deleteRecord<K extends AppCollectionKey>(
  collection: K,
  matcher: (item: AppDatabase[K][number]) => boolean
): AppDatabase {
  const db = getData();
  const current = db[collection] as AppDatabase[K][number][];
  const updated = current.filter((item) => !matcher(item));
  return saveData({
    ...db,
    [collection]: updated,
  });
}

/**
 * Subscribes to both cross-tab 'storage' events and same-tab app_db updates.
 */
export function subscribeAppDb(callback: (db: AppDatabase) => void): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === APP_DB_STORAGE_KEY) {
      callback(getData());
    }
  };

  const handleLocalEvent = () => {
    callback(getData());
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener(APP_DB_UPDATED_EVENT, handleLocalEvent);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(APP_DB_UPDATED_EVENT, handleLocalEvent);
  };
}

// ============================================================================
// PUBLIC PROJECTION & SEAT ROSTER HELPERS
// ============================================================================

function resolveDefaultBatchTime(
  batch: string,
  studyMode: 'Offline Campus' | 'Online Course'
): string {
  if (studyMode === 'Online Course') {
    return 'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)';
  }
  if (batch === 'HSC 1st Year') {
    return 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)';
  }
  return 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)';
}

function formatSubjectsForAdmission(adm: PersistedAdmission): string {
  if (adm.selectedSubjects && adm.selectedSubjects.length > 0) {
    const joined = adm.selectedSubjects.join(', ');
    return adm.studyMode === 'Online Course' ? `${joined} (Online)` : joined;
  }
  if (adm.courseOption === 'Combo') {
    return adm.studyMode === 'Online Course'
      ? 'English ও ICT (Online)'
      : 'ICT ও English';
  }
  if (adm.courseOption === 'English') {
    return adm.studyMode === 'Online Course' ? 'English (Online)' : 'English';
  }
  return adm.studyMode === 'Online Course' ? 'ICT (Online)' : 'ICT';
}

export function buildPublicRosterFromDb(
  db: Pick<AppDatabase, 'students' | 'admissions'>
): PublicRosterEntry[] {
  const roster: PublicRosterEntry[] = [];
  const seenIds = new Set<string>();

  for (const student of db.students) {
    const normalizedId = student.id.trim().toUpperCase();
    if (!normalizedId || seenIds.has(normalizedId)) continue;
    seenIds.add(normalizedId);

    const studyMode =
      student.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus';

    roster.push({
      id: student.id,
      rollNo: student.rollNo || normalizedId.split('-').pop() || '—',
      name: student.name,
      batch: student.batch,
      studyMode,
      batchTime:
        student.batchTime?.trim() ||
        resolveDefaultBatchTime(student.batch, studyMode),
      subjects: student.subjects,
    });
  }

  for (const adm of db.admissions) {
    if (adm.status !== 'Approved') continue;
    const normalizedId = adm.referenceId.trim().toUpperCase();
    if (!normalizedId || seenIds.has(normalizedId)) continue;
    seenIds.add(normalizedId);

    const studyMode =
      adm.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus';

    roster.push({
      id: adm.referenceId,
      rollNo: adm.referenceId.split('-').pop() || 'নতুন',
      name: adm.studentName,
      batch: adm.batch,
      studyMode,
      batchTime: adm.batchTime || resolveDefaultBatchTime(adm.batch, studyMode),
      subjects: formatSubjectsForAdmission(adm),
    });
  }

  return roster;
}

export function toPublicSiteData(db: AppDatabase): PublicSiteData {
  return {
    notices: db.notices.map((n) => ({ ...n })),
    modelTests: db.modelTests.map((t) => ({ ...t })),
    resources: db.resources.map((r) => deepClone(r)),
    tuitionFees: db.tuitionFees.map((f) => ({ ...f, includes: [...f.includes] })),
    watermarkSettings: { ...db.watermarkSettings },
    publicRoster: buildPublicRosterFromDb(db),
    batchCapacity: DEFAULT_BATCH_CAPACITY,
    boardExams: db.boardExams.map((item) => deepClone(item)),
    publishedResults: db.publishedResults.map((r) => deepClone(r)),
    onlineModelTests: db.onlineModelTests.map((t) => deepClone(t)),
  };
}

// ============================================================================
// ADMISSION FORM SYNC
// ============================================================================

export function generateUniqueReferenceId(db: AppDatabase): string {
  const year = new Date().getFullYear();
  const usedIds = new Set<string>([
    ...db.admissions.map((a) => a.referenceId.toUpperCase()),
    ...db.students.map((s) => s.id.toUpperCase()),
  ]);

  for (let attempt = 0; attempt < 25; attempt++) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SECC-${year}-${code}`;
    if (!usedIds.has(candidate)) {
      return candidate;
    }
  }
  return `SECC-${year}-${String(Date.now()).slice(-5)}`;
}

function deriveCourseOptionFromSubjects(
  subjects?: string[],
  fallback: AdmissionSubmission['courseOption'] = 'Combo'
): AdmissionSubmission['courseOption'] {
  if (!subjects || subjects.length === 0) return fallback;
  const hasEnglish = subjects.some((s) => s.toLowerCase().includes('english'));
  const hasIct = subjects.some((s) => s.toLowerCase().includes('ict'));
  if (hasEnglish && !hasIct && subjects.length === 1) return 'English';
  if (hasIct && !hasEnglish && subjects.length === 1) return 'ICT';
  return 'Combo';
}

export function submitAdmissionLocally(formData: AdmissionFormInput): {
  ok: true;
  submission: AdmissionSubmission;
  db: AppDatabase;
} | {
  ok: false;
  error: string;
} {
  const studentName = formData.studentName.trim();
  const batch = formData.batch;
  const studyMode =
    formData.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus';
  const mobile = toAsciiDigits(formData.mobile).replace(/\D/g, '');
  const rawGuardian = formData.guardianMobile
    ? toAsciiDigits(formData.guardianMobile).replace(/\D/g, '')
    : '';
  const guardianMobile = rawGuardian || mobile;
  const institution = formData.institution.trim();
  const address = formData.address?.trim() || undefined;
  const selectedSubjects =
    Array.isArray(formData.selectedSubjects) && formData.selectedSubjects.length > 0
      ? formData.selectedSubjects
      : undefined;

  if (!studentName) {
    return { ok: false, error: 'অনুগ্রহ করে শিক্ষার্থীর পূর্ণ নাম লিখুন।' };
  }
  if (!batch) {
    return { ok: false, error: 'অনুগ্রহ করে শ্রেণি বা ব্যাচ নির্বাচন করুন।' };
  }
  if (!/^01[3-9]\d{8}$/.test(mobile)) {
    return {
      ok: false,
      error: 'সঠিক ১১ ডিজিটের শিক্ষার্থী / অভিভাবকের মোবাইল নম্বর দিন (যেমন: 01571236697)।',
    };
  }
  if (rawGuardian && !/^01[3-9]\d{8}$/.test(rawGuardian)) {
    return { ok: false, error: 'সঠিক ১১ ডিজিটের অভিভাবকের মোবাইল নম্বর দিন।' };
  }
  if (!institution) {
    return { ok: false, error: 'অনুগ্রহ করে স্কুল বা কলেজের নাম লিখুন।' };
  }

  if (
    studyMode === 'Online Course' &&
    formData.paymentMethod &&
    formData.paymentMethod !== 'Pay Later' &&
    formData.transactionId &&
    formData.transactionId.trim().length > 0 &&
    formData.transactionId.trim().length < 4
  ) {
    return {
      ok: false,
      error: 'অনলাইন পেমেন্টের জন্য কমপক্ষে ৪ অক্ষরের Transaction ID লিখুন।',
    };
  }

  const currentDb = getData();
  const referenceId = generateUniqueReferenceId(currentDb);
  const now = new Date();
  const submittedAt = formatBengaliDate(now);
  const resolvedCourseOption = deriveCourseOptionFromSubjects(
    selectedSubjects,
    formData.courseOption
  );

  const persistedRecord: PersistedAdmission = {
    referenceId,
    studentName,
    batch,
    selectedSubjects,
    studyMode,
    paymentMethod:
      studyMode === 'Online Course' ? formData.paymentMethod : undefined,
    transactionId:
      studyMode === 'Online Course' && formData.transactionId?.trim()
        ? formData.transactionId.trim().toUpperCase()
        : undefined,
    mobile,
    guardianMobile,
    address,
    batchTime: formData.batchTime,
    courseOption: resolvedCourseOption,
    institution,
    submittedAt,
    createdAtIso: now.toISOString(),
    status: 'Pending',
  };

  const nextDb = addRecord('admissions', persistedRecord, 'start');

  const submission: AdmissionSubmission = {
    studentName: persistedRecord.studentName,
    batch: persistedRecord.batch,
    selectedSubjects: persistedRecord.selectedSubjects,
    studyMode: persistedRecord.studyMode,
    paymentMethod: persistedRecord.paymentMethod,
    transactionId: persistedRecord.transactionId,
    mobile: persistedRecord.mobile,
    guardianMobile: persistedRecord.guardianMobile,
    address: persistedRecord.address,
    batchTime: persistedRecord.batchTime,
    courseOption: persistedRecord.courseOption,
    institution: persistedRecord.institution,
    referenceId: persistedRecord.referenceId,
    submittedAt: persistedRecord.submittedAt,
  };

  return { ok: true, submission, db: nextDb };
}

// ============================================================================
// CLIENT-SIDE ADMIN AUTH (SALTED SHA-256 IN app_db)
// ============================================================================

function fallbackDigestHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

async function hashSecretWithSalt(password: string, salt: string): Promise<string> {
  const payload = `${salt}::${password}`;
  if (
    typeof crypto !== 'undefined' &&
    crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    try {
      const encoded = new TextEncoder().encode(payload);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback when crypto.subtle is unavailable in non-secure context
    }
  }
  return fallbackDigestHex(payload);
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getAdminAuthStatus(): {
  needsSetup: boolean;
  usingEnvPassword: boolean;
} {
  const db = getData();
  return {
    needsSetup: !db.adminCredential,
    usingEnvPassword: false,
  };
}

export async function setupAdminPasswordLocally(password: string): Promise<{
  ok: true;
  token: string;
} | {
  ok: false;
  error: string;
}> {
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return {
      ok: false,
      error: 'অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
    };
  }
  const db = getData();
  const salt = generateSalt();
  const hash = await hashSecretWithSalt(trimmed, salt);
  saveData({
    ...db,
    adminCredential: { salt, hash },
  });
  return { ok: true, token: `local-admin-${generateSalt()}` };
}

export async function verifyAdminPasswordLocally(password: string): Promise<{
  ok: true;
  token: string;
} | {
  ok: false;
  error: string;
}> {
  const db = getData();
  if (!db.adminCredential) {
    return {
      ok: false,
      error: 'প্রথমে নতুন অ্যাডমিন পাসওয়ার্ড সেটআপ করুন।',
    };
  }
  const hash = await hashSecretWithSalt(password.trim(), db.adminCredential.salt);
  if (hash !== db.adminCredential.hash) {
    return {
      ok: false,
      error: 'ভুল অ্যাডমিন পাসওয়ার্ড। অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।',
    };
  }
  return { ok: true, token: `local-admin-${generateSalt()}` };
}

// ============================================================================
// ADMIN CRUD OPERATIONS (PERSISTED DIRECTLY TO app_db)
// ============================================================================

function renderSmsMessage(
  template: string,
  adm: PersistedAdmission
): string {
  return template
    .replaceAll('{studentName}', adm.studentName)
    .replaceAll('{referenceId}', adm.referenceId)
    .replaceAll('{batch}', adm.batch)
    .replaceAll('{courseOption}', adm.courseOption)
    .replaceAll('{batchTime}', adm.batchTime)
    .replaceAll(
      '{studyMode}',
      adm.studyMode === 'Online Course'
        ? 'Online Course (Live + Recorded)'
        : 'Offline Campus Batch'
    )
    .replaceAll('{institution}', adm.institution);
}

function buildSmsPreviewLog(
  adm: PersistedAdmission,
  smsSettings: SmsSettings
): SmsAlertLog {
  const recipients = [adm.mobile];
  if (
    smsSettings.sendToGuardian &&
    adm.guardianMobile &&
    adm.guardianMobile !== adm.mobile
  ) {
    recipients.push(adm.guardianMobile);
  }
  const now = new Date();
  return {
    id: `sms-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    referenceId: adm.referenceId,
    studentName: adm.studentName,
    batch: adm.batch,
    recipients,
    message: renderSmsMessage(smsSettings.messageTemplate, adm),
    mode: 'preview',
    status: 'Preview Logged',
    providerLabel: 'Local Preview (SMS App Ready)',
    sentAtDisplay: formatBengaliDate(now),
    createdAtIso: now.toISOString(),
  };
}

function enrollApprovedAdmissionIntoStudents(
  students: StudentProfile[],
  adm: PersistedAdmission
): StudentProfile[] {
  const normalizedRef = adm.referenceId.trim().toUpperCase();
  const exists = students.some(
    (s) => s.id.trim().toUpperCase() === normalizedRef
  );
  if (exists) {
    return students;
  }

  const digits = toAsciiDigits(adm.mobile).replace(/\D/g, '');
  const generatedPin = digits.length >= 4 ? digits.slice(-4) : '2026';
  const rollDigits = normalizedRef.split('-').pop() || '101';
  const studyMode =
    adm.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus';
  const monthlyFee =
    studyMode === 'Online Course'
      ? 600
      : adm.batch.startsWith('HSC')
        ? 1000
        : 800;
  const hasPaidTrx = Boolean(adm.transactionId?.trim());
  const nowLabel = formatBengaliDate(new Date());

  const newStudent: StudentProfile = {
    id: adm.referenceId,
    pin: generatedPin,
    name: adm.studentName,
    batch: adm.batch,
    studyMode,
    batchTime: adm.batchTime || resolveDefaultBatchTime(adm.batch, studyMode),
    subjects: formatSubjectsForAdmission(adm),
    rollNo: toBengaliDigits(rollDigits),
    guardianMobile: adm.guardianMobile || adm.mobile,
    attendancePercent: 100,
    classesAttended: 1,
    totalClasses: 1,
    assignmentAvgPercent: 90,
    examAvgScore: 0,
    examDelta: 'নতুন ভর্তিকৃত শিক্ষার্থী',
    feeStatus: hasPaidTrx ? 'Paid' : 'Due',
    monthlyFeeAmount: monthlyFee,
    dueAmount: hasPaidTrx ? 0 : monthlyFee,
    lastPaymentMonth: hasPaidTrx ? nowLabel : 'ভর্তি বকেয়া',
    paymentHistory: [
      {
        id: `pay-${adm.referenceId}-init`,
        month: `${BENGALI_MONTHS[new Date().getMonth()] ?? 'বর্তমান'} ${toBengaliDigits(new Date().getFullYear())}`,
        amount: monthlyFee,
        method: hasPaidTrx
          ? `${adm.paymentMethod || 'Online'} (${adm.transactionId})`
          : 'বকেয়া (অফিস/অনলাইন পেমেন্ট বাকি)',
        paidDate: hasPaidTrx ? adm.submittedAt : 'পরিশোধ বাকি',
        status: hasPaidTrx ? 'Paid' : 'Due',
        note: 'ভর্তি আবেদন অনুমোদনের সাথে স্বয়ংক্রিয়ভাবে তৈরি',
      },
    ],
    attendanceLog: [
      {
        id: `att-${adm.referenceId}-1`,
        date: adm.submittedAt,
        day: 'ভর্তি দিবস',
        subject: formatSubjectsForAdmission(adm),
        status: 'present',
        statusLabel: 'ভর্তি নিশ্চিত',
      },
    ],
    assignments: [],
    exams: [],
  };

  return [newStudent, ...students];
}

export function adminUpdateAdmissionStatus(
  referenceId: string,
  status: AdmissionStatus
): {
  db: AppDatabase;
  smsAlertLog: SmsAlertLog | null;
} {
  const db = getData();
  const target = db.admissions.find((a) => a.referenceId === referenceId);
  if (!target) {
    return { db, smsAlertLog: null };
  }

  let nextStudents = db.students;
  let nextSmsLogs = db.smsLogs;
  let smsAlertLog: SmsAlertLog | null = null;

  if (status === 'Approved') {
    nextStudents = enrollApprovedAdmissionIntoStudents(db.students, target);
    if (db.smsSettings.enabledOnApproval) {
      smsAlertLog = buildSmsPreviewLog(target, db.smsSettings);
      nextSmsLogs = [smsAlertLog, ...db.smsLogs].slice(0, 60);
    }
  }

  const nextAdmissions = db.admissions.map((item) => {
    if (item.referenceId !== referenceId) return item;
    return {
      ...item,
      status,
      lastSmsAlert: smsAlertLog
        ? {
            status: smsAlertLog.status,
            mode: smsAlertLog.mode,
            sentAtDisplay: smsAlertLog.sentAtDisplay,
            recipients: smsAlertLog.recipients,
            message: smsAlertLog.message,
          }
        : item.lastSmsAlert,
    };
  });

  const saved = saveData({
    ...db,
    admissions: nextAdmissions,
    students: nextStudents,
    smsLogs: nextSmsLogs,
  });

  return { db: saved, smsAlertLog };
}

export function adminSendManualSms(referenceId: string): {
  db: AppDatabase;
  smsAlertLog: SmsAlertLog | null;
} {
  const db = getData();
  const target = db.admissions.find((a) => a.referenceId === referenceId);
  if (!target) return { db, smsAlertLog: null };

  const smsAlertLog = buildSmsPreviewLog(target, db.smsSettings);
  const nextAdmissions = db.admissions.map((item) =>
    item.referenceId === referenceId
      ? {
          ...item,
          lastSmsAlert: {
            status: smsAlertLog.status,
            mode: smsAlertLog.mode,
            sentAtDisplay: smsAlertLog.sentAtDisplay,
            recipients: smsAlertLog.recipients,
            message: smsAlertLog.message,
          },
        }
      : item
  );

  const saved = saveData({
    ...db,
    admissions: nextAdmissions,
    smsLogs: [smsAlertLog, ...db.smsLogs].slice(0, 60),
  });

  return { db: saved, smsAlertLog };
}

export function adminDeleteAdmission(referenceId: string): AppDatabase {
  return deleteRecord('admissions', (a) => a.referenceId === referenceId);
}

export function adminSaveSmsSettings(settings: SmsSettings): AppDatabase {
  const db = getData();
  return saveData({
    ...db,
    smsSettings: {
      enabledOnApproval: Boolean(settings.enabledOnApproval),
      sendToGuardian: Boolean(settings.sendToGuardian),
      messageTemplate:
        settings.messageTemplate.trim() || DEFAULT_SMS_SETTINGS.messageTemplate,
    },
  });
}

const NOTICE_CATEGORY_LABEL: Record<NoticeCategory, string> = {
  urgent: 'জরুরি আপডেট',
  exam: 'পরীক্ষার রুটিন',
  holiday: 'ছুটির বিজ্ঞপ্তি',
};

export function adminSaveNotice(
  input: {
    category: NoticeCategory;
    date: string;
    audience: string;
    title: string;
    summary: string;
    schedule: string;
  },
  editingId: string | null
): AppDatabase {
  const item: NoticeItem = {
    id: editingId || `notice-${Date.now()}`,
    category: input.category,
    categoryLabel: NOTICE_CATEGORY_LABEL[input.category],
    date: input.date.trim() || formatBengaliDate(new Date()),
    audience: input.audience.trim() || 'সকল ব্যাচ',
    title: input.title.trim(),
    summary: input.summary.trim(),
    schedule: input.schedule.trim() || 'তাৎক্ষণিক কার্যকর',
  };

  if (editingId) {
    return updateRecord('notices', (n) => n.id === editingId, item);
  }
  return addRecord('notices', item, 'start');
}

export function adminDeleteNotice(id: string): AppDatabase {
  return deleteRecord('notices', (n) => n.id === id);
}

export function adminSaveExam(
  input: {
    date: string;
    time: string;
    batch: Exclude<ScheduleBatchFilter, 'all'>;
    subjectAndTopic: string;
    marksAndFormat: string;
  },
  editingId: string | null
): AppDatabase {
  const item: ModelTestItem = {
    id: editingId || `mt-${Date.now()}`,
    date: input.date.trim(),
    time: input.time.trim() || 'সকাল ৯:০০ – ১০:৩০',
    batch: input.batch,
    subjectAndTopic: input.subjectAndTopic.trim(),
    marksAndFormat: input.marksAndFormat.trim() || '৫০ নম্বর (CQ + MCQ)',
  };

  if (editingId) {
    return updateRecord('modelTests', (t) => t.id === editingId, item);
  }
  return addRecord('modelTests', item, 'start');
}

export function adminDeleteExam(id: string): AppDatabase {
  return deleteRecord('modelTests', (t) => t.id === id);
}

export interface AdminStudentPayload {
  id: string;
  pin: string;
  name: string;
  batch: string;
  studyMode: 'Offline Campus' | 'Online Course';
  batchTime: string;
  rollNo: string;
  subjects: string;
  guardianMobile: string;
  attendancePercent: number;
  classesAttended: number;
  totalClasses: number;
  assignmentAvgPercent: number;
  examDelta: string;
  feeStatus: FeeStatus;
  monthlyFeeAmount: number;
  dueAmount: number;
  lastPaymentMonth: string;
  paymentHistory: StudentPaymentRecord[];
  exams: ExamProgressRecord[];
}

export function adminSaveStudent(
  payload: AdminStudentPayload,
  origId: string | null
): { ok: true; db: AppDatabase } | { ok: false; error: string } {
  const cleanedId = payload.id.trim().toUpperCase();
  const cleanedPin = payload.pin.trim();
  const cleanedName = payload.name.trim();

  if (!cleanedId || cleanedPin.length < 4 || !cleanedName) {
    return {
      ok: false,
      error: 'Student ID, কমপক্ষে ৪ ডিজিটের PIN এবং নাম আবশ্যক।',
    };
  }

  const db = getData();
  const conflict = db.students.find(
    (s) =>
      s.id.toUpperCase() === cleanedId &&
      (!origId || s.id.toUpperCase() !== origId.toUpperCase())
  );
  if (conflict) {
    return {
      ok: false,
      error: `${cleanedId} আইডিটি ইতিমধ্যে অন্য শিক্ষার্থীর জন্য ব্যবহৃত হচ্ছে।`,
    };
  }

  const existing = origId
    ? db.students.find((s) => s.id.toUpperCase() === origId.toUpperCase())
    : undefined;

  const totalClasses = Math.max(1, Number(payload.totalClasses) || 20);
  const classesAttended = Math.max(
    0,
    Math.min(totalClasses, Number(payload.classesAttended) || 0)
  );
  const attendancePercent =
    totalClasses > 0
      ? Math.round((classesAttended / totalClasses) * 100)
      : Math.max(0, Math.min(100, Number(payload.attendancePercent) || 0));

  const examAvgScore =
    payload.exams.length > 0
      ? Math.round(
          payload.exams.reduce(
            (sum, ex) => sum + ((ex.obtained || 0) / Math.max(1, ex.total || 100)) * 100,
            0
          ) / payload.exams.length
        )
      : 0;

  let examDelta = payload.examDelta.trim();
  if (payload.exams.length >= 2) {
    const first = payload.exams[0];
    const last = payload.exams[payload.exams.length - 1];
    const diff =
      Math.round((last.obtained / Math.max(1, last.total)) * 100) -
      Math.round((first.obtained / Math.max(1, first.total)) * 100);
    if (!examDelta || /^[+-]?[০-৯0-9]+\s*নম্বর/.test(examDelta)) {
      examDelta =
        diff >= 0
          ? `+${toBengaliDigits(diff)} নম্বর উন্নতি`
          : `-${toBengaliDigits(Math.abs(diff))} নম্বর পরিবর্তন`;
    }
  }

  const monthlyFeeAmount = Math.max(0, Number(payload.monthlyFeeAmount) || 0);
  const dueAmount =
    payload.feeStatus === 'Paid'
      ? 0
      : Math.max(0, Number(payload.dueAmount) || 0);

  const nextProfile: StudentProfile = {
    id: cleanedId,
    pin: cleanedPin,
    name: cleanedName,
    batch: payload.batch,
    studyMode: payload.studyMode,
    batchTime:
      payload.batchTime.trim() ||
      resolveDefaultBatchTime(payload.batch, payload.studyMode),
    rollNo:
      payload.rollNo.trim() || toBengaliDigits(cleanedId.split('-').pop() || '101'),
    subjects: payload.subjects.trim() || 'ICT ও English',
    guardianMobile: payload.guardianMobile.trim() || '01571236697',
    attendancePercent,
    classesAttended,
    totalClasses,
    assignmentAvgPercent: Math.max(
      0,
      Math.min(100, Number(payload.assignmentAvgPercent) || 0)
    ),
    examAvgScore,
    examDelta: examDelta || 'নিয়মিত অগ্রগতি',
    feeStatus: payload.feeStatus,
    monthlyFeeAmount,
    dueAmount,
    lastPaymentMonth: payload.lastPaymentMonth.trim() || 'বর্তমান মাস',
    paymentHistory: payload.paymentHistory.length > 0
      ? payload.paymentHistory
      : existing?.paymentHistory ?? [],
    attendanceLog:
      existing?.attendanceLog && existing.attendanceLog.length > 0
        ? existing.attendanceLog
        : [
            {
              id: `att-${cleanedId}-1`,
              date: formatBengaliDate(new Date()),
              day: 'নিয়মিত',
              subject: payload.subjects.trim() || 'ICT ও English',
              status: 'present',
              statusLabel: 'উপস্থিত',
            },
          ],
    assignments: existing?.assignments ?? [],
    exams: payload.exams,
  };

  if (origId) {
    const nextDb = updateRecord(
      'students',
      (s) => s.id.toUpperCase() === origId.toUpperCase(),
      nextProfile
    );
    return { ok: true, db: nextDb };
  }

  const nextDb = addRecord('students', nextProfile, 'start');
  return { ok: true, db: nextDb };
}

export function adminDeleteStudent(studentId: string): AppDatabase {
  return deleteRecord(
    'students',
    (s) => s.id.toUpperCase() === studentId.toUpperCase()
  );
}

const RESOURCE_CATEGORY_LABEL: Record<ResourceCategory, string> = {
  'hsc-english': 'HSC English',
  'hsc-ict': 'HSC ICT',
  'school-english': 'School English',
  'school-math': 'School Math',
};

export function adminAddResource(input: {
  category: ResourceCategory;
  title: string;
  subtitle: string;
  classLevel: string;
  chapterTag: string;
  pagesLabel: string;
  summary: string;
  points: string[];
  examTip: string;
}): AppDatabase {
  const cleanTitle = input.title.trim();
  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const newResource: LectureResource = {
    id: `res-${Date.now()}`,
    category: input.category,
    categoryLabel: RESOURCE_CATEGORY_LABEL[input.category],
    title: cleanTitle,
    subtitle: input.subtitle.trim() || 'বিশেষ অধ্যায়ভিত্তিক লেকচার শিট',
    classLevel: input.classLevel.trim() || 'HSC 1st & 2nd Year',
    chapterTag: input.chapterTag.trim() || 'Special Lecture Sheet',
    pagesLabel: input.pagesLabel.trim() || '১২ পৃষ্ঠা',
    updatedLabel: `আপডেট: ${formatBengaliDate(new Date())}`,
    fileName: `${slug || `secc-sheet-${Date.now()}`}.pdf`,
    summary: input.summary.trim(),
    sections: ensureMinimumTenRules(
      [
        {
          heading: 'গুরুত্বপূর্ণ নিয়মাবলি ও সংক্ষিপ্ত নোটস',
          points:
            input.points.length > 0
              ? input.points
              : [input.summary.trim() || 'বোর্ড পরীক্ষার জন্য গুরুত্বপূর্ণ নিয়মসমূহ।'],
        },
      ],
      input.category
    ),
    examTip:
      input.examTip.trim() ||
      'প্রতিটি নিয়মের উদাহরণ খাতায় লিখে চর্চা করলে বোর্ড পরীক্ষায় পূর্ণ নম্বর পাওয়া সহজ হয়।',
  };

  return addRecord('resources', newResource, 'start');
}

export function adminDeleteResource(id: string): AppDatabase {
  return deleteRecord('resources', (r) => r.id === id);
}

export function adminSaveFeeTier(feeId: string, draft: FeeTier): AppDatabase {
  return updateRecord('tuitionFees', (tier) => tier.id === feeId, {
    ...draft,
    includes: draft.includes.filter((item) => item.trim().length > 0),
  });
}

export function adminSaveWatermarkSettings(
  draft: WatermarkSettings
): AppDatabase {
  const db = getData();
  return saveData({
    ...db,
    watermarkSettings: {
      customText:
        draft.customText.trim() || DEFAULT_WATERMARK_SETTINGS.customText,
      opacity: Math.max(0.03, Math.min(0.4, Number(draft.opacity) || 0.11)),
    },
  });
}

function sanitizeExternalUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim() || '';
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs
  }
  return undefined;
}

export interface UpsertBoardPaperInput {
  editingId?: string | null;
  level: ExamLevel;
  subjectId: string;
  board: EducationBoard;
  year: number;
  subjectCode?: string;
  marksAndTime?: string;
  questionPdfDataUrl?: string;
  questionPdfName?: string;
  questionText?: string;
  questionLink?: string;
  solutionPdfDataUrl?: string;
  solutionPdfName?: string;
  solutionText?: string;
  solutionLink?: string;
}

export function adminUpsertBoardExamPaper(
  input: UpsertBoardPaperInput
): { ok: true; db: AppDatabase; item: BoardExamItem } | { ok: false; error: string } {
  const subjectMeta = findBoardSubjectById(input.subjectId);
  if (!subjectMeta) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে সঠিক SSC বা HSC বিষয় নির্বাচন করুন।',
    };
  }

  const parsedYear = Number(input.year);
  if (!Number.isInteger(parsedYear) || parsedYear < 2015 || parsedYear > 2035) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে সঠিক পরীক্ষার বছর (Year) নির্বাচন করুন।',
    };
  }

  const rawQLink = input.questionLink?.trim() || '';
  const safeQLink = sanitizeExternalUrl(rawQLink);
  if (rawQLink && !safeQLink) {
    return {
      ok: false,
      error: 'Question Link অবশ্যই সঠিক https:// বা http:// লিংক হতে হবে।',
    };
  }

  const rawSLink = input.solutionLink?.trim() || '';
  const safeSLink = sanitizeExternalUrl(rawSLink);
  if (rawSLink && !safeSLink) {
    return {
      ok: false,
      error: 'Solution Link অবশ্যই সঠিক https:// বা http:// লিংক হতে হবে।',
    };
  }

  const qText = input.questionText?.trim() || undefined;
  const sText = input.solutionText?.trim() || undefined;

  const db = getData();
  const existingIdx = input.editingId
    ? db.boardExams.findIndex((entry) => entry.id === input.editingId)
    : db.boardExams.findIndex(
        (entry) =>
          entry.level === input.level &&
          entry.subjectId === input.subjectId &&
          entry.board === input.board &&
          entry.year === parsedYear
      );

  const existing = existingIdx >= 0 ? db.boardExams[existingIdx] : undefined;

  const hasQuestionPayload = Boolean(
    input.questionPdfDataUrl ||
      qText ||
      safeQLink ||
      existing?.questionPdfDataUrl ||
      (existing?.questionSections && existing.questionSections.length > 0)
  );
  const hasSolutionPayload = Boolean(
    input.solutionPdfDataUrl ||
      sText ||
      safeSLink ||
      existing?.solutionPdfDataUrl ||
      (existing?.solutionSections && existing.solutionSections.length > 0)
  );

  if (!hasQuestionPayload && !hasSolutionPayload) {
    return {
      ok: false,
      error:
        'অন্তত Question অথবা Solution-এর জন্য PDF আপলোড করুন বা Text / Link লিখুন।',
    };
  }

  const resolvedCode =
    input.subjectCode?.trim() || existing?.subjectCode || subjectMeta.subjectCode;
  const nowLabel = formatBengaliDate(new Date());

  const mergedItem: BoardExamItem = {
    id:
      existing?.id ||
      `${input.subjectId}-${input.board.toLowerCase()}-${parsedYear}-${Date.now()}`,
    level: input.level,
    subjectId: subjectMeta.id,
    subjectName: subjectMeta.name,
    subjectCode: resolvedCode,
    board: input.board,
    year: parsedYear,
    examTitle: `${input.level} Examination ${parsedYear} — ${input.board} Board`,
    marksAndTime:
      input.marksAndTime?.trim() ||
      existing?.marksAndTime ||
      'Full Marks: 100 · Time: 3 Hours',
    questionPdfDataUrl:
      input.questionPdfDataUrl ?? existing?.questionPdfDataUrl,
    questionPdfName: input.questionPdfName ?? existing?.questionPdfName,
    questionText:
      input.questionText !== undefined ? qText : existing?.questionText,
    questionLink:
      input.questionLink !== undefined ? safeQLink : existing?.questionLink,
    solutionPdfDataUrl:
      input.solutionPdfDataUrl ?? existing?.solutionPdfDataUrl,
    solutionPdfName: input.solutionPdfName ?? existing?.solutionPdfName,
    solutionText:
      input.solutionText !== undefined ? sText : existing?.solutionText,
    solutionLink:
      input.solutionLink !== undefined ? safeSLink : existing?.solutionLink,
    questionSections: existing?.questionSections,
    solutionSections: existing?.solutionSections,
    updatedAtLabel: nowLabel,
  };

  const nextExams =
    existingIdx >= 0
      ? db.boardExams.map((entry, idx) =>
          idx === existingIdx ? mergedItem : entry
        )
      : [mergedItem, ...db.boardExams];

  const candidateDb: AppDatabase = {
    ...db,
    boardExams: nextExams,
  };

  const serialized = JSON.stringify(candidateDb);
  const persisted = writeRawStorage(serialized);
  if (!persisted && typeof window !== 'undefined') {
    return {
      ok: false,
      error:
        'PDF ফাইলের আকার ব্রাউজার স্টোরেজ সীমা (localStorage limit) অতিক্রম করেছে। অনুগ্রহ করে ছোট আকারের PDF (১.৫ MB এর নিচে) অথবা টেক্সট/লিংক ব্যবহার করুন।',
    };
  }

  inMemoryFallbackDb = deepClone(candidateDb);
  return {
    ok: true,
    db: deepClone(candidateDb),
    item: mergedItem,
  };
}

export interface BulkBoardEntryInput {
  board: EducationBoard;
  questionPdfDataUrl?: string;
  questionPdfName?: string;
  questionText?: string;
  questionLink?: string;
  solutionPdfDataUrl?: string;
  solutionPdfName?: string;
  solutionText?: string;
  solutionLink?: string;
}

export function adminBulkUpsertBoardExamPapers(input: {
  level: ExamLevel;
  subjectId: string;
  year: number;
  subjectCode?: string;
  entries: BulkBoardEntryInput[];
}): { ok: true; db: AppDatabase; savedCount: number } | { ok: false; error: string } {
  const subjectMeta = findBoardSubjectById(input.subjectId);
  if (!subjectMeta) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে সঠিক SSC বা HSC বিষয় নির্বাচন করুন।',
    };
  }

  const parsedYear = Number(input.year);
  if (!Number.isInteger(parsedYear) || parsedYear < 2015 || parsedYear > 2035) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে সঠিক পরীক্ষার বছর (Year) নির্বাচন করুন।',
    };
  }

  const validEntries = input.entries.filter((e) => {
    const hasQ = Boolean(
      e.questionPdfDataUrl || e.questionText?.trim() || e.questionLink?.trim()
    );
    const hasS = Boolean(
      e.solutionPdfDataUrl || e.solutionText?.trim() || e.solutionLink?.trim()
    );
    return hasQ || hasS;
  });

  if (validEntries.length === 0) {
    return {
      ok: false,
      error:
        'অন্তত একটি বোর্ডের জন্য Question বা Solution (PDF, Text বা Link) প্রদান করুন।',
    };
  }

  // Validate any URLs before saving
  for (const entry of validEntries) {
    if (entry.questionLink?.trim() && !sanitizeExternalUrl(entry.questionLink)) {
      return {
        ok: false,
        error: `${entry.board} Board-এর Question Link সঠিক https:// বা http:// লিংক নয়।`,
      };
    }
    if (entry.solutionLink?.trim() && !sanitizeExternalUrl(entry.solutionLink)) {
      return {
        ok: false,
        error: `${entry.board} Board-এর Solution Link সঠিক https:// বা http:// লিংক নয়।`,
      };
    }
  }

  const db = getData();
  let nextExams = [...db.boardExams];
  const resolvedCode = input.subjectCode?.trim() || subjectMeta.subjectCode;
  const nowLabel = formatBengaliDate(new Date());

  for (const entry of validEntries) {
    const existingIdx = nextExams.findIndex(
      (item) =>
        item.level === input.level &&
        item.subjectId === input.subjectId &&
        item.board === entry.board &&
        item.year === parsedYear
    );
    const existing = existingIdx >= 0 ? nextExams[existingIdx] : undefined;

    const merged: BoardExamItem = {
      id:
        existing?.id ||
        `${subjectMeta.id}-${entry.board.toLowerCase()}-${parsedYear}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      level: input.level,
      subjectId: subjectMeta.id,
      subjectName: subjectMeta.name,
      subjectCode: resolvedCode,
      board: entry.board,
      year: parsedYear,
      examTitle: `${input.level} Examination ${parsedYear} — ${entry.board} Board`,
      marksAndTime: existing?.marksAndTime || 'Full Marks: 100 · Time: 3 Hours',
      questionPdfDataUrl:
        entry.questionPdfDataUrl ?? existing?.questionPdfDataUrl,
      questionPdfName: entry.questionPdfName ?? existing?.questionPdfName,
      questionText: entry.questionText?.trim() || existing?.questionText,
      questionLink:
        sanitizeExternalUrl(entry.questionLink) ?? existing?.questionLink,
      solutionPdfDataUrl:
        entry.solutionPdfDataUrl ?? existing?.solutionPdfDataUrl,
      solutionPdfName: entry.solutionPdfName ?? existing?.solutionPdfName,
      solutionText: entry.solutionText?.trim() || existing?.solutionText,
      solutionLink:
        sanitizeExternalUrl(entry.solutionLink) ?? existing?.solutionLink,
      questionSections: existing?.questionSections,
      solutionSections: existing?.solutionSections,
      updatedAtLabel: nowLabel,
    };

    if (existingIdx >= 0) {
      nextExams[existingIdx] = merged;
    } else {
      nextExams = [merged, ...nextExams];
    }
  }

  const candidateDb: AppDatabase = {
    ...db,
    boardExams: nextExams,
  };
  const serialized = JSON.stringify(candidateDb);
  const persisted = writeRawStorage(serialized);
  if (!persisted && typeof window !== 'undefined') {
    return {
      ok: false,
      error:
        'একসাথে আপলোড করা PDF ফাইলগুলোর আকার ব্রাউজার স্টোরেজ সীমা অতিক্রম করেছে। কিছু ফাইল কমিয়ে বা Text/Link ব্যবহার করে আবার চেষ্টা করুন।',
    };
  }

  inMemoryFallbackDb = deepClone(candidateDb);
  return {
    ok: true,
    db: deepClone(candidateDb),
    savedCount: validEntries.length,
  };
}

export function adminDeleteBoardExamPaper(id: string): AppDatabase {
  return deleteRecord('boardExams', (item) => item.id === id);
}

// ============================================================================
// CHECK RESULT SEARCH & ADMIN RESULT ENTRY
// ============================================================================

function normalizeRollToken(input: string): string {
  const ascii = toAsciiDigits(input).trim().toUpperCase();
  const stripped = ascii.replace(/^0+/, '');
  return stripped || ascii;
}

export function searchPublishedExamResult(query: {
  rollOrId: string;
  studentClass: string;
  examName: CheckResultExamName;
}): { ok: true; result: PublishedExamResult } | { ok: false; error: string } {
  const rawQuery = query.rollOrId.trim();
  if (!rawQuery) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে শিক্ষার্থীর রোল নম্বর বা স্টুডেন্ট আইডি লিখুন।',
    };
  }
  if (!query.studentClass) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে শ্রেণি (Class) নির্বাচন করুন।',
    };
  }

  const db = getData();
  const normalizedQueryUpper = toAsciiDigits(rawQuery).toUpperCase();
  const normalizedRoll = normalizeRollToken(rawQuery);

  const matched = db.publishedResults.find((item) => {
    if (item.studentClass !== query.studentClass) return false;
    if (item.examName !== query.examName) return false;

    const itemIdUpper = (item.studentId || '').trim().toUpperCase();
    const itemRollNorm = normalizeRollToken(item.rollNo);

    return (
      (itemIdUpper && itemIdUpper === normalizedQueryUpper) ||
      itemRollNorm === normalizedRoll ||
      (itemIdUpper && itemIdUpper.endsWith(`-${normalizedRoll}`))
    );
  });

  if (!matched) {
    return {
      ok: false,
      error: `${query.studentClass} শ্রেণির "${query.examName}" পরীক্ষায় রোল / আইডি "${rawQuery}"-এর কোনো ফলাফল পাওয়া যায়নি।`,
    };
  }

  return { ok: true, result: deepClone(matched) };
}

export function adminUpsertPublishedResult(input: {
  studentClass: string;
  examName: CheckResultExamName;
  rollNo: string;
  studentName?: string;
  examDate?: string;
  subjects: SubjectMarkEntry[];
  teacherRemarks?: string;
}): { ok: true; db: AppDatabase; result: PublishedExamResult } | { ok: false; error: string } {
  const cleanRoll = toAsciiDigits(input.rollNo).trim();
  if (!cleanRoll) {
    return { ok: false, error: 'অনুগ্রহ করে শিক্ষার্থীর Roll নম্বর দিন।' };
  }
  if (!input.studentClass) {
    return { ok: false, error: 'অনুগ্রহ করে Class নির্বাচন করুন।' };
  }

  const validSubjects = input.subjects.filter(
    (s) => s.subject.trim().length > 0 && Number(s.totalMarks) > 0
  );
  if (validSubjects.length === 0) {
    return {
      ok: false,
      error: 'অন্তত একটি বিষয়ের নাম ও প্রাপ্ত নম্বর সঠিকভাবে লিখুন।',
    };
  }

  const db = getData();
  const normRoll = normalizeRollToken(cleanRoll);

  // Match student profile if registered in db.students
  const matchedStudent = db.students.find((s) => {
    const sRollNorm = normalizeRollToken(s.rollNo);
    const sIdUpper = s.id.trim().toUpperCase();
    return (
      (sRollNorm === normRoll ||
        sIdUpper === cleanRoll.toUpperCase() ||
        sIdUpper.endsWith(`-${normRoll}`)) &&
      s.batch === input.studentClass
    );
  });

  const resolvedName =
    input.studentName?.trim() ||
    matchedStudent?.name ||
    `শিক্ষার্থী (রোল: ${cleanRoll})`;
  const resolvedRoll = matchedStudent
    ? toAsciiDigits(matchedStudent.rollNo)
    : cleanRoll;
  const nowLabel = formatBengaliDate(new Date());

  const existingIdx = db.publishedResults.findIndex(
    (item) =>
      item.studentClass === input.studentClass &&
      item.examName === input.examName &&
      normalizeRollToken(item.rollNo) === normalizeRollToken(resolvedRoll)
  );

  const computed = buildComputedResult({
    id:
      existingIdx >= 0
        ? db.publishedResults[existingIdx].id
        : `res-${Date.now()}-${normRoll}`,
    studentId: matchedStudent?.id,
    rollNo: resolvedRoll,
    studentName: resolvedName,
    studentClass: input.studentClass,
    examName: input.examName,
    examDate: input.examDate?.trim() || nowLabel,
    subjects: validSubjects,
    teacherRemarks:
      input.teacherRemarks?.trim() ||
      'সন্তোষজনক ফলাফল। নিয়মিত অনুশীলন চালিয়ে যাওয়ার পরামর্শ রইলো।',
    updatedAtLabel: nowLabel,
  });

  const nextResults =
    existingIdx >= 0
      ? db.publishedResults.map((r, i) => (i === existingIdx ? computed : r))
      : [computed, ...db.publishedResults];

  // Also sync summary exam progress to Student Profile if matched
  const nextStudents = matchedStudent
    ? db.students.map((s) => {
        if (s.id !== matchedStudent.id) return s;
        const summaryExamId = `pub-${computed.id}`;
        const summaryExam: ExamProgressRecord = {
          id: summaryExamId,
          examName: computed.examName,
          date: computed.examDate,
          subject: computed.subjects.map((sub) => sub.subject).join(', '),
          obtained: computed.totalObtained,
          total: computed.totalMaxMarks,
          highest: Math.max(computed.totalObtained, computed.totalMaxMarks),
          grade: computed.grade,
        };
        const restExams = s.exams.filter((ex) => ex.id !== summaryExamId);
        const updatedExams = [summaryExam, ...restExams];
        const avgPct =
          updatedExams.length > 0
            ? Math.round(
                updatedExams.reduce(
                  (acc, ex) =>
                    acc + (ex.total > 0 ? (ex.obtained / ex.total) * 100 : 0),
                  0
                ) / updatedExams.length
              )
            : s.examAvgScore;
        return {
          ...s,
          exams: updatedExams,
          examAvgScore: avgPct,
        };
      })
    : db.students;

  const saved = saveData({
    ...db,
    publishedResults: nextResults,
    students: nextStudents,
  });

  return { ok: true, db: saved, result: computed };
}

export function adminImportResultsCsv(input: {
  csvText: string;
  studentClass: string;
  examName: CheckResultExamName;
}): { ok: true; db: AppDatabase; importedCount: number } | { ok: false; error: string } {
  const lines = input.csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, error: 'CSV ফাইলটি খালি।' };
  }

  // Group rows by Roll so multiple subjects for one student merge into one Mark Sheet
  const grouped = new Map<
    string,
    {
      rollNo: string;
      studentName: string;
      subjects: SubjectMarkEntry[];
      remarks: string;
    }
  >();

  for (let i = 0; i < lines.length; i += 1) {
    const cols = lines[i]
      .split(',')
      .map((cell) => cell.replace(/^"|"$/g, '').trim());
    if (cols.length < 4) continue;

    const firstCellLower = cols[0].toLowerCase();
    if (
      i === 0 &&
      (firstCellLower.includes('roll') || firstCellLower.includes('রোল'))
    ) {
      continue; // Skip header row
    }

    const [rollRaw, nameRaw, subjectRaw, obtainedRaw, totalRaw, remarksRaw] =
      cols;
    const rollNo = toAsciiDigits(rollRaw).trim();
    const obtained = Number(toAsciiDigits(obtainedRaw));
    const total = Number(toAsciiDigits(totalRaw || '100')) || 100;

    if (!rollNo || !subjectRaw || !Number.isFinite(obtained)) continue;

    const key = normalizeRollToken(rollNo);
    const existing = grouped.get(key) ?? {
      rollNo,
      studentName: nameRaw || '',
      subjects: [],
      remarks: remarksRaw || '',
    };
    if (!existing.studentName && nameRaw) existing.studentName = nameRaw;
    if (!existing.remarks && remarksRaw) existing.remarks = remarksRaw;
    existing.subjects.push({
      subject: subjectRaw,
      obtainedMarks: obtained,
      totalMarks: total,
    });
    grouped.set(key, existing);
  }

  if (grouped.size === 0) {
    return {
      ok: false,
      error:
        'সঠিক ফরম্যাটের কোনো ফলাফল পাওয়া যায়নি। কলাম: Roll, StudentName, Subject, Obtained, Total, Remarks',
    };
  }

  let latestDb = getData();
  let importedCount = 0;
  for (const entry of grouped.values()) {
    const res = adminUpsertPublishedResult({
      studentClass: input.studentClass,
      examName: input.examName,
      rollNo: entry.rollNo,
      studentName: entry.studentName,
      subjects: entry.subjects,
      teacherRemarks: entry.remarks,
    });
    if (res.ok) {
      latestDb = res.db;
      importedCount += 1;
    }
  }

  return { ok: true, db: latestDb, importedCount };
}

export function adminDeletePublishedResult(id: string): AppDatabase {
  return deleteRecord('publishedResults', (item) => item.id === id);
}

// ============================================================================
// ONLINE MODEL TEST (SSC / HSC MCQ TESTS & ADMIN QUESTION BUILDER)
// ============================================================================

export function adminSaveOnlineModelTest(
  input: {
    title: string;
    level: ModelTestLevel;
    subject: ModelTestSubject;
    durationMinutes: number;
    questions: Array<{
      id?: string;
      question: string;
      options: [string, string, string, string];
      correctIndex: 0 | 1 | 2 | 3;
      explanation: string;
    }>;
  },
  editingId?: string | null
): { ok: true; db: AppDatabase; test: OnlineModelTestExam } | { ok: false; error: string } {
  const cleanTitle = input.title.trim();
  if (!cleanTitle) {
    return { ok: false, error: 'অনুগ্রহ করে মডেল টেস্টের শিরোনাম (Title) লিখুন।' };
  }

  const sanitizedQuestions: OnlineModelTestQuestion[] = [];
  for (let i = 0; i < input.questions.length; i += 1) {
    const q = input.questions[i];
    const stem = q.question.trim();
    const opts = q.options.map((opt) => opt.trim()) as [
      string,
      string,
      string,
      string,
    ];
    if (!stem) {
      return {
        ok: false,
        error: `প্রশ্ন #${i + 1}-এর প্রশ্নটি খালি রয়েছে।`,
      };
    }
    if (opts.some((opt) => !opt)) {
      return {
        ok: false,
        error: `প্রশ্ন #${i + 1}-এর ৪টি অপশন (A, B, C, D) সম্পূর্ণ পূরণ করুন।`,
      };
    }
    const correctIdx = ([0, 1, 2, 3].includes(q.correctIndex)
      ? q.correctIndex
      : 0) as 0 | 1 | 2 | 3;

    sanitizedQuestions.push({
      id: q.id?.trim() || `mcq-${Date.now()}-${i + 1}`,
      question: stem,
      options: opts,
      correctIndex: correctIdx,
      explanation:
        q.explanation.trim() ||
        `সঠিক উত্তর হলো অপশন ${['A', 'B', 'C', 'D'][correctIdx]} (${opts[correctIdx]})।`,
    });
  }

  if (sanitizedQuestions.length === 0) {
    return {
      ok: false,
      error: 'অন্তত ১টি সম্পূর্ণ MCQ প্রশ্ন যোগ করুন।',
    };
  }

  const duration = Math.max(1, Math.min(180, Math.round(Number(input.durationMinutes) || 5)));
  const test: OnlineModelTestExam = {
    id: editingId?.trim() || `omt-${Date.now()}`,
    title: cleanTitle,
    level: input.level,
    subject: input.subject,
    durationMinutes: duration,
    questions: sanitizedQuestions,
    createdAtLabel: formatBengaliDate(new Date()),
  };

  if (editingId) {
    const nextDb = updateRecord('onlineModelTests', (item) => item.id === editingId, test);
    return { ok: true, db: nextDb, test };
  }

  const nextDb = addRecord('onlineModelTests', test, 'start');
  return { ok: true, db: nextDb, test };
}

export function adminDeleteOnlineModelTest(id: string): AppDatabase {
  return deleteRecord('onlineModelTests', (item) => item.id === id);
}

// ============================================================================
// STUDENT PORTAL AUTHENTICATION, SEARCH & SECURE WATERMARK STAMP
// ============================================================================

export function findStudentByIdOrRoll(
  idOrRollInput: string,
  db: AppDatabase = getData()
): StudentProfile | null {
  const raw = idOrRollInput.trim();
  if (!raw) return null;

  const normalizedId = raw.toUpperCase();
  const normalizedRollAscii = toAsciiDigits(raw).replace(/^0+/, '') || toAsciiDigits(raw);

  const matchById = db.students.find(
    (s) => s.id.trim().toUpperCase() === normalizedId
  );
  if (matchById) return matchById;

  const matchByRoll = db.students.find((s) => {
    const sRollRaw = s.rollNo.trim();
    const sRollAscii = toAsciiDigits(sRollRaw).replace(/^0+/, '') || toAsciiDigits(sRollRaw);
    return (
      sRollRaw === raw ||
      sRollAscii.toLowerCase() === normalizedRollAscii.toLowerCase() ||
      s.id.trim().toUpperCase().endsWith(`-${normalizedRollAscii.toUpperCase()}`)
    );
  });

  return matchByRoll ?? null;
}

export function verifyStudentLocally(
  idOrRollInput: string,
  pinInput: string,
  options: { requirePin?: boolean } = {}
): {
  ok: true;
  student: StudentProfile;
  studentToken: string;
} | {
  ok: false;
  error: string;
} {
  const cleanedQuery = idOrRollInput.trim();
  const cleanedPin = pinInput.trim();

  if (!cleanedQuery) {
    return {
      ok: false,
      error: 'অনুগ্রহ করে স্টুডেন্ট আইডি বা রোল নম্বর লিখুন।',
    };
  }

  const db = getData();
  const matched = findStudentByIdOrRoll(cleanedQuery, db);

  if (!matched) {
    return {
      ok: false,
      error:
        'এই স্টুডেন্ট আইডি বা রোল নম্বর খুঁজে পাওয়া যায়নি। সঠিক তথ্য দিন অথবা নিচের ডেমো প্রোফাইল দেখুন।',
    };
  }

  if (options.requirePin) {
    if (!cleanedPin) {
      return {
        ok: false,
        error: 'অনুগ্রহ করে ৪ ডিজিটের পিন নম্বর লিখুন।',
      };
    }
    if (
      matched.pin !== cleanedPin &&
      toAsciiDigits(matched.pin) !== toAsciiDigits(cleanedPin)
    ) {
      return {
        ok: false,
        error:
          'স্টুডেন্ট আইডি ও পিন মেলেনি। সঠিক তথ্য দিন অথবা ডেমো প্রোফাইল নির্বাচন করুন।',
      };
    }
  } else if (
    cleanedPin &&
    matched.pin !== cleanedPin &&
    toAsciiDigits(matched.pin) !== toAsciiDigits(cleanedPin)
  ) {
    return {
      ok: false,
      error:
        'প্রদত্ত পিন নম্বরটি সঠিক নয়। সঠিক পিন দিন অথবা শুধু আইডি/রোল দিয়ে খুঁজতে পিন ঘর খালি রাখুন।',
    };
  }

  return {
    ok: true,
    student: matched,
    studentToken: `local-student-${matched.id}-${Date.now().toString(36)}`,
  };
}

export function createLocalWatermarkStamp(
  student: StudentProfile,
  resourceId: string
): SecureWatermarkStamp {
  const db = getData();
  const now = new Date();
  const codeBase = `${student.id}-${resourceId}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const verificationCode = `SECC-${fallbackDigestHex(codeBase).slice(0, 8).toUpperCase()}`;

  return {
    studentId: student.id,
    studentName: student.name,
    rollNo: student.rollNo,
    batch: student.batch,
    resourceId,
    issuedAtDisplay: formatBengaliDate(now),
    verificationCode,
    customText:
      db.watermarkSettings.customText || DEFAULT_WATERMARK_SETTINGS.customText,
    opacity: db.watermarkSettings.opacity ?? DEFAULT_WATERMARK_SETTINGS.opacity,
  };
}

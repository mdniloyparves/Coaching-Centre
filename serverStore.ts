import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_NOTICES } from './src/constants/noticesData.ts';
import { DEFAULT_TUITION_FEES } from './src/constants/feesData.ts';
import {
  countResourceRules,
  ensureMinimumTenRules,
  LECTURE_RESOURCES,
  type LectureResource,
} from './src/constants/resourcesData.ts';
import { MODEL_TESTS, type ModelTestItem } from './src/constants/scheduleData.ts';
import {
  DEFAULT_BATCH_CAPACITY,
  INITIAL_STUDENTS,
  type StudentProfile,
} from './src/constants/studentPortalData.ts';
import type {
  FeeTier,
  NoticeItem,
  PersistedAdmission,
  PublicRosterEntry,
  PublicSiteData,
  SmsAlertLog,
  SmsSettings,
  WatermarkSettings,
} from './src/types/coaching.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'coaching-store.json');

export interface AdminCredentialHash {
  salt: string;
  hash: string;
}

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

export interface CoachingStoreData {
  adminCredential: AdminCredentialHash | null;
  admissions: PersistedAdmission[];
  notices: NoticeItem[];
  modelTests: ModelTestItem[];
  students: StudentProfile[];
  resources: LectureResource[];
  tuitionFees: FeeTier[];
  watermarkSettings: WatermarkSettings;
  smsSettings: SmsSettings;
  smsLogs: SmsAlertLog[];
}

const DEFAULT_ADMISSIONS: PersistedAdmission[] = [
  {
    referenceId: 'SECC-2026-4812',
    studentName: 'সাজ্জাদ হোসেন',
    batch: 'HSC 1st Year',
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

function cloneDefaultStore(): CoachingStoreData {
  return {
    adminCredential: null,
    admissions: structuredClone(DEFAULT_ADMISSIONS),
    notices: structuredClone(DEFAULT_NOTICES),
    modelTests: structuredClone(MODEL_TESTS),
    students: structuredClone(INITIAL_STUDENTS),
    resources: structuredClone(LECTURE_RESOURCES),
    tuitionFees: structuredClone(DEFAULT_TUITION_FEES),
    watermarkSettings: structuredClone(DEFAULT_WATERMARK_SETTINGS),
    smsSettings: structuredClone(DEFAULT_SMS_SETTINGS),
    smsLogs: [],
  };
}

let memoryStore: CoachingStoreData | null = null;
let storeLockQueue: Promise<void> = Promise.resolve();

function ensureLoaded(): CoachingStoreData {
  if (memoryStore) {
    return memoryStore;
  }

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<CoachingStoreData>;
      const defaults = cloneDefaultStore();
      memoryStore = {
        adminCredential: parsed.adminCredential ?? null,
        admissions: Array.isArray(parsed.admissions)
          ? parsed.admissions
          : defaults.admissions,
        notices: Array.isArray(parsed.notices)
          ? parsed.notices
          : defaults.notices,
        modelTests: Array.isArray(parsed.modelTests)
          ? parsed.modelTests
          : defaults.modelTests,
        students: Array.isArray(parsed.students)
          ? parsed.students
          : defaults.students,
        resources: Array.isArray(parsed.resources)
          ? parsed.resources.map((res) => {
              if (countResourceRules(res) >= 10) {
                return res;
              }
              const upgradedSeed = LECTURE_RESOURCES.find((s) => s.id === res.id);
              if (upgradedSeed) {
                return {
                  ...res,
                  subtitle: upgradedSeed.subtitle,
                  summary: upgradedSeed.summary,
                  sections: structuredClone(upgradedSeed.sections),
                  examTip: upgradedSeed.examTip,
                };
              }
              return {
                ...res,
                sections: ensureMinimumTenRules(res.sections, res.category),
              };
            })
          : defaults.resources,
        tuitionFees: Array.isArray(parsed.tuitionFees)
          ? parsed.tuitionFees
          : defaults.tuitionFees,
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
          parsed.smsSettings &&
          typeof parsed.smsSettings.messageTemplate === 'string'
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
      return memoryStore;
    }
  } catch (err) {
    console.warn('Could not read existing store file, initializing defaults:', err);
  }

  memoryStore = cloneDefaultStore();
  saveStore(memoryStore);
  return memoryStore;
}

export function saveStore(nextStore: CoachingStoreData): void {
  const snapshot = structuredClone(nextStore);
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
    memoryStore = snapshot;
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) {
        fs.rmSync(tmpPath, { force: true });
      }
    } catch {
      // Ignore temp cleanup errors
    }
    throw err;
  }
}

export function withStoreLock<T>(operation: () => Promise<T> | T): Promise<T> {
  const run = storeLockQueue.then(() => operation());
  storeLockQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export function getStore(): CoachingStoreData {
  return ensureLoaded();
}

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

export function buildPublicRoster(
  store: Pick<CoachingStoreData, 'students' | 'admissions'>
): PublicRosterEntry[] {
  const roster: PublicRosterEntry[] = [];
  const seenIds = new Set<string>();

  for (const student of store.students) {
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
        student.batchTime?.trim() || resolveDefaultBatchTime(student.batch, studyMode),
      subjects: student.subjects,
    });
  }

  for (const adm of store.admissions) {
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

export function getPublicSiteData(): PublicSiteData {
  const store = ensureLoaded();
  return {
    notices: store.notices.map((n) => ({
      id: n.id,
      category: n.category,
      categoryLabel: n.categoryLabel,
      date: n.date,
      audience: n.audience,
      title: n.title,
      summary: n.summary,
      schedule: n.schedule,
    })),
    modelTests: store.modelTests.map((t) => ({
      id: t.id,
      date: t.date,
      time: t.time,
      batch: t.batch,
      subjectAndTopic: t.subjectAndTopic,
      marksAndFormat: t.marksAndFormat,
    })),
    resources: store.resources.map((r) => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      category: r.category,
      categoryLabel: r.categoryLabel,
      classLevel: r.classLevel,
      chapterTag: r.chapterTag,
      pagesLabel: r.pagesLabel,
      updatedLabel: r.updatedLabel,
      fileName: r.fileName,
      summary: r.summary,
      sections: structuredClone(r.sections),
      examTip: r.examTip,
    })),
    tuitionFees: store.tuitionFees.map((f) => ({
      id: f.id,
      category: f.category,
      categoryLabel: f.categoryLabel,
      title: f.title,
      batchType: f.batchType,
      monthlyFee: f.monthlyFee,
      subjects: f.subjects,
      targetBatch: f.targetBatch,
      includes: [...f.includes],
      ...(f.highlighted !== undefined ? { highlighted: f.highlighted } : {}),
      ...(f.note !== undefined ? { note: f.note } : {}),
    })),
    watermarkSettings: {
      customText: store.watermarkSettings.customText,
      opacity: store.watermarkSettings.opacity,
    },
    publicRoster: buildPublicRoster(store),
    batchCapacity: DEFAULT_BATCH_CAPACITY,
  };
}

import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildPublicRoster,
  DEFAULT_SMS_SETTINGS,
  getPublicSiteData,
  getStore,
  saveStore,
  withStoreLock,
  type CoachingStoreData,
} from './serverStore.ts';
import {
  ensureMinimumTenRules,
  type LectureResource,
  type ResourceCategory,
} from './src/constants/resourcesData.ts';
import type { ModelTestItem, ScheduleBatchFilter } from './src/constants/scheduleData.ts';
import type {
  ExamProgressRecord,
  StudentProfile,
} from './src/constants/studentPortalData.ts';
import {
  BATCH_OPTIONS,
  BATCH_TIME_OPTIONS,
  COURSE_OPTIONS,
  ONLINE_PAYMENT_METHODS,
  STUDY_MODE_OPTIONS,
  type BatchOption,
  type BatchTimeOption,
  type CourseOption,
  type OnlinePaymentMethod,
  type StudyModeOption,
} from './src/types/admission.ts';
import type {
  AdmissionSmsSummary,
  AdmissionStatus,
  NoticeCategory,
  NoticeItem,
  PersistedAdmission,
  SecureWatermarkStamp,
  SmsAlertLog,
  SmsDeliveryMode,
  SmsDeliveryStatus,
  SmsGatewayStatus,
} from './src/types/coaching.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

function hashScryptPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyScryptPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const computedHex = hashScryptPassword(password, salt);
  const a = Buffer.from(computedHex, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function verifyPlainSecretEqual(input: string, expected: string): boolean {
  const digestA = crypto.createHash('sha256').update(input).digest();
  const digestB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    return (
      payload.role === 'admin' &&
      typeof payload.exp === 'number' &&
      Date.now() < payload.exp
    );
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'অননুমোদিত প্রবেশ। অনুগ্রহ করে অ্যাডমিন লগইন করুন।' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'অ্যাডমিন সেশন মেয়াদোত্তীর্ণ বা অবৈধ। পুনরায় লগইন করুন।' });
    return;
  }
  next();
}

function createStudentToken(student: StudentProfile): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'student',
      studentId: student.id,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyStudentToken(token: string): { studentId: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { role?: string; studentId?: string; exp?: number };
    if (
      payload.role === 'student' &&
      typeof payload.studentId === 'string' &&
      payload.studentId.length > 0 &&
      typeof payload.exp === 'number' &&
      Date.now() < payload.exp
    ) {
      return { studentId: payload.studentId };
    }
    return null;
  } catch {
    return null;
  }
}

const INTRO_SCRIPT_TEXT =
  'স্বাগতম স্পেশাল ইংলিশ কোচিং সেন্টারে — শিক্ষা, প্রগতি ও সাফল্যের বিশ্বস্ত ঠিকানা। এইচএসসি প্রথম ও দ্বিতীয় বর্ষের আইসিটি ও ইংরেজি এবং ষষ্ঠ থেকে দশম শ্রেণির সকল বিষয়ে শতভাগ পাশের নিশ্চয়তা। প্রতি ব্যাচে মাত্র বিশ জন শিক্ষার্থী, নতুন ব্যাচ পহেলা জানুয়ারী। চতুর বাড়িয়া বাজার, শালিখা, মাগুরা। যোগাযোগ করুন: শূন্য এক পাঁচ সাত এক, দুই তিন ছয়, ছয় নয় সাত।';

function buildCoachingChatInstruction(): string {
  const store = getStore();
  const feeLines = store.tuitionFees
    .map((f) => `  - ${f.title}: ${f.monthlyFee} / মাস (${f.subjects})`)
    .join('\n');
  const testLines = store.modelTests
    .slice(0, 6)
    .map((t) => `  - ${t.batch}: ${t.date}, ${t.time} — ${t.subjectAndTopic}`)
    .join('\n');

  return `You are the friendly, accurate admission and batch counselor for "Special English Coaching Centre" (স্পেশাল ইংলিশ কোচিং সেন্টার) located at Chatur Baria Bazar, Shalikha, Magura (চতুর বাড়িয়া বাজার, শালিখা - মাগুরা).

Answer prospective students and parents concisely, warmly, and clearly. Always reply in natural Bengali unless the user writes in English (then reply in clear English). Keep answers brief (2-5 short sentences or crisp bullet points).

Official Coaching Centre Facts (DO NOT invent information outside these facts):
- Motto: শিক্ষা, প্রগতি ও সাফল্য
- Contact Phone & WhatsApp: 01571236697
- Address: চতুর বাড়িয়া বাজার, শালিখা - মাগুরা
- New Batch Start Date: ১লা জানুয়ারী (1st January)
- Maximum Seat Limit: প্রতি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী (Max 20 students per batch for personal attention)
- Pass Assurance: ১০০% পাশের নিশ্চয়তা এবং দুর্বল শিক্ষার্থীদের জন্য বিশেষ কেয়ার ও নিয়মিত মডেল টেস্ট।
- Scholarship / Discount: গরিব ও মেধাবী শিক্ষার্থীদের জন্য বিশেষ ছাড় রয়েছে।
- Programs & Subjects:
  1. HSC Academic Program (1st Year & 2nd Year): ICT (Information & Communication Technology) এবং English (1st & 2nd Paper)।
  2. School Academic Program (Class 6 to Class 10): সকল সাধারণ বিষয়, বিশেষ করে ইংরেজি ও গণিতে বিশেষ গুরুত্ব দেওয়া হয়। (গুরুত্বপূর্ণ: Science ও Commerce গ্রুপের বিষয়সমূহ পড়ানো হয় না।)
  3. Online Course (Live + Recorded Batch): সারা দেশের HSC (English & ICT) এবং Class 6–10 শিক্ষার্থীদের জন্য ঘরে বসে পূর্ণাঙ্গ অনলাইন কোর্স। সুবিধাসমূহ: সরাসরি লাইভ ক্লাস, প্রতিটি ক্লাসের HD রেকর্ডেড ভিডিও ব্যাকআপ, অধ্যায়ভিত্তিক ১০+ নিয়মসহ সুরক্ষিত PDF লেকচার শিট, এবং সাপ্তাহিক মডেল টেস্ট ও সলভ ক্লাস।
- Batch Schedule & Class Routine:
  - HSC 1st Year (সকাল ব্যাচ): শনি · সোম · বুধ, সকাল ৮:০০ – ৯:৩০ (English & ICT)
  - HSC 1st Year (বিকেল ব্যাচ): শনি · সোম · বুধ, বিকেল ৩:৩০ – ৫:০০ (ICT & English Grammar)
  - HSC 2nd Year (সকাল ব্যাচ): রবি · মঙ্গল · বৃহঃ, সকাল ৮:০০ – ৯:৩০ (ICT চূড়ান্ত প্রস্তুতি ও English)
  - Class 6–8: রবি থেকে বৃহঃ (সপ্তাহে ৫ দিন), বিকেল ৩:০০ – ৪:৩০ (সকল বিষয়)
  - Class 9–10: রবি থেকে বৃহঃ (সপ্তাহে ৫ দিন), বিকেল ৪:৪৫ – ৬:৩০ (সকল সাধারণ বিষয়)
  - Online Course ব্যাচ: অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০) অথবা সুবিধামতো রেকর্ডেড + সাপ্তাহিক লাইভ সলভ ক্লাস।
  - ভর্তি ফর্মে শিক্ষার্থীরা অফলাইন বা Online Course মাধ্যম এবং সকালের/বিকেলের/সন্ধ্যার বা অনলাইন ব্যাচ সময় নির্বাচন করতে পারে।
- Online Course bKash / Nagad Payment Steps:
  1. ভর্তি ফর্মে "Online Course" নির্বাচন করে শিক্ষার্থীর নাম, শ্রেণি, বিষয় ও মোবাইল নম্বর দিন।
  2. 01571236697 নম্বরে bKash বা Nagad (Send Money) করে রেফারেন্সে শিক্ষার্থীর নাম লিখুন।
  3. পেমেন্টের Transaction ID (TrxID) ফর্মে লিখুন অথবা কনফার্মেশন কার্ড থেকে সরাসরি WhatsApp-এ পাঠিয়ে ক্লাস লিংক ও স্টুডেন্ট পোর্টাল অ্যাক্সেস বুঝে নিন।
- Monthly Tuition Fees (মাসিক ফি — লেকচার শিট ও মডেল টেস্ট অন্তর্ভুক্ত):
${feeLines}
- Upcoming Model Tests:
${testLines}
- Admission Process:
  - পেজের "অনলাইন ভর্তি আবেদন" (#admission) ফর্মে শিক্ষার্থীর নাম, শ্রেণি/ব্যাচ, ক্লাসের মাধ্যম (অফলাইন বা Online Course), শিক্ষার্থীর মোবাইল নম্বর, অভিভাবকের ১১ ডিজিটের মোবাইল নম্বর, শিক্ষা প্রতিষ্ঠানের নাম, পছন্দের ব্যাচ সময় ও কোর্স অপশন দিয়ে সাবমিট করা যায়। সাবমিট করলে একটি রেফারেন্স কোডসহ কনফার্মেশন কার্ড পাওয়া যায় এবং সরাসরি WhatsApp-এ পাঠানো যায়।
  - যেকোনো জরুরি বা বিশেষ প্রয়োজনে সরাসরি 01571236697 নম্বরে কল বা WhatsApp করার পরামর্শ দিন।`;
}

let textAiClient: GoogleGenAI | null = null;
function getTextClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!textAiClient) {
    textAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return textAiClient;
}

let ttsAiClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!ttsAiClient) {
    ttsAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

function isValidWavBuffer(buf: Buffer): boolean {
  if (!Buffer.isBuffer(buf) || buf.length < 44) return false;
  if (buf.toString('ascii', 0, 4) !== 'RIFF') return false;
  if (buf.toString('ascii', 8, 12) !== 'WAVE') return false;

  let hasFmt = false;
  let hasData = false;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    const payloadStart = offset + 8;

    if (chunkId === 'fmt ') {
      if (chunkSize < 16 || payloadStart + 16 > buf.length) return false;
      const audioFormat = buf.readUInt16LE(payloadStart);
      const channels = buf.readUInt16LE(payloadStart + 2);
      const sampleRate = buf.readUInt32LE(payloadStart + 4);
      const byteRate = buf.readUInt32LE(payloadStart + 8);
      if (
        audioFormat < 1 ||
        channels < 1 ||
        channels > 8 ||
        sampleRate < 8000 ||
        sampleRate > 192000 ||
        byteRate <= 0
      ) {
        return false;
      }
      hasFmt = true;
    } else if (chunkId === 'data') {
      if (chunkSize <= 0 || payloadStart >= buf.length) return false;
      hasData = true;
    }

    const paddedSize = chunkSize + (chunkSize % 2);
    if (paddedSize < 0 || payloadStart + paddedSize > buf.length) {
      break;
    }
    offset = payloadStart + paddedSize;
  }

  return hasFmt && hasData;
}

function parsePcmMimeParams(mimeType: string): {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
} {
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const channelsMatch = /channels=(\d+)/i.exec(mimeType);
  const bitsMatch = /audio\/L(\d+)/i.exec(mimeType);

  const parsedRate = rateMatch ? Number(rateMatch[1]) : 24000;
  const sampleRate =
    Number.isFinite(parsedRate) && parsedRate >= 8000 && parsedRate <= 192000
      ? parsedRate
      : 24000;

  const parsedChannels = channelsMatch ? Number(channelsMatch[1]) : 1;
  const channels =
    Number.isFinite(parsedChannels) && parsedChannels >= 1 && parsedChannels <= 2
      ? parsedChannels
      : 1;

  const parsedBits = bitsMatch ? Number(bitsMatch[1]) : 16;
  const bitsPerSample =
    parsedBits === 8 || parsedBits === 16 || parsedBits === 24 || parsedBits === 32
      ? parsedBits
      : 16;

  return { sampleRate, channels, bitsPerSample };
}

function createWavFromPcm(
  pcm: Buffer,
  sampleRate = 24000,
  channels = 1,
  bitsPerSample = 16
): Buffer {
  const blockAlign = channels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0, 4, 'ascii');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8, 4, 'ascii');
  header.write('fmt ', 12, 4, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 4, 'ascii');
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

function normalizeAndVerifyWavAudio(
  rawBuffer: Buffer,
  mimeType = ''
): Buffer {
  if (!Buffer.isBuffer(rawBuffer) || rawBuffer.length === 0) {
    throw new Error('ভয়েস অডিও ডেটা খালি পাওয়া গেছে।');
  }

  if (isValidWavBuffer(rawBuffer)) {
    return rawBuffer;
  }

  const headAscii = rawBuffer.toString('ascii', 0, Math.min(4, rawBuffer.length));
  const isNonWavContainer =
    headAscii.startsWith('ID3') ||
    headAscii === 'OggS' ||
    headAscii === 'fLaC' ||
    (rawBuffer.length >= 2 &&
      rawBuffer[0] === 0xff &&
      (rawBuffer[1] & 0xe0) === 0xe0) ||
    (rawBuffer.length >= 8 && rawBuffer.toString('ascii', 4, 8) === 'ftyp');

  if (isNonWavContainer) {
    throw new Error('অসমর্থিত অডিও ফরম্যাট পাওয়া গেছে (সঠিক WAV ফরম্যাট প্রয়োজন)।');
  }

  if (!mimeType || /pcm|l16|audio\/raw/i.test(mimeType)) {
    const { sampleRate, channels, bitsPerSample } = parsePcmMimeParams(mimeType);
    const wrapped = createWavFromPcm(
      rawBuffer,
      sampleRate,
      channels,
      bitsPerSample
    );
    if (!isValidWavBuffer(wrapped)) {
      throw new Error('ভয়েস অডিও WAV হেডার তৈরি ও যাচাই করা যায়নি।');
    }
    return wrapped;
  }

  throw new Error('অবৈধ WAV অডিও হেডার পাওয়া গেছে।');
}

let cachedVoiceBase64: string | null = null;
let cachedVoiceBuffer: Buffer | null = null;
let inflightVoicePromise: Promise<{ base64: string; buffer: Buffer }> | null =
  null;

async function generateOrGetIntroVoice(): Promise<{
  base64: string;
  buffer: Buffer;
}> {
  if (cachedVoiceBase64 && cachedVoiceBuffer && isValidWavBuffer(cachedVoiceBuffer)) {
    return { base64: cachedVoiceBase64, buffer: cachedVoiceBuffer };
  }

  if (inflightVoicePromise) {
    return inflightVoicePromise;
  }

  inflightVoicePromise = (async () => {
    const ttsAi = getTtsClient();
    if (!ttsAi) {
      throw new Error(
        'GEMINI_API_KEY সেট করা নেই। অনুগ্রহ করে Settings > Secrets থেকে API Key যোগ করুন।'
      );
    }

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: INTRO_SCRIPT_TEXT,
              speechMetadata: {
                style:
                  'Warm, clear, inspiring Bangladeshi educator speaking naturally in Bengali',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Kore',
            },
          },
        },
      },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineData?.data;

    if (!base64Audio) {
      throw new Error('ভয়েস অডিও তৈরি করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }

    const rawBuffer = Buffer.from(base64Audio, 'base64');
    const wavBuffer = normalizeAndVerifyWavAudio(
      rawBuffer,
      inlineData?.mimeType || ''
    );
    const wavBase64 = wavBuffer.toString('base64');

    cachedVoiceBase64 = wavBase64;
    cachedVoiceBuffer = wavBuffer;
    return { base64: wavBase64, buffer: wavBuffer };
  })();

  try {
    return await inflightVoicePromise;
  } finally {
    inflightVoicePromise = null;
  }
}

interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

function cleanStr(val: unknown, maxLen = 500): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function clampPercent(val: unknown, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliDigits(val: number): string {
  return String(Math.round(val)).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
}

function computeExamDelta(
  exams: ExamProgressRecord[],
  fallback = 'নিয়মিত অগ্রগতি'
): string {
  if (exams.length >= 2) {
    const prev = exams[exams.length - 2];
    const latest = exams[exams.length - 1];
    const prevPct = (prev.obtained / Math.max(1, prev.total)) * 100;
    const latestPct = (latest.obtained / Math.max(1, latest.total)) * 100;
    const diff = Math.round(latestPct - prevPct);

    if (diff > 0) {
      return `+${toBengaliDigits(diff)} নম্বর উন্নতি`;
    }
    if (diff < 0) {
      return `-${toBengaliDigits(Math.abs(diff))} নম্বর কম`;
    }
    return 'অপরিবর্তিত স্কোর';
  }

  if (exams.length === 1) {
    const pct = clampPercent(
      (exams[0].obtained / Math.max(1, exams[0].total)) * 100,
      0
    );
    return `প্রথম মূল্যায়ন (${toBengaliDigits(pct)}%)`;
  }

  return fallback || 'পরীক্ষার তথ্য নেই';
}

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  message: string;
}

function createRateLimiter({
  windowMs,
  maxRequests,
  keyPrefix,
  message,
}: RateLimitOptions) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (buckets.size > 1000) {
      for (const [k, v] of buckets.entries()) {
        if (now >= v.resetAt) {
          buckets.delete(k);
        }
      }
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${clientIp}`;
    const current = buckets.get(key);

    if (!current || now >= current.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }

    current.count += 1;
    next();
  };
}

const VALID_NOTICE_CATEGORIES: NoticeCategory[] = ['urgent', 'exam', 'holiday'];
const VALID_EXAM_BATCHES: Exclude<ScheduleBatchFilter, 'all'>[] = [
  'HSC 1st Year',
  'HSC 2nd Year',
  'Class 6–8',
  'Class 9–10',
];
const VALID_RESOURCE_CATEGORIES: ResourceCategory[] = [
  'hsc-english',
  'hsc-ict',
  'school-english',
  'school-math',
];
const VALID_ADMISSION_STATUSES: AdmissionStatus[] = [
  'Pending',
  'Approved',
  'Contacted',
];

const NOTICE_CATEGORY_LABELS: Record<NoticeCategory, string> = {
  urgent: 'জরুরি আপডেট',
  exam: 'পরীক্ষার রুটিন',
  holiday: 'ছুটির বিজ্ঞপ্তি',
};

const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  'hsc-english': 'HSC English',
  'hsc-ict': 'HSC ICT',
  'school-english': 'School English',
  'school-math': 'School Math',
};

function getSmsGatewayStatus(): SmsGatewayStatus {
  const provider = cleanStr(process.env.SMS_PROVIDER, 30).toLowerCase();
  const apiKey = cleanStr(process.env.SMS_API_KEY, 200);
  const senderId = cleanStr(process.env.SMS_SENDER_ID, 40);
  const twilioSid = cleanStr(process.env.SMS_TWILIO_ACCOUNT_SID, 80);

  if (provider === 'bulksmsbd' && apiKey && senderId) {
    return { configured: true, providerLabel: 'BulkSMSBD Gateway' };
  }
  if (provider === 'greenweb' && apiKey) {
    return { configured: true, providerLabel: 'GreenWeb BD Gateway' };
  }
  if (provider === 'twilio' && twilioSid && apiKey && senderId) {
    return { configured: true, providerLabel: 'Twilio SMS Gateway' };
  }

  return {
    configured: false,
    providerLabel: 'Preview Mode (SMS Gateway Not Configured)',
  };
}

function normalizeBdSmsNumber(raw: string, e164 = false): string | null {
  const digits = raw.replace(/\D/g, '');
  let local11 = '';
  if (digits.length === 11 && digits.startsWith('01')) {
    local11 = digits;
  } else if (digits.length === 13 && digits.startsWith('8801')) {
    local11 = digits.slice(2);
  }
  if (!/^01[3-9]\d{8}$/.test(local11)) {
    return null;
  }
  return e164 ? `+88${local11}` : `88${local11}`;
}

function renderApprovalSmsMessage(
  template: string,
  admission: PersistedAdmission
): string {
  const studyModeText =
    admission.studyMode === 'Online Course'
      ? 'Online Course (Live + Recorded)'
      : 'Offline Campus Batch';

  return template
    .replaceAll('{studentName}', admission.studentName)
    .replaceAll('{referenceId}', admission.referenceId)
    .replaceAll('{batch}', admission.batch)
    .replaceAll('{courseOption}', admission.courseOption)
    .replaceAll('{batchTime}', admission.batchTime)
    .replaceAll('{studyMode}', studyModeText)
    .replaceAll('{institution}', admission.institution)
    .trim()
    .slice(0, 480);
}

async function dispatchApprovalSms(
  admission: PersistedAdmission,
  store: CoachingStoreData
): Promise<{
  log: SmsAlertLog;
  summary: AdmissionSmsSummary;
  nextStore: CoachingStoreData;
}> {
  const gateway = getSmsGatewayStatus();
  const rawRecipients = [admission.mobile];
  if (
    store.smsSettings.sendToGuardian &&
    admission.guardianMobile &&
    admission.guardianMobile !== admission.mobile
  ) {
    rawRecipients.push(admission.guardianMobile);
  }

  const uniqueRecipients = Array.from(new Set(rawRecipients.filter(Boolean)));
  const message = renderApprovalSmsMessage(
    store.smsSettings.messageTemplate || DEFAULT_SMS_SETTINGS.messageTemplate,
    admission
  );

  let mode: SmsDeliveryMode = 'preview';
  let status: SmsDeliveryStatus = 'Preview Logged';
  let errorDetail: string | undefined;

  const provider = cleanStr(process.env.SMS_PROVIDER, 30).toLowerCase();
  const apiKey = cleanStr(process.env.SMS_API_KEY, 200);
  const senderId = cleanStr(process.env.SMS_SENDER_ID, 40);
  const twilioSid = cleanStr(process.env.SMS_TWILIO_ACCOUNT_SID, 80);

  if (gateway.configured) {
    mode = 'gateway';
    try {
      if (provider === 'bulksmsbd') {
        const numbers = uniqueRecipients
          .map((n) => normalizeBdSmsNumber(n, false))
          .filter((n): n is string => Boolean(n));
        if (numbers.length === 0) {
          throw new Error('সঠিক বাংলাদেশি মোবাইল নম্বর পাওয়া যায়নি।');
        }
        const form = new URLSearchParams({
          api_key: apiKey,
          type: 'text',
          number: numbers.join(','),
          senderid: senderId,
          message,
        });
        const resp = await fetch('https://bulksmsbd.net/api/smsapi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
          signal: AbortSignal.timeout(8000),
        });
        const bodyText = await resp.text();
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        try {
          const parsed = JSON.parse(bodyText) as {
            response_code?: number;
            error_message?: string;
          };
          if (
            typeof parsed.response_code === 'number' &&
            parsed.response_code !== 202
          ) {
            throw new Error(parsed.error_message || `Code ${parsed.response_code}`);
          }
        } catch (jsonErr) {
          if (
            jsonErr instanceof Error &&
            !jsonErr.message.includes('Unexpected') &&
            !jsonErr.message.includes('JSON')
          ) {
            throw jsonErr;
          }
        }
        status = 'Sent';
      } else if (provider === 'greenweb') {
        const numbers = uniqueRecipients
          .map((n) => normalizeBdSmsNumber(n, false))
          .filter((n): n is string => Boolean(n));
        if (numbers.length === 0) {
          throw new Error('সঠিক বাংলাদেশি মোবাইল নম্বর পাওয়া যায়নি।');
        }
        const form = new URLSearchParams({
          token: apiKey,
          to: numbers.join(','),
          message,
        });
        const resp = await fetch('https://api.greenweb.com.bd/api.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
          signal: AbortSignal.timeout(8000),
        });
        const bodyText = await resp.text();
        if (!resp.ok || bodyText.toLowerCase().includes('error')) {
          throw new Error(bodyText.slice(0, 120) || `HTTP ${resp.status}`);
        }
        status = 'Sent';
      } else if (provider === 'twilio') {
        const numbers = uniqueRecipients
          .map((n) => normalizeBdSmsNumber(n, true))
          .filter((n): n is string => Boolean(n));
        if (numbers.length === 0) {
          throw new Error('সঠিক মোবাইল নম্বর পাওয়া যায়নি।');
        }
        const authBasic = Buffer.from(`${twilioSid}:${apiKey}`).toString('base64');
        const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(
          twilioSid
        )}/Messages.json`;
        for (const toNumber of numbers) {
          const form = new URLSearchParams({
            To: toNumber,
            From: senderId,
            Body: message,
          });
          const resp = await fetch(endpoint, {
            method: 'POST',
            headers: {
              Authorization: `Basic ${authBasic}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: form.toString(),
            signal: AbortSignal.timeout(8000),
          });
          if (!resp.ok) {
            throw new Error(`Twilio HTTP ${resp.status}`);
          }
        }
        status = 'Sent';
      }
    } catch (err) {
      status = 'Failed';
      errorDetail =
        err instanceof Error ? err.message.slice(0, 180) : 'SMS গেটওয়ে ত্রুটি';
    }
  }

  const now = new Date();
  const sentAtDisplay = now.toLocaleString('bn-BD', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const log: SmsAlertLog = {
    id: `sms-${Date.now()}-${crypto.randomInt(100, 999)}`,
    referenceId: admission.referenceId,
    studentName: admission.studentName,
    batch: admission.batch,
    recipients: uniqueRecipients,
    message,
    mode,
    status,
    providerLabel: gateway.providerLabel,
    ...(errorDetail ? { errorDetail } : {}),
    sentAtDisplay,
    createdAtIso: now.toISOString(),
  };

  const summary: AdmissionSmsSummary = {
    status,
    mode,
    sentAtDisplay,
    recipients: uniqueRecipients,
    message,
  };

  const nextAdmissions = store.admissions.map((item) =>
    item.referenceId === admission.referenceId
      ? { ...item, lastSmsAlert: summary }
      : item
  );
  const nextSmsLogs = [log, ...store.smsLogs].slice(0, 100);
  const nextStore: CoachingStoreData = {
    ...store,
    admissions: nextAdmissions,
    smsLogs: nextSmsLogs,
  };

  return { log, summary, nextStore };
}

async function startServer() {
  // Ensure initial store file is hydrated on boot
  getStore();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const adminLoginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    keyPrefix: 'admin-login',
    message:
      'অতিরিক্ত অ্যাডমিন লগইন চেষ্টার কারণে সাময়িকভাবে সীমাবদ্ধ করা হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন।',
  });

  const studentLoginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 20,
    keyPrefix: 'student-login',
    message:
      'অতিরিক্ত স্টুডেন্ট লগইন চেষ্টার কারণে সাময়িকভাবে সীমাবদ্ধ করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
  });

  // =========================================================================
  // PUBLIC SITE DATA & SUBMISSIONS
  // =========================================================================

  app.get('/api/site-data', (_req, res) => {
    res.json(getPublicSiteData());
  });

  app.post('/api/admissions', async (req, res) => {
    const studentName = cleanStr(req.body?.studentName, 120);
    const batch = cleanStr(req.body?.batch, 40) as BatchOption;
    const rawStudyMode = cleanStr(req.body?.studyMode, 30);
    const studyMode: StudyModeOption = STUDY_MODE_OPTIONS.includes(
      rawStudyMode as StudyModeOption
    )
      ? (rawStudyMode as StudyModeOption)
      : 'Offline Campus';
    const rawPaymentMethod = cleanStr(req.body?.paymentMethod, 30);
    const paymentMethod: OnlinePaymentMethod | undefined =
      studyMode === 'Online Course' &&
      ONLINE_PAYMENT_METHODS.includes(rawPaymentMethod as OnlinePaymentMethod)
        ? (rawPaymentMethod as OnlinePaymentMethod)
        : studyMode === 'Online Course'
          ? 'Pay Later'
          : undefined;
    const transactionId =
      studyMode === 'Online Course' && paymentMethod !== 'Pay Later'
        ? cleanStr(req.body?.transactionId, 50) || undefined
        : undefined;
    const mobile = cleanStr(req.body?.mobile, 20);
    const guardianMobile = cleanStr(req.body?.guardianMobile, 20);
    const batchTime = cleanStr(req.body?.batchTime, 80) as BatchTimeOption;
    const courseOption = cleanStr(req.body?.courseOption, 30) as CourseOption;
    const institution = cleanStr(req.body?.institution, 160);

    if (studentName.length < 2 || institution.length < 2) {
      res.status(400).json({ error: 'অনুগ্রহ করে শিক্ষার্থী ও প্রতিষ্ঠানের নাম সঠিকভাবে দিন।' });
      return;
    }
    if (!BATCH_OPTIONS.includes(batch)) {
      res.status(400).json({ error: 'সঠিক শ্রেণি বা ব্যাচ নির্বাচন করুন।' });
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(mobile) || !/^01[3-9]\d{8}$/.test(guardianMobile)) {
      res.status(400).json({ error: '১১ ডিজিটের সঠিক বাংলাদেশি মোবাইল নম্বর দিন।' });
      return;
    }
    if (!BATCH_TIME_OPTIONS.includes(batchTime)) {
      res.status(400).json({ error: 'সঠিক ব্যাচ সময় নির্বাচন করুন।' });
      return;
    }
    if (!COURSE_OPTIONS.includes(courseOption)) {
      res.status(400).json({ error: 'সঠিক কোর্স অপশন নির্বাচন করুন।' });
      return;
    }

    const randomCode = crypto.randomInt(1000, 9999);
    const referenceId = `SECC-${new Date().getFullYear()}-${randomCode}`;
    const submittedAt = new Date().toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const newAdmission: PersistedAdmission = {
      referenceId,
      studentName,
      batch,
      studyMode,
      ...(paymentMethod ? { paymentMethod } : {}),
      ...(transactionId ? { transactionId } : {}),
      mobile,
      guardianMobile,
      batchTime,
      courseOption,
      institution,
      submittedAt,
      createdAtIso: new Date().toISOString(),
      status: 'Pending',
    };

    await withStoreLock(() => {
      const store = getStore();
      saveStore({
        ...store,
        admissions: [newAdmission, ...store.admissions],
      });
    });

    res.status(201).json({ admission: newAdmission });
  });

  app.post('/api/student-portal/login', studentLoginLimiter, (req, res) => {
    const studentId = cleanStr(req.body?.studentId, 40).toUpperCase();
    const pin = cleanStr(req.body?.pin, 20);

    if (!studentId || !pin) {
      res.status(400).json({ error: 'স্টুডেন্ট আইডি ও পিন নম্বর প্রদান করুন।' });
      return;
    }

    const store = getStore();
    const matched = store.students.find(
      (s) => s.id.toUpperCase() === studentId && s.pin === pin
    );

    if (!matched) {
      res.status(401).json({
        error:
          'সঠিক স্টুডেন্ট আইডি ও পিন দিন অথবা নিচের ডেমো প্রোফাইলগুলোর যেকোনো একটি নির্বাচন করুন।',
      });
      return;
    }

    res.json({
      student: matched,
      studentToken: createStudentToken(matched),
    });
  });

  app.post('/api/resources/watermark-stamp', (req, res) => {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'সুরক্ষিত ওয়াটারমার্কসহ PDF ডাউনলোড করতে অনুগ্রহ করে শিক্ষার্থী আইডি ও পিন দিয়ে যাচাই করুন।',
      });
      return;
    }

    const token = authHeader.slice(7).trim();
    const verified = verifyStudentToken(token);
    if (!verified) {
      res.status(401).json({
        error: 'শিক্ষার্থী যাচাই সেশন মেয়াদোত্তীর্ণ হয়েছে। পুনরায় আইডি ও পিন দিন।',
      });
      return;
    }

    const resourceId = cleanStr(req.body?.resourceId, 80);
    if (!resourceId) {
      res.status(400).json({ error: 'লেকচার শিট শনাক্ত করা যায়নি।' });
      return;
    }

    const store = getStore();
    const student = store.students.find(
      (s) => s.id.toUpperCase() === verified.studentId.toUpperCase()
    );
    if (!student) {
      res.status(404).json({ error: 'শিক্ষার্থী প্রোফাইল খুঁজে পাওয়া যায়নি।' });
      return;
    }

    const resource = store.resources.find((r) => r.id === resourceId);
    if (!resource) {
      res.status(404).json({ error: 'নির্বাচিত লেকচার শিটটি খুঁজে পাওয়া যায়নি।' });
      return;
    }

    const issuedAt = new Date();
    const issuedAtIso = issuedAt.toISOString();
    const issuedAtDisplay = issuedAt.toLocaleDateString('bn-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const sigHex = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(`${student.id}|${student.rollNo}|${resource.id}|${issuedAtIso}`)
      .digest('hex')
      .slice(0, 8)
      .toUpperCase();

    const stamp: SecureWatermarkStamp = {
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo,
      batch: student.batch,
      resourceId: resource.id,
      issuedAtDisplay,
      verificationCode: `SECC-WM-${sigHex}`,
      customText:
        store.watermarkSettings.customText ||
        'SPECIAL ENGLISH COACHING CENTRE',
      opacity: store.watermarkSettings.opacity,
    };

    res.json({ stamp });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION (First-Run Setup + Password Login)
  // =========================================================================

  app.get('/api/admin/auth-status', (_req, res) => {
    const envPass = getEnvAdminPassword();
    const store = getStore();
    const needsSetup = !envPass && !store.adminCredential;
    res.json({
      needsSetup,
      usingEnvPassword: Boolean(envPass),
    });
  });

  app.post('/api/admin/setup', adminLoginLimiter, async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'নিরাপদ অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
      });
      return;
    }

    const token = await withStoreLock(() => {
      const envPass = getEnvAdminPassword();
      const store = getStore();

      if (envPass || store.adminCredential) {
        return null;
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashScryptPassword(password, salt);

      saveStore({
        ...store,
        adminCredential: { salt, hash },
      });

      return createAdminToken();
    });

    if (!token) {
      res.status(409).json({
        error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যে নির্ধারিত রয়েছে। লগইন ফর্ম ব্যবহার করুন।',
      });
      return;
    }

    res.status(201).json({ token });
  });

  app.post('/api/admin/login', adminLoginLimiter, (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'অনুগ্রহ করে অ্যাডমিন পাসওয়ার্ড লিখুন।' });
      return;
    }

    const envPass = getEnvAdminPassword();
    const store = getStore();

    if (envPass) {
      if (!verifyPlainSecretEqual(password, envPass)) {
        res.status(401).json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড। আবার চেষ্টা করুন।' });
        return;
      }
      res.json({ token: createAdminToken() });
      return;
    }

    if (!store.adminCredential) {
      res.status(400).json({
        error: 'প্রথমে অ্যাডমিন পাসওয়ার্ড সেটআপ সম্পন্ন করুন।',
      });
      return;
    }

    const ok = verifyScryptPassword(
      password,
      store.adminCredential.salt,
      store.adminCredential.hash
    );
    if (!ok) {
      res.status(401).json({ error: 'ভুল অ্যাডমিন পাসওয়ার্ড। আবার চেষ্টা করুন।' });
      return;
    }

    res.json({ token: createAdminToken() });
  });

  // =========================================================================
  // PROTECTED ADMIN CRUD ROUTES
  // =========================================================================

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const store = getStore();
    res.json({
      admissions: store.admissions,
      notices: store.notices,
      modelTests: store.modelTests,
      students: store.students,
      publicRoster: buildPublicRoster(store),
      resources: store.resources,
      tuitionFees: store.tuitionFees,
      watermarkSettings: store.watermarkSettings,
      smsSettings: store.smsSettings,
      smsLogs: store.smsLogs,
      smsGatewayStatus: getSmsGatewayStatus(),
    });
  });

  // 1. Admissions management & Automated SMS Alerts
  app.patch('/api/admin/admissions/:referenceId', requireAdmin, async (req, res) => {
    const refId = cleanStr(req.params.referenceId, 60);
    const status = cleanStr(req.body?.status, 30) as AdmissionStatus;
    if (!VALID_ADMISSION_STATUSES.includes(status)) {
      res.status(400).json({ error: 'অবৈধ স্ট্যাটাস নির্বাচন করা হয়েছে।' });
      return;
    }

    const result = await withStoreLock(async () => {
      const store = getStore();
      const idx = store.admissions.findIndex((a) => a.referenceId === refId);
      if (idx === -1) {
        return null;
      }

      const previousStatus = store.admissions[idx].status;
      let updatedAdmission: PersistedAdmission = {
        ...store.admissions[idx],
        status,
      };
      let nextAdmissions = [...store.admissions];
      nextAdmissions[idx] = updatedAdmission;
      let nextStudents = [...store.students];

      const refIdUpper = updatedAdmission.referenceId.trim().toUpperCase();
      if (status === 'Approved' && previousStatus !== 'Approved') {
        const alreadyEnrolled = nextStudents.some(
          (s) => s.id.trim().toUpperCase() === refIdUpper
        );
        if (!alreadyEnrolled) {
          const studyMode: StudyModeOption =
            updatedAdmission.studyMode === 'Online Course'
              ? 'Online Course'
              : 'Offline Campus';
          const courseLabel =
            updatedAdmission.courseOption === 'Combo'
              ? 'ICT ও English'
              : updatedAdmission.courseOption;
          const subjects =
            studyMode === 'Online Course'
              ? `${courseLabel} (Online)`
              : courseLabel;
          const autoStudent: StudentProfile = {
            id: updatedAdmission.referenceId,
            pin: String(crypto.randomInt(1000, 9999)),
            name: updatedAdmission.studentName,
            batch: updatedAdmission.batch,
            studyMode,
            batchTime: updatedAdmission.batchTime,
            subjects,
            rollNo: updatedAdmission.referenceId.split('-').pop() || 'নতুন',
            guardianMobile: updatedAdmission.guardianMobile || updatedAdmission.mobile,
            attendancePercent: 100,
            classesAttended: 0,
            totalClasses: 20,
            assignmentAvgPercent: 0,
            examAvgScore: 0,
            examDelta: 'নতুন ভর্তি অনুমোদিত',
            attendanceLog: [],
            assignments: [],
            exams: [],
          };
          nextStudents = [autoStudent, ...nextStudents];
        }
      } else if (previousStatus === 'Approved' && status !== 'Approved') {
        nextStudents = nextStudents.filter(
          (s) =>
            !(
              s.id.trim().toUpperCase() === refIdUpper &&
              s.exams.length === 0 &&
              s.classesAttended === 0
            )
        );
      }

      let workingStore: CoachingStoreData = {
        ...store,
        admissions: nextAdmissions,
        students: nextStudents,
      };

      let smsAlertLog: SmsAlertLog | null = null;
      if (
        status === 'Approved' &&
        previousStatus !== 'Approved' &&
        workingStore.smsSettings.enabledOnApproval
      ) {
        const dispatched = await dispatchApprovalSms(updatedAdmission, workingStore);
        smsAlertLog = dispatched.log;
        workingStore = dispatched.nextStore;
        updatedAdmission = {
          ...updatedAdmission,
          lastSmsAlert: dispatched.summary,
        };
        nextAdmissions = workingStore.admissions;
      }

      saveStore(workingStore);
      return {
        admission: updatedAdmission,
        admissions: nextAdmissions,
        students: workingStore.students,
        publicRoster: buildPublicRoster(workingStore),
        smsAlertLog,
        smsLogs: workingStore.smsLogs,
      };
    });

    if (!result) {
      res.status(404).json({ error: 'আবেদনটি খুঁজে পাওয়া যায়নি।' });
      return;
    }

    res.json(result);
  });

  app.post(
    '/api/admin/admissions/:referenceId/send-sms',
    requireAdmin,
    async (req, res) => {
      const refId = cleanStr(req.params.referenceId, 60);

      const result = await withStoreLock(async () => {
        const store = getStore();
        const target = store.admissions.find((a) => a.referenceId === refId);
        if (!target) {
          return null;
        }

        const dispatched = await dispatchApprovalSms(target, store);
        saveStore(dispatched.nextStore);

        const updatedAdmission = dispatched.nextStore.admissions.find(
          (a) => a.referenceId === refId
        );

        return {
          admission: updatedAdmission,
          admissions: dispatched.nextStore.admissions,
          smsAlertLog: dispatched.log,
          smsLogs: dispatched.nextStore.smsLogs,
        };
      });

      if (!result) {
        res.status(404).json({ error: 'আবেদনটি খুঁজে পাওয়া যায়নি।' });
        return;
      }

      res.json(result);
    }
  );

  app.put('/api/admin/sms-settings', requireAdmin, async (req, res) => {
    const enabledOnApproval =
      typeof req.body?.enabledOnApproval === 'boolean'
        ? req.body.enabledOnApproval
        : true;
    const sendToGuardian =
      typeof req.body?.sendToGuardian === 'boolean'
        ? req.body.sendToGuardian
        : false;
    const messageTemplate = cleanStr(req.body?.messageTemplate, 420);

    if (messageTemplate.length < 10) {
      res.status(400).json({
        error: 'অনুগ্রহ করে কমপক্ষে ১০ অক্ষরের একটি বৈধ SMS বার্তা টেমপ্লেট লিখুন।',
      });
      return;
    }

    const smsSettings = {
      enabledOnApproval,
      sendToGuardian,
      messageTemplate,
    };

    await withStoreLock(() => {
      const store = getStore();
      saveStore({ ...store, smsSettings });
    });

    res.json({
      smsSettings,
      smsGatewayStatus: getSmsGatewayStatus(),
    });
  });

  app.delete('/api/admin/admissions/:referenceId', requireAdmin, async (req, res) => {
    const refId = cleanStr(req.params.referenceId, 60);
    const refIdUpper = refId.toUpperCase();
    const outcome = await withStoreLock(() => {
      const store = getStore();
      const filtered = store.admissions.filter((a) => a.referenceId !== refId);
      const nextStudents = store.students.filter(
        (s) =>
          !(
            s.id.trim().toUpperCase() === refIdUpper &&
            s.exams.length === 0 &&
            s.classesAttended === 0
          )
      );
      const nextStore: CoachingStoreData = {
        ...store,
        admissions: filtered,
        students: nextStudents,
      };
      saveStore(nextStore);
      return {
        admissions: filtered,
        students: nextStudents,
        publicRoster: buildPublicRoster(nextStore),
      };
    });
    res.json(outcome);
  });

  // 2a. Notice Board management
  app.post('/api/admin/notices', requireAdmin, async (req, res) => {
    const category = cleanStr(req.body?.category, 20) as NoticeCategory;
    const date = cleanStr(req.body?.date, 60);
    const audience = cleanStr(req.body?.audience, 80);
    const title = cleanStr(req.body?.title, 220);
    const summary = cleanStr(req.body?.summary, 800);
    const schedule = cleanStr(req.body?.schedule, 120);

    if (!VALID_NOTICE_CATEGORIES.includes(category) || !title || !summary) {
      res.status(400).json({ error: 'নোটিশের ধরন, শিরোনাম ও বিস্তারিত তথ্য পূরণ করুন।' });
      return;
    }

    const newNotice: NoticeItem = {
      id: `notice-${Date.now()}`,
      category,
      categoryLabel: NOTICE_CATEGORY_LABELS[category],
      date: date || new Date().toLocaleDateString('bn-BD'),
      audience: audience || 'সকল ব্যাচ',
      title,
      summary,
      schedule: schedule || 'অফিস সময় অনুযায়ী',
    };

    const nextNotices = await withStoreLock(() => {
      const store = getStore();
      const updated = [newNotice, ...store.notices];
      saveStore({ ...store, notices: updated });
      return updated;
    });
    res.status(201).json({ notices: nextNotices });
  });

  app.put('/api/admin/notices/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const category = cleanStr(req.body?.category, 20) as NoticeCategory;
    const date = cleanStr(req.body?.date, 60);
    const audience = cleanStr(req.body?.audience, 80);
    const title = cleanStr(req.body?.title, 220);
    const summary = cleanStr(req.body?.summary, 800);
    const schedule = cleanStr(req.body?.schedule, 120);

    if (!VALID_NOTICE_CATEGORIES.includes(category) || !title || !summary) {
      res.status(400).json({ error: 'নোটিশের ধরন, শিরোনাম ও বিস্তারিত তথ্য পূরণ করুন।' });
      return;
    }

    const nextNotices = await withStoreLock(() => {
      const store = getStore();
      const idx = store.notices.findIndex((n) => n.id === id);
      if (idx === -1) {
        return null;
      }

      const updated = [...store.notices];
      updated[idx] = {
        ...updated[idx],
        category,
        categoryLabel: NOTICE_CATEGORY_LABELS[category],
        date: date || updated[idx].date,
        audience: audience || updated[idx].audience,
        title,
        summary,
        schedule: schedule || updated[idx].schedule,
      };

      saveStore({ ...store, notices: updated });
      return updated;
    });

    if (!nextNotices) {
      res.status(404).json({ error: 'নোটিশটি খুঁজে পাওয়া যায়নি।' });
      return;
    }

    res.json({ notices: nextNotices });
  });

  app.delete('/api/admin/notices/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const nextNotices = await withStoreLock(() => {
      const store = getStore();
      const updated = store.notices.filter((n) => n.id !== id);
      saveStore({ ...store, notices: updated });
      return updated;
    });
    res.json({ notices: nextNotices });
  });

  // 2b. Exam Schedule (Model Tests) management
  app.post('/api/admin/exams', requireAdmin, async (req, res) => {
    const date = cleanStr(req.body?.date, 80);
    const time = cleanStr(req.body?.time, 80);
    const batch = cleanStr(req.body?.batch, 40) as Exclude<ScheduleBatchFilter, 'all'>;
    const subjectAndTopic = cleanStr(req.body?.subjectAndTopic, 200);
    const marksAndFormat = cleanStr(req.body?.marksAndFormat, 80);

    if (!VALID_EXAM_BATCHES.includes(batch) || !date || !time || !subjectAndTopic) {
      res.status(400).json({ error: 'তারিখ, সময়, ব্যাচ এবং পরীক্ষার বিষয় পূরণ করুন।' });
      return;
    }

    const newExam: ModelTestItem = {
      id: `mt-${Date.now()}`,
      date,
      time,
      batch,
      subjectAndTopic,
      marksAndFormat: marksAndFormat || '৫০ নম্বর (বোর্ড মান)',
    };

    const nextTests = await withStoreLock(() => {
      const store = getStore();
      const updated = [newExam, ...store.modelTests];
      saveStore({ ...store, modelTests: updated });
      return updated;
    });
    res.status(201).json({ modelTests: nextTests });
  });

  app.put('/api/admin/exams/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const date = cleanStr(req.body?.date, 80);
    const time = cleanStr(req.body?.time, 80);
    const batch = cleanStr(req.body?.batch, 40) as Exclude<ScheduleBatchFilter, 'all'>;
    const subjectAndTopic = cleanStr(req.body?.subjectAndTopic, 200);
    const marksAndFormat = cleanStr(req.body?.marksAndFormat, 80);

    if (!VALID_EXAM_BATCHES.includes(batch) || !date || !time || !subjectAndTopic) {
      res.status(400).json({ error: 'তারিখ, সময়, ব্যাচ এবং পরীক্ষার বিষয় পূরণ করুন।' });
      return;
    }

    const nextTests = await withStoreLock(() => {
      const store = getStore();
      const idx = store.modelTests.findIndex((t) => t.id === id);
      if (idx === -1) {
        return null;
      }

      const updated = [...store.modelTests];
      updated[idx] = {
        ...updated[idx],
        date,
        time,
        batch,
        subjectAndTopic,
        marksAndFormat: marksAndFormat || updated[idx].marksAndFormat,
      };
      saveStore({ ...store, modelTests: updated });
      return updated;
    });

    if (!nextTests) {
      res.status(404).json({ error: 'পরীক্ষার সূচি খুঁজে পাওয়া যায়নি।' });
      return;
    }

    res.json({ modelTests: nextTests });
  });

  app.delete('/api/admin/exams/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const nextTests = await withStoreLock(() => {
      const store = getStore();
      const updated = store.modelTests.filter((t) => t.id !== id);
      saveStore({ ...store, modelTests: updated });
      return updated;
    });
    res.json({ modelTests: nextTests });
  });

  // 3. Student Portal Records CRUD
  app.post('/api/admin/students', requireAdmin, async (req, res) => {
    const id = cleanStr(req.body?.id, 40).toUpperCase();
    const pin = cleanStr(req.body?.pin, 20);
    const name = cleanStr(req.body?.name, 120);
    const batch = cleanStr(req.body?.batch, 50);
    const rawStudyMode = cleanStr(req.body?.studyMode, 30);
    const studyMode: StudyModeOption = STUDY_MODE_OPTIONS.includes(
      rawStudyMode as StudyModeOption
    )
      ? (rawStudyMode as StudyModeOption)
      : 'Offline Campus';
    const batchTime =
      cleanStr(req.body?.batchTime, 100) ||
      (studyMode === 'Online Course'
        ? 'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)'
        : batch === 'HSC 1st Year'
          ? 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)'
          : 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)');
    const subjects = cleanStr(req.body?.subjects, 160) || 'ICT ও English';
    const rollNo = cleanStr(req.body?.rollNo, 20) || '১০১';
    const guardianMobile = cleanStr(req.body?.guardianMobile, 25) || '01571236697';

    const hasTotalClasses =
      req.body?.totalClasses !== undefined &&
      Number.isFinite(Number(req.body.totalClasses)) &&
      Number(req.body.totalClasses) >= 1;
    const hasClassesAttended =
      req.body?.classesAttended !== undefined &&
      Number.isFinite(Number(req.body.classesAttended));
    const hasAttendancePercent =
      req.body?.attendancePercent !== undefined &&
      Number.isFinite(Number(req.body.attendancePercent));

    const totalClasses = hasTotalClasses
      ? Math.max(1, Math.round(Number(req.body.totalClasses)))
      : 20;

    let classesAttended: number;
    let attendancePercent: number;

    if (hasClassesAttended) {
      classesAttended = Math.min(
        totalClasses,
        Math.max(0, Math.round(Number(req.body.classesAttended)))
      );
      attendancePercent = clampPercent(
        Math.round((classesAttended / totalClasses) * 100),
        0
      );
    } else if (hasAttendancePercent) {
      attendancePercent = clampPercent(req.body.attendancePercent, 90);
      classesAttended = Math.min(
        totalClasses,
        Math.max(0, Math.round((attendancePercent / 100) * totalClasses))
      );
    } else {
      attendancePercent = 90;
      classesAttended = Math.round((attendancePercent / 100) * totalClasses);
    }

    const assignmentAvgPercent = clampPercent(req.body?.assignmentAvgPercent, 85);
    const examsInput = Array.isArray(req.body?.exams) ? req.body.exams : [];

    if (!id || pin.length < 4 || name.length < 2 || !batch) {
      res.status(400).json({
        error: 'স্টুডেন্ট আইডি, নাম, ব্যাচ এবং কমপক্ষে ৪ ডিজিটের পিন প্রদান করুন।',
      });
      return;
    }

    const cleanExams: ExamProgressRecord[] = examsInput
      .filter((e: unknown): e is Record<string, unknown> => Boolean(e) && typeof e === 'object')
      .map((e: Record<string, unknown>, idx: number) => ({
        id: cleanStr(e.id, 40) || `ex-${Date.now()}-${idx}`,
        examName: cleanStr(e.examName, 100) || `মডেল টেস্ট ০${idx + 1}`,
        date: cleanStr(e.date, 60) || new Date().toLocaleDateString('bn-BD'),
        subject: cleanStr(e.subject, 80) || subjects,
        obtained: Math.max(0, Number(e.obtained) || 0),
        total: Math.max(1, Number(e.total) || 100),
        highest: Math.max(0, Number(e.highest) || 95),
        grade: cleanStr(e.grade, 10) || 'A+',
      }));

    const computedExamAvg =
      cleanExams.length > 0
        ? Math.round(
            cleanExams.reduce((acc, ex) => acc + (ex.obtained / ex.total) * 100, 0) /
              cleanExams.length
          )
        : clampPercent(req.body?.examAvgScore, 80);

    const providedDelta = cleanStr(req.body?.examDelta, 60);
    const resolvedExamDelta =
      providedDelta || computeExamDelta(cleanExams, 'নিয়মিত অগ্রগতি');

    const newStudent: StudentProfile = {
      id,
      pin,
      name,
      batch,
      studyMode,
      batchTime,
      subjects,
      rollNo,
      guardianMobile,
      attendancePercent,
      classesAttended,
      totalClasses,
      assignmentAvgPercent,
      examAvgScore: clampPercent(req.body?.examAvgScore ?? computedExamAvg, computedExamAvg),
      examDelta: resolvedExamDelta,
      attendanceLog: [
        {
          id: `att-${Date.now()}`,
          date: new Date().toLocaleDateString('bn-BD', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          day: 'আজ',
          subject: subjects,
          status: 'present',
          statusLabel: 'উপস্থিত',
        },
      ],
      assignments: [
        {
          id: `asg-${Date.now()}`,
          title: 'নিয়মিত লেকচার শিট অনুশীলন',
          subject: subjects,
          submittedDate: new Date().toLocaleDateString('bn-BD', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          score: Math.round((assignmentAvgPercent / 100) * 20),
          total: 20,
          grade: assignmentAvgPercent >= 80 ? 'A+' : 'A',
          remark: 'সন্তোষজনক অংশগ্রহণ',
        },
      ],
      exams: cleanExams,
    };

    const outcome = await withStoreLock(() => {
      const store = getStore();
      if (store.students.some((s) => s.id.toUpperCase() === id)) {
        return null;
      }
      const updated = [newStudent, ...store.students];
      const nextStore = { ...store, students: updated };
      saveStore(nextStore);
      return {
        students: updated,
        publicRoster: buildPublicRoster(nextStore),
      };
    });

    if (!outcome) {
      res.status(409).json({ error: 'এই স্টুডেন্ট আইডি ইতিমধ্যে ব্যবহৃত হয়েছে।' });
      return;
    }

    res.status(201).json(outcome);
  });

  app.put('/api/admin/students/:id', requireAdmin, async (req, res) => {
    const targetId = cleanStr(req.params.id, 40).toUpperCase();

    const outcome = await withStoreLock(() => {
      const store = getStore();
      const idx = store.students.findIndex((s) => s.id.toUpperCase() === targetId);
      if (idx === -1) {
        return { errorStatus: 404 as const, error: 'শিক্ষার্থী প্রোফাইল খুঁজে পাওয়া যায়নি।' };
      }

      const existing = store.students[idx];
      const nextId = cleanStr(req.body?.id, 40).toUpperCase() || existing.id;
      const pin = cleanStr(req.body?.pin, 20) || existing.pin;
      const name = cleanStr(req.body?.name, 120) || existing.name;
      const batch = cleanStr(req.body?.batch, 50) || existing.batch;
      const rawStudyMode = cleanStr(req.body?.studyMode, 30);
      const studyMode: StudyModeOption = STUDY_MODE_OPTIONS.includes(
        rawStudyMode as StudyModeOption
      )
        ? (rawStudyMode as StudyModeOption)
        : existing.studyMode || 'Offline Campus';
      const batchTime =
        cleanStr(req.body?.batchTime, 100) ||
        existing.batchTime ||
        'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)';
      const subjects = cleanStr(req.body?.subjects, 160) || existing.subjects;
      const rollNo = cleanStr(req.body?.rollNo, 20) || existing.rollNo;
      const guardianMobile = cleanStr(req.body?.guardianMobile, 25) || existing.guardianMobile;

      const rawTotalClasses =
        req.body?.totalClasses !== undefined && Number.isFinite(Number(req.body.totalClasses))
          ? Math.max(1, Math.round(Number(req.body.totalClasses)))
          : existing.totalClasses;
      const rawClassesAttended =
        req.body?.classesAttended !== undefined &&
        Number.isFinite(Number(req.body.classesAttended))
          ? Math.max(0, Math.round(Number(req.body.classesAttended)))
          : undefined;
      const rawAttendancePercent =
        req.body?.attendancePercent !== undefined &&
        Number.isFinite(Number(req.body.attendancePercent))
          ? clampPercent(req.body.attendancePercent, existing.attendancePercent)
          : undefined;

      const totalClassesChanged = rawTotalClasses !== existing.totalClasses;
      const classesAttendedChanged =
        rawClassesAttended !== undefined &&
        rawClassesAttended !== existing.classesAttended;
      const attendancePercentChanged =
        rawAttendancePercent !== undefined &&
        rawAttendancePercent !== existing.attendancePercent;

      const totalClasses = rawTotalClasses;
      let classesAttended: number;
      let attendancePercent: number;

      if (
        classesAttendedChanged ||
        totalClassesChanged ||
        (rawClassesAttended !== undefined && rawAttendancePercent === undefined)
      ) {
        classesAttended = Math.min(
          totalClasses,
          rawClassesAttended ?? existing.classesAttended
        );
        attendancePercent = clampPercent(
          Math.round((classesAttended / totalClasses) * 100),
          0
        );
      } else if (attendancePercentChanged && rawAttendancePercent !== undefined) {
        attendancePercent = rawAttendancePercent;
        classesAttended = Math.min(
          totalClasses,
          Math.max(0, Math.round((attendancePercent / 100) * totalClasses))
        );
      } else {
        classesAttended = Math.min(
          totalClasses,
          rawClassesAttended ?? existing.classesAttended
        );
        attendancePercent = existing.attendancePercent;
      }

      const assignmentAvgPercent = clampPercent(
        req.body?.assignmentAvgPercent,
        existing.assignmentAvgPercent
      );

      if (pin.length < 4) {
        return { errorStatus: 400 as const, error: 'পিন নম্বর কমপক্ষে ৪ ডিজিটের হতে হবে।' };
      }
      if (
        nextId !== existing.id.toUpperCase() &&
        store.students.some((s, sIdx) => sIdx !== idx && s.id.toUpperCase() === nextId)
      ) {
        return {
          errorStatus: 409 as const,
          error: 'এই স্টুডেন্ট আইডি অন্য শিক্ষার্থীর জন্য ব্যবহৃত হচ্ছে।',
        };
      }

      const examsProvided = Array.isArray(req.body?.exams);
      const cleanExams: ExamProgressRecord[] = examsProvided
        ? req.body.exams
            .filter((e: unknown): e is Record<string, unknown> => Boolean(e) && typeof e === 'object')
            .map((e: Record<string, unknown>, exIdx: number) => ({
              id: cleanStr(e.id, 40) || `ex-${Date.now()}-${exIdx}`,
              examName: cleanStr(e.examName, 100) || `মডেল টেস্ট ০${exIdx + 1}`,
              date: cleanStr(e.date, 60) || 'সম্প্রতি',
              subject: cleanStr(e.subject, 80) || subjects,
              obtained: Math.max(0, Number(e.obtained) || 0),
              total: Math.max(1, Number(e.total) || 100),
              highest: Math.max(0, Number(e.highest) || 95),
              grade: cleanStr(e.grade, 10) || 'A+',
            }))
        : existing.exams;

      const examsChanged =
        examsProvided && JSON.stringify(cleanExams) !== JSON.stringify(existing.exams);

      const computedExamAvg =
        cleanExams.length > 0
          ? Math.round(
              cleanExams.reduce((acc, ex) => acc + (ex.obtained / ex.total) * 100, 0) /
                cleanExams.length
            )
          : examsChanged
            ? 0
            : existing.examAvgScore;

      const providedDelta = cleanStr(req.body?.examDelta, 60);
      const customDeltaProvided =
        Boolean(providedDelta) && providedDelta !== existing.examDelta;

      const resolvedExamDelta =
        examsChanged && !customDeltaProvided
          ? computeExamDelta(
              cleanExams,
              cleanExams.length === 0 ? 'পরীক্ষার তথ্য নেই' : existing.examDelta
            )
          : providedDelta || existing.examDelta;

      const updatedStudent: StudentProfile = {
        ...existing,
        id: nextId,
        pin,
        name,
        batch,
        studyMode,
        batchTime,
        subjects,
        rollNo,
        guardianMobile,
        attendancePercent,
        classesAttended,
        totalClasses,
        assignmentAvgPercent,
        examAvgScore: clampPercent(
          req.body?.examAvgScore !== undefined ? req.body.examAvgScore : computedExamAvg,
          computedExamAvg
        ),
        examDelta: resolvedExamDelta,
        exams: cleanExams,
      };

      const nextStudents = [...store.students];
      nextStudents[idx] = updatedStudent;
      const nextStore = { ...store, students: nextStudents };
      saveStore(nextStore);
      return {
        students: nextStudents,
        publicRoster: buildPublicRoster(nextStore),
      };
    });

    if ('errorStatus' in outcome && typeof outcome.errorStatus === 'number') {
      res.status(outcome.errorStatus).json({ error: outcome.error });
      return;
    }

    res.json({
      students: outcome.students,
      publicRoster: outcome.publicRoster,
    });
  });

  app.delete('/api/admin/students/:id', requireAdmin, async (req, res) => {
    const targetId = cleanStr(req.params.id, 40).toUpperCase();
    const outcome = await withStoreLock(() => {
      const store = getStore();
      const updated = store.students.filter((s) => s.id.toUpperCase() !== targetId);
      const nextStore = { ...store, students: updated };
      saveStore(nextStore);
      return {
        students: updated,
        publicRoster: buildPublicRoster(nextStore),
      };
    });
    res.json(outcome);
  });

  // 4a. Lecture Sheets (Resources) management
  app.post('/api/admin/resources', requireAdmin, async (req, res) => {
    const category = cleanStr(req.body?.category, 30) as ResourceCategory;
    const title = cleanStr(req.body?.title, 180);
    const subtitle = cleanStr(req.body?.subtitle, 220);
    const classLevel = cleanStr(req.body?.classLevel, 80);
    const chapterTag = cleanStr(req.body?.chapterTag, 80);
    const pagesLabel = cleanStr(req.body?.pagesLabel, 40) || '১০ পৃষ্ঠা';
    const summary = cleanStr(req.body?.summary, 500);
    const examTip = cleanStr(req.body?.examTip, 400);
    const pointsRaw = Array.isArray(req.body?.points) ? req.body.points : [];
    const points = pointsRaw
      .map((p: unknown) => cleanStr(p, 300))
      .filter((p: string) => p.length > 0);

    if (!VALID_RESOURCE_CATEGORIES.includes(category) || !title || !summary) {
      res.status(400).json({ error: 'শিটের বিষয়, শিরোনাম এবং সারসংক্ষেপ পূরণ করুন।' });
      return;
    }

    const safeSlug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '') || `sheet_${Date.now()}`;

    const initialSections = [
      {
        heading: 'অধ্যায়ের মূল আলোচ্য নিয়ম ও সূত্রাবলি',
        points:
          points.length > 0
            ? points
            : ['বোর্ড পরীক্ষার সর্বাধিক কমন প্রশ্ন ও সমাধান কাঠামো।'],
      },
    ];

    const newSheet: LectureResource = {
      id: `sheet-${Date.now()}`,
      title,
      subtitle: subtitle || `${RESOURCE_CATEGORY_LABELS[category]} — স্পেশাল লেকচার শিট`,
      category,
      categoryLabel: RESOURCE_CATEGORY_LABELS[category],
      classLevel: classLevel || 'HSC / School',
      chapterTag: chapterTag || 'Special Sheet',
      pagesLabel,
      updatedLabel: 'ডিসেম্বর ২০২৬',
      fileName: `${safeSlug}.pdf`,
      summary,
      sections: ensureMinimumTenRules(initialSections, category),
      examTip:
        examTip || 'পরীক্ষায় পূর্ণ নম্বর পেতে প্রতিটি নিয়মের পাশে কমপক্ষে ২টি উদাহরণ অনুশীলন করুন।',
    };

    const nextResources = await withStoreLock(() => {
      const store = getStore();
      const updated = [newSheet, ...store.resources];
      saveStore({ ...store, resources: updated });
      return updated;
    });
    res.status(201).json({ resources: nextResources });
  });

  app.delete('/api/admin/resources/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const nextResources = await withStoreLock(() => {
      const store = getStore();
      const updated = store.resources.filter((r) => r.id !== id);
      saveStore({ ...store, resources: updated });
      return updated;
    });
    res.json({ resources: nextResources });
  });

  // 4b. Tuition Fees management
  app.put('/api/admin/fees/:id', requireAdmin, async (req, res) => {
    const id = cleanStr(req.params.id, 60);

    const nextFees = await withStoreLock(() => {
      const store = getStore();
      const idx = store.tuitionFees.findIndex((f) => f.id === id);
      if (idx === -1) {
        return null;
      }

      const existing = store.tuitionFees[idx];
      const title = cleanStr(req.body?.title, 120) || existing.title;
      const batchType = cleanStr(req.body?.batchType, 160) || existing.batchType;
      const monthlyFee = cleanStr(req.body?.monthlyFee, 40) || existing.monthlyFee;
      const subjects = cleanStr(req.body?.subjects, 160) || existing.subjects;
      const note =
        typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 200) : existing.note;
      const highlighted =
        typeof req.body?.highlighted === 'boolean'
          ? req.body.highlighted
          : existing.highlighted;
      const includes = Array.isArray(req.body?.includes)
        ? req.body.includes
            .map((item: unknown) => cleanStr(item, 180))
            .filter((item: string) => item.length > 0)
        : existing.includes;

      const updated = [...store.tuitionFees];
      updated[idx] = {
        ...existing,
        title,
        batchType,
        monthlyFee,
        subjects,
        highlighted,
        note: note || undefined,
        includes: includes.length > 0 ? includes : existing.includes,
      };

      saveStore({ ...store, tuitionFees: updated });
      return updated;
    });

    if (!nextFees) {
      res.status(404).json({ error: 'টিউশন ফি ক্যাটাগরি খুঁজে পাওয়া যায়নি।' });
      return;
    }

    res.json({ tuitionFees: nextFees });
  });

  // 4c. PDF Watermark Settings management
  app.put('/api/admin/watermark-settings', requireAdmin, async (req, res) => {
    const customText = cleanStr(req.body?.customText, 100);
    const rawOpacity = Number(req.body?.opacity);

    if (!customText || customText.length < 2) {
      res.status(400).json({ error: 'অনুগ্রহ করে সঠিক ওয়াটারমার্ক টেক্সট লিখুন।' });
      return;
    }
    if (!Number.isFinite(rawOpacity)) {
      res.status(400).json({ error: 'সঠিক ওয়াটারমার্ক স্বচ্ছতা (Opacity) নির্বাচন করুন।' });
      return;
    }

    const clampedOpacity = Number(
      Math.max(0.03, Math.min(0.4, rawOpacity)).toFixed(2)
    );
    const watermarkSettings = {
      customText,
      opacity: clampedOpacity,
    };

    await withStoreLock(() => {
      const store = getStore();
      saveStore({ ...store, watermarkSettings });
    });
    res.json({ watermarkSettings });
  });

  // =========================================================================
  // GEMINI CHAT & INTRO VOICEOVER ROUTES
  // =========================================================================

  app.post('/api/chat', async (req, res) => {
    try {
      const textAi = getTextClient();
      if (!textAi) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY সেট করা নেই। অনুগ্রহ করে Settings > Secrets থেকে API Key যোগ করুন।',
        });
        return;
      }

      const rawMessage =
        typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      if (!rawMessage) {
        res.status(400).json({ error: 'অনুগ্রহ করে আপনার প্রশ্নটি লিখুন।' });
        return;
      }
      if (rawMessage.length > 600) {
        res.status(400).json({
          error: 'প্রশ্নটি ৬০০ অক্ষরের মধ্যে সংক্ষিপ্ত করে লিখুন।',
        });
        return;
      }

      const rawHistory: ChatHistoryTurn[] = Array.isArray(req.body?.history)
        ? req.body.history
            .filter(
              (item: unknown): item is ChatHistoryTurn =>
                Boolean(item) &&
                typeof item === 'object' &&
                ((item as ChatHistoryTurn).role === 'user' ||
                  (item as ChatHistoryTurn).role === 'model') &&
                typeof (item as ChatHistoryTurn).text === 'string' &&
                (item as ChatHistoryTurn).text.trim().length > 0
            )
            .slice(-8)
        : [];

      const contents = [
        ...rawHistory.map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text.trim().slice(0, 800) }],
        })),
        {
          role: 'user' as const,
          parts: [{ text: rawMessage }],
        },
      ];

      const attempts: Array<{
        model: string;
        thinkingLevel?: ThinkingLevel;
        delayMs: number;
      }> = [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 600 },
        { model: 'gemini-3.5-flash-lite', delayMs: 400 },
      ];

      let reply = '';
      let lastError: unknown = null;
      const systemInstruction = buildCoachingChatInstruction();

      for (const attempt of attempts) {
        if (attempt.delayMs > 0) {
          await new Promise((r) => setTimeout(r, attempt.delayMs));
        }
        try {
          const response = await textAi.models.generateContent({
            model: attempt.model,
            contents,
            config: {
              systemInstruction,
              ...(attempt.thinkingLevel
                ? { thinkingConfig: { thinkingLevel: attempt.thinkingLevel } }
                : {}),
            },
          });
          const candidateText = response.text?.trim();
          if (candidateText) {
            reply = candidateText;
            break;
          }
        } catch (err) {
          lastError = err;
          const errStr = err instanceof Error ? err.message : String(err);
          const isTransient =
            errStr.includes('503') ||
            errStr.includes('UNAVAILABLE') ||
            errStr.includes('429') ||
            errStr.includes('RESOURCE_EXHAUSTED');
          if (!isTransient) {
            throw err;
          }
        }
      }

      if (!reply) {
        if (lastError) {
          throw lastError;
        }
        res.status(502).json({
          error: 'উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      res.json({ reply });
    } catch (error) {
      const raw =
        error instanceof Error
          ? error.message
          : 'উত্তর তৈরি করতে অপ্রত্যাশিত ত্রুটি হয়েছে।';
      if (raw.includes('GEMINI_API_KEY')) {
        res.status(503).json({ error: raw });
        return;
      }
      if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
        res.status(503).json({
          error:
            'সার্ভারে এই মুহূর্তে অতিরিক্ত চাপ রয়েছে। কিছুক্ষণ পর পুনরায় চেষ্টা করুন অথবা সরাসরি 01571236697 নম্বরে কল/WhatsApp করুন।',
        });
        return;
      }
      if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'অনুরোধের সীমা সাময়িকভাবে পূর্ণ হয়েছে। একটু পর আবার চেষ্টা করুন।',
        });
        return;
      }
      res.status(500).json({
        error: 'উত্তর তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      });
    }
  });

  app.get('/api/intro-voice.wav', async (req, res) => {
    try {
      const { buffer } = await generateOrGetIntroVoice();
      if (!isValidWavBuffer(buffer)) {
        res.status(500).json({ error: 'ভয়েস অডিও ফরম্যাট (WAV) যাচাই করা যায়নি।' });
        return;
      }

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600');

      const rangeHeader = req.headers.range;
      if (typeof rangeHeader === 'string' && rangeHeader.startsWith('bytes=')) {
        const [rawStart, rawEnd] = rangeHeader.slice(6).split('-');
        const start = rawStart ? Number(rawStart) : 0;
        const end = rawEnd ? Number(rawEnd) : buffer.length - 1;
        if (
          Number.isInteger(start) &&
          Number.isInteger(end) &&
          start >= 0 &&
          start <= end &&
          end < buffer.length
        ) {
          const chunk = buffer.subarray(start, end + 1);
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${buffer.length}`);
          res.setHeader('Content-Length', String(chunk.length));
          res.send(chunk);
          return;
        }
      }

      res.setHeader('Content-Length', String(buffer.length));
      res.send(buffer);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'ভয়েস জেনারেশনে অপ্রত্যাশিত ত্রুটি হয়েছে।';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/intro-voice', async (_req, res) => {
    try {
      const wasCached = Boolean(cachedVoiceBase64);
      const { base64 } = await generateOrGetIntroVoice();
      res.json({
        audioBase64: base64,
        mimeType: 'audio/wav',
        cached: wasCached,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'ভয়েস জেনারেশনে অপ্রত্যাশিত ত্রুটি হয়েছে।';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  app.use('/api/{*splat}', (_req, res) => {
    res.status(404).json({ error: 'API রুট খুঁজে পাওয়া যায়নি।' });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    if (fs.existsSync(distDir) && fs.existsSync(indexHtmlPath)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(indexHtmlPath, (err) => {
          if (err && !res.headersSent) {
            res
              .status(500)
              .type('text/plain; charset=utf-8')
              .send('Failed to serve application.');
          }
        });
      });
    } else {
      console.warn(
        `Production build directory missing (${indexHtmlPath}). Run "npm run build" before starting in production.`
      );
      app.get('/{*splat}', (_req, res) => {
        res
          .status(503)
          .type('text/plain; charset=utf-8')
          .send('Production build not found. Run "npm run build" first.');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

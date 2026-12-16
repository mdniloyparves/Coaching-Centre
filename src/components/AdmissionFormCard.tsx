import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  MessageCircle,
  Phone,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import {
  BATCH_OPTIONS,
  OFFLINE_BATCH_TIME_OPTIONS,
  ONLINE_BATCH_TIME_OPTIONS,
  ONLINE_PAYMENT_METHODS,
  ONLINE_PAYMENT_NUMBER,
  SUBJECT_BATCH_OPTIONS,
  type AdmissionSubmission,
  type BatchOption,
  type BatchTimeOption,
  type CourseOption,
  type OnlinePaymentMethod,
  type StudyModeOption,
  type SubjectBatchOption,
} from '../types/admission';
import { submitAdmissionLocally } from '../utils/appDb';

export interface AdmissionFormCardProps {
  preselectedBatch?: BatchOption | '';
  preselectedStudyMode?: StudyModeOption;
  selectionNonce?: number;
  compact?: boolean;
  onSuccessCloseModal?: () => void;
}

interface FormErrors {
  studentName?: string;
  batch?: string;
  selectedSubjects?: string;
  institution?: string;
  mobile?: string;
  address?: string;
  transactionId?: string;
}

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeMobileNumber(input: string): string {
  const converted = input
    .split('')
    .map((ch) => BENGALI_DIGITS[ch] ?? ch)
    .join('')
    .replace(/[\s\-()]/g, '');

  if (converted.startsWith('+880')) {
    return converted.slice(3);
  }
  if (converted.startsWith('880') && converted.length === 13) {
    return converted.slice(2);
  }
  return converted;
}

function getDefaultSubjectsForBatch(batchValue: BatchOption | ''): SubjectBatchOption[] {
  if (batchValue === 'HSC 1st Year' || batchValue === 'HSC 2nd Year') {
    return ['HSC English', 'HSC ICT'];
  }
  if (batchValue) {
    return ['All Subjects [Class 6-10]'];
  }
  return [];
}

export default function AdmissionFormCard({
  preselectedBatch = '',
  preselectedStudyMode = 'Offline Campus',
  selectionNonce = 0,
  compact = false,
}: AdmissionFormCardProps) {
  const [studentName, setStudentName] = useState('');
  const [studyMode, setStudyMode] = useState<StudyModeOption>(preselectedStudyMode);
  const [batch, setBatch] = useState<BatchOption | ''>(preselectedBatch);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectBatchOption[]>(() =>
    getDefaultSubjectsForBatch(preselectedBatch)
  );
  const [institution, setInstitution] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [batchTime, setBatchTime] = useState<BatchTimeOption>(
    preselectedStudyMode === 'Online Course'
      ? ONLINE_BATCH_TIME_OPTIONS[0]
      : OFFLINE_BATCH_TIME_OPTIONS[0]
  );
  const [paymentMethod, setPaymentMethod] = useState<OnlinePaymentMethod>('bKash');
  const [transactionId, setTransactionId] = useState('');
  const [copiedPaymentNumber, setCopiedPaymentNumber] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submission, setSubmission] = useState<AdmissionSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!selectionNonce && !preselectedBatch) return;

    if (preselectedBatch) {
      setBatch(preselectedBatch);
      setSelectedSubjects((prev) =>
        prev.length > 0 ? prev : getDefaultSubjectsForBatch(preselectedBatch)
      );
      setErrors((prev) => ({ ...prev, batch: undefined, selectedSubjects: undefined }));
    }
    if (preselectedStudyMode) {
      setStudyMode(preselectedStudyMode);
      if (preselectedStudyMode === 'Online Course') {
        setBatchTime(ONLINE_BATCH_TIME_OPTIONS[0]);
      } else {
        setBatchTime(OFFLINE_BATCH_TIME_OPTIONS[0]);
      }
    }
    setSubmission(null);
    setSubmitError('');
  }, [preselectedBatch, preselectedStudyMode, selectionNonce]);

  const handleStudyModeSwitch = (nextMode: StudyModeOption) => {
    setStudyMode(nextMode);
    setErrors((prev) => ({ ...prev, transactionId: undefined }));
    if (nextMode === 'Online Course') {
      if (
        OFFLINE_BATCH_TIME_OPTIONS.includes(
          batchTime as (typeof OFFLINE_BATCH_TIME_OPTIONS)[number]
        )
      ) {
        setBatchTime(ONLINE_BATCH_TIME_OPTIONS[0]);
      }
    } else if (
      ONLINE_BATCH_TIME_OPTIONS.includes(
        batchTime as (typeof ONLINE_BATCH_TIME_OPTIONS)[number]
      )
    ) {
      setBatchTime(OFFLINE_BATCH_TIME_OPTIONS[0]);
    }
  };

  const toggleSubject = (subject: SubjectBatchOption) => {
    setSelectedSubjects((prev) => {
      const next = prev.includes(subject)
        ? prev.filter((item) => item !== subject)
        : [...prev, subject];
      return next;
    });
    if (errors.selectedSubjects) {
      setErrors((prev) => ({ ...prev, selectedSubjects: undefined }));
    }
  };

  const handleCopyPaymentNumber = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(ONLINE_PAYMENT_NUMBER).catch(() => {});
    }
    setCopiedPaymentNumber(true);
    window.setTimeout(() => setCopiedPaymentNumber(false), 1800);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};

    if (!studentName.trim() || studentName.trim().length < 2) {
      nextErrors.studentName = 'অনুগ্রহ করে শিক্ষার্থীর পূর্ণ নাম লিখুন।';
    }

    if (!batch) {
      nextErrors.batch = 'অনুগ্রহ করে Class / Level নির্বাচন করুন।';
    }

    if (selectedSubjects.length === 0) {
      nextErrors.selectedSubjects =
        'অনুগ্রহ করে অন্তত একটি Subject / Batch নির্বাচন করুন।';
    }

    if (!institution.trim() || institution.trim().length < 2) {
      nextErrors.institution = 'অনুগ্রহ করে স্কুল বা কলেজের নাম লিখুন।';
    }

    const normalizedMobile = normalizeMobileNumber(mobile);
    if (!/^01[3-9]\d{8}$/.test(normalizedMobile)) {
      nextErrors.mobile =
        'সঠিক ১১ ডিজিটের Student / Guardian Mobile নম্বর দিন (যেমন: 01571236697)।';
    }

    if (!address.trim() || address.trim().length < 3) {
      nextErrors.address = 'অনুগ্রহ করে ঠিকানা (Address) লিখুন।';
    }

    if (
      studyMode === 'Online Course' &&
      paymentMethod !== 'Pay Later' &&
      transactionId.trim().length > 0 &&
      transactionId.trim().length < 4
    ) {
      nextErrors.transactionId =
        'সঠিক Transaction ID (কমপক্ষে ৪ অক্ষর) দিন অথবা খালি রেখে পরে WhatsApp-এ পাঠান।';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !validate() || !batch) {
      return;
    }

    const normalizedMobile = normalizeMobileNumber(mobile);
    const derivedCourseOption: CourseOption =
      selectedSubjects.length === 1 && selectedSubjects[0] === 'HSC ICT'
        ? 'ICT'
        : selectedSubjects.length === 1 &&
            (selectedSubjects[0] === 'HSC English' ||
              selectedSubjects[0] === 'English Special')
          ? 'English'
          : 'Combo';

    setIsSubmitting(true);
    setSubmitError('');

    const result = submitAdmissionLocally({
      studentName: studentName.trim(),
      batch,
      selectedSubjects,
      studyMode,
      paymentMethod: studyMode === 'Online Course' ? paymentMethod : undefined,
      transactionId:
        studyMode === 'Online Course' && paymentMethod !== 'Pay Later'
          ? transactionId.trim() || undefined
          : undefined,
      mobile: normalizedMobile,
      guardianMobile: normalizedMobile,
      address: address.trim(),
      batchTime,
      courseOption: derivedCourseOption,
      institution: institution.trim(),
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error);
      return;
    }

    setSubmission(result.submission);
  };

  const handleReset = () => {
    setSubmission(null);
    setStudentName('');
    setStudyMode(preselectedStudyMode || 'Offline Campus');
    setBatch(preselectedBatch || '');
    setSelectedSubjects(getDefaultSubjectsForBatch(preselectedBatch || ''));
    setInstitution('');
    setMobile('');
    setAddress('');
    setBatchTime(
      preselectedStudyMode === 'Online Course'
        ? ONLINE_BATCH_TIME_OPTIONS[0]
        : OFFLINE_BATCH_TIME_OPTIONS[0]
    );
    setPaymentMethod('bKash');
    setTransactionId('');
    setErrors({});
    setSubmitError('');
  };

  const whatsappShareUrl = submission
    ? `https://wa.me/8801571236697?text=${encodeURIComponent(
        [
          'আসসালামু আলাইকুম, আমি Special English Coaching Centre-এ ভর্তির আবেদন করেছি।',
          `রেফারেন্স কোড: ${submission.referenceId}`,
          `Student's Full Name: ${submission.studentName}`,
          `Class / Level: ${submission.batch}`,
          `Subjects / Batch: ${
            submission.selectedSubjects?.join(', ') || submission.courseOption
          }`,
          `School / College: ${submission.institution}`,
          `Mobile Number: ${submission.mobile}`,
          ...(submission.address ? [`Address: ${submission.address}`] : []),
          `Batch Time: ${submission.batchTime}`,
        ].join('\n')
      )}`
    : '#';

  const paymentMethodLabel = (method?: OnlinePaymentMethod) => {
    if (method === 'bKash') return 'bKash (Send Money)';
    if (method === 'Nagad') return 'Nagad (Send Money)';
    return 'পরে পেমেন্ট করবো';
  };

  return (
    <div
      className={
        compact
          ? ''
          : 'rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10'
      }
    >
      {/* Top Batch Capacity Note (Required by User Request) */}
      <div className="mb-6 flex items-start gap-2.5 rounded-[4px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-xs font-semibold text-[#F59E0B] sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Note: Maximum 20 students per batch. (প্রতি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী ভর্তি নেওয়া হয়)
        </span>
      </div>

      {submission ? (
        <div role="status" aria-live="polite" className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F59E0B] tabular-nums">
                <span>REF: {submission.referenceId}</span>
                <span aria-hidden="true" className="text-[#F4F4F5]/30">
                  ·
                </span>
                <span className="text-[#F4F4F5]/70">{submission.submittedAt}</span>
              </div>
              <h3 className="mt-1 text-xl font-bold text-[#F4F4F5] sm:text-2xl">
                আবেদন সফলভাবে জমা হয়েছে — নিবন্ধন কনফার্মেশন!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F4F4F5]/85">
                ধন্যবাদ,{' '}
                <span className="font-semibold text-[#F4F4F5]">
                  {submission.studentName}
                </span>
                ! আপনার অনলাইন ভর্তি আবেদন অ্যাডমিন ড্যাশবোর্ডে সংরক্ষিত হয়েছে। আসন নিশ্চিত করতে এবং যেকোনো তথ্যের জন্য কোচিং সেন্টারের নম্বরে যোগাযোগ করুন:{' '}
                <a
                  href={`tel:${ONLINE_PAYMENT_NUMBER}`}
                  className="font-mono font-bold text-[#F59E0B] underline tabular-nums"
                >
                  {ONLINE_PAYMENT_NUMBER}
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-emerald-400/35 bg-emerald-400/10 px-4 py-3 text-xs sm:text-sm">
            <span className="font-semibold text-emerald-200">
              Special English Coaching Centre হেল্পলাইন / যোগাযোগ:
            </span>
            <a
              href={`tel:${ONLINE_PAYMENT_NUMBER}`}
              className="inline-flex items-center gap-1.5 font-mono font-bold text-[#F59E0B] tabular-nums hover:underline"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{ONLINE_PAYMENT_NUMBER}</span>
            </a>
          </div>

          <dl className="grid grid-cols-1 gap-4 border-y border-[#F4F4F5]/12 py-5 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                Student&apos;s Full Name
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                {submission.studentName}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                Class / Level
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#F59E0B]">
                {submission.batch}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                Selected Subjects / Batch
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {(submission.selectedSubjects &&
                submission.selectedSubjects.length > 0
                  ? submission.selectedSubjects
                  : [submission.courseOption]
                ).map((sub) => (
                  <span
                    key={sub}
                    className="rounded-[2px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F59E0B]"
                  >
                    {sub}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                School / College Name
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                {submission.institution}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                Student / Guardian Mobile
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-[#F4F4F5] tabular-nums">
                {submission.mobile}
              </dd>
            </div>
            {submission.address && (
              <div className="sm:col-span-2">
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  Address
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.address}
                </dd>
              </div>
            )}

            {submission.studyMode === 'Online Course' && (
              <div className="rounded-[4px] border border-emerald-400/25 bg-[#111113] p-4 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-emerald-300">
                    bKash / Nagad পেমেন্ট তথ্য
                  </span>
                  <span className="font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                    Send Money: {ONLINE_PAYMENT_NUMBER}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#F4F4F5]/80">
                  <span>
                    মাধ্যম:{' '}
                    <strong className="text-[#F4F4F5]">
                      {paymentMethodLabel(submission.paymentMethod)}
                    </strong>
                  </span>
                  {submission.transactionId && (
                    <span>
                      TrxID:{' '}
                      <strong className="font-mono text-[#F59E0B]">
                        {submission.transactionId}
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            )}
          </dl>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#25D366] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp-এ নিশ্চিত করুন (01571236697)</span>
            </a>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F4F4F5]/12 bg-transparent px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>নতুন আবেদন করুন</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-6 border-b border-[#F4F4F5]/12 pb-4">
            <h3 className="text-xl font-bold text-[#F4F4F5]">
              Online Admission Form (অনলাইন ভর্তি ফর্ম)
            </h3>
            <p className="mt-1 text-sm text-[#F4F4F5]/65">
              সঠিক তথ্য দিয়ে নিচের ঘরগুলো পূরণ করে আপনার আসন সংরক্ষণ করুন।
            </p>
          </div>

          {/* Study Mode Segmented Control */}
          <div className="mb-5">
            <span className="mb-2 block text-sm font-semibold text-[#F4F4F5]">
              ক্লাসের মাধ্যম (Study Mode)
            </span>
            <div
              role="group"
              aria-label="ক্লাসের মাধ্যম নির্বাচন করুন"
              className="grid grid-cols-1 gap-2 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-1.5 sm:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => handleStudyModeSwitch('Offline Campus')}
                aria-pressed={studyMode === 'Offline Campus'}
                className={`min-h-[40px] rounded-[2px] px-3 py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
                  studyMode === 'Offline Campus'
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                Offline Campus Batch
              </button>
              <button
                type="button"
                onClick={() => handleStudyModeSwitch('Online Course')}
                aria-pressed={studyMode === 'Online Course'}
                className={`min-h-[40px] rounded-[2px] px-3 py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
                  studyMode === 'Online Course'
                    ? 'bg-emerald-400 text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                Online Course (Live + Recorded)
              </button>
            </div>
          </div>

          {/* 1. Student's Full Name */}
          <div className="mb-5">
            <label
              htmlFor={`admission-student-name-${compact ? 'modal' : 'page'}`}
              className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
            >
              1. Student&apos;s Full Name (শিক্ষার্থীর পূর্ণ নাম) *
            </label>
            <input
              id={`admission-student-name-${compact ? 'modal' : 'page'}`}
              name="studentName"
              type="text"
              required
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                if (errors.studentName) {
                  setErrors((prev) => ({ ...prev, studentName: undefined }));
                }
              }}
              placeholder="e.g. Tanvir Ahmed / তানভীর আহমেদ"
              aria-invalid={Boolean(errors.studentName)}
              className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                errors.studentName
                  ? 'border-red-500 focus:border-red-400'
                  : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
              }`}
            />
            {errors.studentName && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.studentName}</span>
              </p>
            )}
          </div>

          {/* 2. Class / Level Dropdown & Preferred Time */}
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`admission-class-level-${compact ? 'modal' : 'page'}`}
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                2. Class / Level *
              </label>
              <select
                id={`admission-class-level-${compact ? 'modal' : 'page'}`}
                name="batch"
                required
                value={batch}
                onChange={(e) => {
                  const nextBatch = e.target.value as BatchOption | '';
                  setBatch(nextBatch);
                  if (selectedSubjects.length === 0 && nextBatch) {
                    setSelectedSubjects(getDefaultSubjectsForBatch(nextBatch));
                  }
                  if (errors.batch) {
                    setErrors((prev) => ({ ...prev, batch: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.batch)}
                className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] focus:outline-none ${
                  errors.batch
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                }`}
              >
                <option value="">Select Class / Level</option>
                {BATCH_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {errors.batch && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.batch}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`admission-batch-time-${compact ? 'modal' : 'page'}`}
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                পছন্দের ব্যাচ সময় (Batch Time)
              </label>
              <select
                id={`admission-batch-time-${compact ? 'modal' : 'page'}`}
                name="batchTime"
                value={batchTime}
                onChange={(e) => setBatchTime(e.target.value as BatchTimeOption)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {studyMode === 'Online Course' ? (
                  <>
                    <optgroup label="অনলাইন ব্যাচ সময়সূচি">
                      {ONLINE_BATCH_TIME_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="অফলাইন ক্যাম্পাস সময়সূচি">
                      {OFFLINE_BATCH_TIME_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </optgroup>
                  </>
                ) : (
                  <>
                    <optgroup label="অফলাইন ক্যাম্পাস সময়সূচি">
                      {OFFLINE_BATCH_TIME_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="অনলাইন ব্যাচ সময়সূচি">
                      {ONLINE_BATCH_TIME_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </optgroup>
                  </>
                )}
              </select>
            </div>
          </div>

          {/* 3. Select Subjects / Batch (Checkboxes) */}
          <fieldset className="mb-5">
            <legend className="mb-2 block text-sm font-semibold text-[#F4F4F5]">
              3. Select Subjects / Batch *
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUBJECT_BATCH_OPTIONS.map((subject) => {
                const checked = selectedSubjects.includes(subject);
                return (
                  <label
                    key={subject}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[4px] border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      checked
                        ? 'border-[#F59E0B] bg-[#F59E0B]/12 text-[#F4F4F5]'
                        : 'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/75 hover:border-[#F4F4F5]/30'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSubject(subject)}
                      className="h-4 w-4 shrink-0 accent-[#F59E0B]"
                    />
                    <span className="font-mono text-xs font-bold sm:text-[13px]">
                      {subject}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.selectedSubjects && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.selectedSubjects}</span>
              </p>
            )}
          </fieldset>

          {/* 4. School / College Name & 5. Student / Guardian Mobile Number */}
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`admission-institution-${compact ? 'modal' : 'page'}`}
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                4. School / College Name *
              </label>
              <input
                id={`admission-institution-${compact ? 'modal' : 'page'}`}
                name="institution"
                type="text"
                required
                value={institution}
                onChange={(e) => {
                  setInstitution(e.target.value);
                  if (errors.institution) {
                    setErrors((prev) => ({ ...prev, institution: undefined }));
                  }
                }}
                placeholder="আপনার স্কুল বা কলেজের নাম"
                aria-invalid={Boolean(errors.institution)}
                className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                  errors.institution
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                }`}
              />
              {errors.institution && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.institution}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`admission-mobile-${compact ? 'modal' : 'page'}`}
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                5. Student / Guardian Mobile Number *
              </label>
              <input
                id={`admission-mobile-${compact ? 'modal' : 'page'}`}
                name="mobile"
                type="tel"
                inputMode="tel"
                required
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value);
                  if (errors.mobile) {
                    setErrors((prev) => ({ ...prev, mobile: undefined }));
                  }
                }}
                placeholder="01XXXXXXXXX"
                aria-invalid={Boolean(errors.mobile)}
                className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 tabular-nums focus:outline-none ${
                  errors.mobile
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                }`}
              />
              {errors.mobile && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.mobile}</span>
                </p>
              )}
            </div>
          </div>

          {/* 6. Address */}
          <div className="mb-5">
            <label
              htmlFor={`admission-address-${compact ? 'modal' : 'page'}`}
              className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
            >
              6. Address (ঠিকানা) *
            </label>
            <input
              id={`admission-address-${compact ? 'modal' : 'page'}`}
              name="address"
              type="text"
              required
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (errors.address) {
                  setErrors((prev) => ({ ...prev, address: undefined }));
                }
              }}
              placeholder="গ্রাম / বাজার, উপজেলা (যেমন: শালিখা), জেলা (মাগুরা)"
              aria-invalid={Boolean(errors.address)}
              className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                errors.address
                  ? 'border-red-500 focus:border-red-400'
                  : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
              }`}
            />
            {errors.address && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.address}</span>
              </p>
            )}
          </div>

          {/* Online Course bKash / Nagad Panel (when Online Course mode selected) */}
          {studyMode === 'Online Course' && (
            <div className="mb-5 space-y-3.5 rounded-[6px] border border-emerald-400/30 bg-[#111113] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/12 pb-2.5">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-emerald-300">
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>bKash / Nagad পেমেন্ট নির্দেশিকা</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPaymentNumber}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-1 font-mono text-[11px] font-bold text-[#F59E0B] hover:border-[#F59E0B] cursor-pointer"
                >
                  {copiedPaymentNumber ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      <span>কপি হয়েছে ({ONLINE_PAYMENT_NUMBER})</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>{ONLINE_PAYMENT_NUMBER} কপি</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]">
                    পেমেন্ট মাধ্যম
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => {
                      setPaymentMethod(e.target.value as OnlinePaymentMethod);
                      setErrors((prev) => ({ ...prev, transactionId: undefined }));
                    }}
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  >
                    {ONLINE_PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m === 'bKash'
                          ? 'bKash (Send Money)'
                          : m === 'Nagad'
                            ? 'Nagad (Send Money)'
                            : 'পরে যোগাযোগের পর পেমেন্ট করবো'}
                      </option>
                    ))}
                  </select>
                </div>

                {paymentMethod !== 'Pay Later' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]">
                      Transaction ID (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => {
                        setTransactionId(e.target.value);
                        if (errors.transactionId) {
                          setErrors((prev) => ({ ...prev, transactionId: undefined }));
                        }
                      }}
                      placeholder="যেমন: BKA8X92P10"
                      className={`w-full rounded-[4px] border bg-[#18181B] px-3 py-2 font-mono text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                        errors.transactionId
                          ? 'border-red-500 focus:border-red-400'
                          : 'border-[#F4F4F5]/15 focus:border-[#F59E0B]'
                      }`}
                    />
                  </div>
                )}
              </div>

              {errors.transactionId && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.transactionId}</span>
                </p>
              )}
            </div>
          )}

          {submitError && (
            <p
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-[4px] border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-6 py-4 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting
              ? 'আবেদন জমা হচ্ছে...'
              : 'Submit Admission Application (আবেদন জমা দিন)'}
          </button>
        </form>
      )}
    </div>
  );
}

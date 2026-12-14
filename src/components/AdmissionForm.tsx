import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Smartphone,
  Video,
} from 'lucide-react';
import {
  BATCH_OPTIONS,
  OFFLINE_BATCH_TIME_OPTIONS,
  ONLINE_BATCH_TIME_OPTIONS,
  ONLINE_PAYMENT_METHODS,
  ONLINE_PAYMENT_NUMBER,
  type AdmissionSubmission,
  type BatchOption,
  type BatchTimeOption,
  type CourseOption,
  type OnlinePaymentMethod,
  type StudyModeOption,
} from '../types/admission';

interface AdmissionFormProps {
  preselectedBatch: BatchOption | '';
  preselectedStudyMode?: StudyModeOption;
  selectionNonce?: number;
}

interface FormErrors {
  studentName?: string;
  batch?: string;
  mobile?: string;
  guardianMobile?: string;
  batchTime?: string;
  transactionId?: string;
  institution?: string;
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

export default function AdmissionForm({
  preselectedBatch,
  preselectedStudyMode = 'Offline Campus',
  selectionNonce = 0,
}: AdmissionFormProps) {
  const [studentName, setStudentName] = useState('');
  const [studyMode, setStudyMode] = useState<StudyModeOption>(preselectedStudyMode);
  const [batch, setBatch] = useState<BatchOption | ''>(preselectedBatch);
  const [mobile, setMobile] = useState('');
  const [guardianMobile, setGuardianMobile] = useState('');
  const [batchTime, setBatchTime] = useState<BatchTimeOption | ''>('');
  const defaultCourseOption: CourseOption = 'Combo';
  const [paymentMethod, setPaymentMethod] = useState<OnlinePaymentMethod>('bKash');
  const [transactionId, setTransactionId] = useState('');
  const [copiedPaymentNumber, setCopiedPaymentNumber] = useState(false);
  const [institution, setInstitution] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submission, setSubmission] = useState<AdmissionSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!selectionNonce && !preselectedBatch) return;

    if (preselectedBatch) {
      setBatch(preselectedBatch);
      setErrors((prev) => ({ ...prev, batch: undefined }));
    }
    if (preselectedStudyMode) {
      setStudyMode(preselectedStudyMode);
      if (preselectedStudyMode === 'Online Course') {
        setBatchTime(ONLINE_BATCH_TIME_OPTIONS[0]);
        setErrors((prev) => ({ ...prev, batchTime: undefined }));
      } else {
        setBatchTime((prev) =>
          ONLINE_BATCH_TIME_OPTIONS.includes(
            prev as (typeof ONLINE_BATCH_TIME_OPTIONS)[number]
          )
            ? ''
            : prev
        );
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
        !batchTime ||
        OFFLINE_BATCH_TIME_OPTIONS.includes(
          batchTime as (typeof OFFLINE_BATCH_TIME_OPTIONS)[number]
        )
      ) {
        setBatchTime(ONLINE_BATCH_TIME_OPTIONS[0]);
        setErrors((prev) => ({ ...prev, batchTime: undefined }));
      }
    } else if (
      ONLINE_BATCH_TIME_OPTIONS.includes(
        batchTime as (typeof ONLINE_BATCH_TIME_OPTIONS)[number]
      )
    ) {
      setBatchTime('');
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
      nextErrors.batch = 'অনুগ্রহ করে শ্রেণি বা ব্যাচ নির্বাচন করুন।';
    }

    const normalizedStudent = normalizeMobileNumber(mobile);
    if (!/^01[3-9]\d{8}$/.test(normalizedStudent)) {
      nextErrors.mobile = 'সঠিক ১১ ডিজিটের শিক্ষার্থীর মোবাইল নম্বর দিন (যেমন: 01571236697)।';
    }

    const normalizedGuardian = normalizeMobileNumber(guardianMobile);
    if (!/^01[3-9]\d{8}$/.test(normalizedGuardian)) {
      nextErrors.guardianMobile =
        'সঠিক ১১ ডিজিটের অভিভাবকের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।';
    }

    if (!batchTime) {
      nextErrors.batchTime = 'অনুগ্রহ করে পছন্দের ব্যাচ সময় নির্বাচন করুন।';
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

    if (!institution.trim() || institution.trim().length < 2) {
      nextErrors.institution = 'অনুগ্রহ করে স্কুল বা কলেজের নাম লিখুন।';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !validate() || !batch || !batchTime) {
      return;
    }

    const normalizedMobile = normalizeMobileNumber(mobile);
    const normalizedGuardianMobile = normalizeMobileNumber(guardianMobile);

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          batch,
          studyMode,
          paymentMethod: studyMode === 'Online Course' ? paymentMethod : undefined,
          transactionId:
            studyMode === 'Online Course' && paymentMethod !== 'Pay Later'
              ? transactionId.trim() || undefined
              : undefined,
          mobile: normalizedMobile,
          guardianMobile: normalizedGuardianMobile,
          batchTime,
          courseOption: defaultCourseOption,
          institution: institution.trim(),
        }),
      });

      const data = (await response.json()) as {
        admission?: AdmissionSubmission;
        error?: string;
      };

      if (!response.ok || !data.admission) {
        setSubmitError(
          data.error || 'আবেদন জমা দেওয়া সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
        );
        return;
      }

      setSubmission(data.admission);
    } catch {
      setSubmitError(
        'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmission(null);
    setStudentName('');
    setStudyMode(preselectedStudyMode || 'Offline Campus');
    setBatch(preselectedBatch || '');
    setMobile('');
    setGuardianMobile('');
    setBatchTime(
      preselectedStudyMode === 'Online Course' ? ONLINE_BATCH_TIME_OPTIONS[0] : ''
    );
    setPaymentMethod('bKash');
    setTransactionId('');
    setInstitution('');
    setErrors({});
    setSubmitError('');
  };

  const whatsappShareUrl = submission
    ? `https://wa.me/8801571236697?text=${encodeURIComponent(
        [
          'আসসালামু আলাইকুম, আমি Special English Coaching Centre-এ ভর্তির আবেদন করেছি।',
          `রেফারেন্স কোড: ${submission.referenceId}`,
          `ক্লাসের মাধ্যম: ${
            submission.studyMode === 'Online Course'
              ? 'Online Course (Live + Recorded)'
              : 'Offline Campus Batch'
          }`,
          `শিক্ষার্থীর নাম: ${submission.studentName}`,
          `শ্রেণি/ব্যাচ: ${submission.batch}`,
          `কোর্স অপশন: ${submission.courseOption}`,
          `পছন্দের ব্যাচ সময়: ${submission.batchTime}`,
          ...(submission.studyMode === 'Online Course'
            ? [
                `পেমেন্ট মাধ্যম: ${submission.paymentMethod || 'Pay Later'}`,
                ...(submission.transactionId
                  ? [`Transaction ID: ${submission.transactionId}`]
                  : []),
              ]
            : []),
          `শিক্ষার্থীর মোবাইল: ${submission.mobile}`,
          `অভিভাবকের মোবাইল: ${submission.guardianMobile}`,
          `শিক্ষা প্রতিষ্ঠান: ${submission.institution}`,
        ].join('\n')
      )}`
    : '#';

  const paymentMethodLabel = (method?: OnlinePaymentMethod) => {
    if (method === 'bKash') return 'bKash (Send Money)';
    if (method === 'Nagad') return 'Nagad (Send Money)';
    return 'পরে পেমেন্ট করবো';
  };

  return (
    <section
      id="admission"
      className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16"
    >
      {/* Left Info Column */}
      <div className="lg:col-span-5">
        <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
          Enrollment · অনলাইন নিবন্ধন
        </div>
        <h2
          className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
          style={{ textWrap: 'balance' }}
        >
          ১লা জানুয়ারীর নতুন ব্যাচে আপনার আসন নিশ্চিত করুন
        </h2>
        <p className="mt-4 text-base leading-[1.6] text-[#F4F4F5]/70">
          অফলাইন ক্যাম্পাস (সর্বোচ্চ ২০ জন প্রতি ব্যাচে) অথবা{' '}
          <strong className="font-semibold text-[#F4F4F5]">Online Course</strong>{' '}
          (লাইভ ক্লাস, রেকর্ডেড ভিডিও, PDF শিট ও সাপ্তাহিক মডেল টেস্ট)—যেকোনো মাধ্যমে
          ভর্তি হতে নিচের নিবন্ধন ফর্মটি পূরণ করুন।
        </p>

        <div className="mt-10 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] text-[#F59E0B]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">কোচিং ক্যাম্পাস</div>
              <div className="text-sm text-[#F4F4F5]/60">
                চতুর বাড়িয়া বাজার, শালিখা - মাগুরা
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-emerald-400/30 bg-[#18181B] text-emerald-400">
              <Video className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">
                Online Course (সারা দেশ)
              </div>
              <div className="text-sm text-[#F4F4F5]/60">
                লাইভ ক্লাস · রেকর্ডেড ভিডিও · PDF শিট · bKash / Nagad পেমেন্ট
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] text-[#F59E0B]">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">
                সরাসরি যোগাযোগ / bKash &amp; Nagad
              </div>
              <a
                href={`tel:${ONLINE_PAYMENT_NUMBER}`}
                className="font-mono text-sm text-[#F59E0B] tabular-nums hover:underline"
              >
                {ONLINE_PAYMENT_NUMBER}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10 lg:col-span-7">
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
                  নিবন্ধন কনফার্মেশন কার্ড — আবেদন গৃহীত হয়েছে!
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F4F4F5]/75">
                  ধন্যবাদ,{' '}
                  <span className="font-semibold text-[#F4F4F5]">
                    {submission.studentName}
                  </span>
                  । আপনার নির্ধারিত নম্বর ({submission.mobile}) ও অভিভাবকের নম্বরে (
                  {submission.guardianMobile}) শীঘ্রই যোগাযোগ করা হবে।
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-4 border-y border-[#F4F4F5]/12 py-5 sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  শিক্ষার্থীর নাম
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.studentName}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  ক্লাসের মাধ্যম
                </dt>
                <dd
                  className={`mt-1 text-sm font-semibold ${
                    submission.studyMode === 'Online Course'
                      ? 'text-emerald-300'
                      : 'text-[#F4F4F5]'
                  }`}
                >
                  {submission.studyMode === 'Online Course'
                    ? 'Online Course (Live + Recorded)'
                    : 'অফলাইন ক্যাম্পাস ব্যাচ'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  শ্রেণি / ব্যাচ
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F59E0B]">
                  {submission.batch}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  কোর্স অপশন
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.courseOption}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  পছন্দের ব্যাচ সময়
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.batchTime}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  শিক্ষা প্রতিষ্ঠান
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.institution}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  শিক্ষার্থীর মোবাইল নম্বর
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[#F4F4F5] tabular-nums">
                  {submission.mobile}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  অভিভাবকের মোবাইল নম্বর
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-[#F4F4F5] tabular-nums">
                  {submission.guardianMobile}
                </dd>
              </div>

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
                <span>WhatsApp-এ তথ্য পাঠিয়ে নিশ্চিত করুন</span>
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
            <div className="mb-8 border-b border-[#F4F4F5]/12 pb-4">
              <h3 className="text-xl font-bold text-[#F4F4F5]">শিক্ষার্থী নিবন্ধন ফর্ম</h3>
              <p className="mt-1 text-sm text-[#F4F4F5]/60">
                সঠিক তথ্য দিয়ে ঘরগুলো পূরণ করুন (বাংলাদেশি ১১ ডিজিটের মোবাইল নম্বর)।
              </p>
            </div>

            {/* Study Mode Segmented Control: Offline Campus vs Online Course */}
            <div className="mb-6">
              <span className="mb-2 block text-sm font-semibold text-[#F4F4F5]">
                ক্লাসের মাধ্যম *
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
                  className={`min-h-[42px] rounded-[2px] px-3 py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
                    studyMode === 'Offline Campus'
                      ? 'bg-[#F59E0B] text-[#111113]'
                      : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                  }`}
                >
                  অফলাইন ক্যাম্পাস ব্যাচ
                </button>
                <button
                  type="button"
                  onClick={() => handleStudyModeSwitch('Online Course')}
                  aria-pressed={studyMode === 'Online Course'}
                  className={`min-h-[42px] rounded-[2px] px-3 py-2 font-mono text-xs font-bold transition-colors cursor-pointer ${
                    studyMode === 'Online Course'
                      ? 'bg-emerald-400 text-[#111113]'
                      : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                  }`}
                >
                  Online Course (Live + Recorded)
                </button>
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="student-name"
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                শিক্ষার্থীর নাম *
              </label>
              <input
                id="student-name"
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
                placeholder="যেমন: তানভীর আহমেদ"
                aria-invalid={Boolean(errors.studentName)}
                className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                  errors.studentName
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                }`}
              />
              {errors.studentName && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.studentName}</span>
                </p>
              )}
            </div>

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="batch-select"
                  className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
                >
                  শ্রেণি / ব্যাচ *
                </label>
                <select
                  id="batch-select"
                  name="batch"
                  required
                  value={batch}
                  onChange={(e) => {
                    setBatch(e.target.value as BatchOption | '');
                    if (errors.batch) {
                      setErrors((prev) => ({ ...prev, batch: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.batch)}
                  className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] focus:outline-none ${
                    errors.batch
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                  }`}
                >
                  <option value="">নির্বাচন করুন</option>
                  {BATCH_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.batch && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.batch}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="batch-time-select"
                  className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
                >
                  পছন্দের ব্যাচ সময় *
                </label>
                <select
                  id="batch-time-select"
                  name="batchTime"
                  required
                  value={batchTime}
                  onChange={(e) => {
                    setBatchTime(e.target.value as BatchTimeOption | '');
                    if (errors.batchTime) {
                      setErrors((prev) => ({ ...prev, batchTime: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.batchTime)}
                  className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] focus:outline-none ${
                    errors.batchTime
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                  }`}
                >
                  <option value="">সময় নির্বাচন করুন</option>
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
                {errors.batchTime && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.batchTime}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Online Course Features & bKash/Nagad Payment Steps Panel */}
            {studyMode === 'Online Course' && (
              <div className="mb-6 space-y-4 rounded-[6px] border border-emerald-400/30 bg-[#111113] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/12 pb-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-emerald-300">
                    <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Online Course ও bKash / Nagad পেমেন্ট নির্দেশিকা</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#F59E0B]">
                    লাইভ + রেকর্ডেড + PDF শিট + সাপ্তাহিক টেস্ট
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#F59E0B]/30 bg-[#18181B] px-3.5 py-2.5">
                  <div className="text-xs text-[#F4F4F5]/85">
                    <span className="font-semibold text-[#F4F4F5]">
                      bKash / Nagad Personal (Send Money):
                    </span>{' '}
                    <span className="font-mono font-bold text-[#F59E0B] tabular-nums">
                      {ONLINE_PAYMENT_NUMBER}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPaymentNumber}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1 font-mono text-[11px] font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                  >
                    {copiedPaymentNumber ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>নম্বর কপি করুন</span>
                      </>
                    )}
                  </button>
                </div>

                <ol className="space-y-1.5 text-xs leading-relaxed text-[#F4F4F5]/75">
                  <li>
                    ১. <strong className="text-[#F4F4F5]">Send Money:</strong> উপরের{' '}
                    <span className="font-mono text-[#F59E0B]">{ONLINE_PAYMENT_NUMBER}</span>{' '}
                    নম্বরে মাসিক কোর্স ফি পাঠান (রেফারেন্সে আপনার নাম লিখুন)।
                  </li>
                  <li>
                    ২. <strong className="text-[#F4F4F5]">TrxID দিন:</strong> পেমেন্ট সম্পন্ন করে
                    নিচে মাধ্যম নির্বাচন করে Transaction ID দিন অথবা{' '}
                    <strong className="text-[#F4F4F5]">পরে পেমেন্ট</strong> বেছে নিন।
                  </li>
                </ol>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="payment-method-select"
                      className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
                    >
                      পেমেন্ট মাধ্যম
                    </label>
                    <select
                      id="payment-method-select"
                      value={paymentMethod}
                      onChange={(e) => {
                        setPaymentMethod(e.target.value as OnlinePaymentMethod);
                        setErrors((prev) => ({ ...prev, transactionId: undefined }));
                      }}
                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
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
                      <label
                        htmlFor="payment-trx-id"
                        className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
                      >
                        Transaction ID (TrxID — ঐচ্ছিক)
                      </label>
                      <input
                        id="payment-trx-id"
                        type="text"
                        value={transactionId}
                        onChange={(e) => {
                          setTransactionId(e.target.value);
                          if (errors.transactionId) {
                            setErrors((prev) => ({ ...prev, transactionId: undefined }));
                          }
                        }}
                        placeholder="যেমন: BKA8X92P10"
                        className={`w-full rounded-[4px] border bg-[#18181B] px-3 py-2.5 font-mono text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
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

            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="mobile-number"
                  className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
                >
                  শিক্ষার্থীর মোবাইল নম্বর *
                </label>
                <input
                  id="mobile-number"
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
                  className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 tabular-nums focus:outline-none ${
                    errors.mobile
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                  }`}
                />
                {errors.mobile && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.mobile}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="guardian-mobile-number"
                  className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
                >
                  অভিভাবকের মোবাইল নম্বর *
                </label>
                <input
                  id="guardian-mobile-number"
                  name="guardianMobile"
                  type="tel"
                  inputMode="tel"
                  required
                  value={guardianMobile}
                  onChange={(e) => {
                    setGuardianMobile(e.target.value);
                    if (errors.guardianMobile) {
                      setErrors((prev) => ({ ...prev, guardianMobile: undefined }));
                    }
                  }}
                  placeholder="01XXXXXXXXX"
                  aria-invalid={Boolean(errors.guardianMobile)}
                  className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 tabular-nums focus:outline-none ${
                    errors.guardianMobile
                      ? 'border-red-500 focus:border-red-400'
                      : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                  }`}
                />
                {errors.guardianMobile && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.guardianMobile}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="institution-name"
                className="mb-2 block text-sm font-semibold text-[#F4F4F5]"
              >
                শিক্ষা প্রতিষ্ঠানের নাম *
              </label>
              <input
                id="institution-name"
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
                className={`w-full rounded-[4px] border bg-[#111113] px-4 py-3.5 text-[0.95rem] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:outline-none ${
                  errors.institution
                    ? 'border-red-500 focus:border-red-400'
                    : 'border-[#F4F4F5]/12 focus:border-[#F59E0B]'
                }`}
              />
              {errors.institution && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.institution}</span>
                </p>
              )}
            </div>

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
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-6 py-4 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting
                ? 'আবেদন জমা হচ্ছে...'
                : studyMode === 'Online Course'
                  ? 'Online Course আবেদন জমা দিন'
                  : 'আবেদন জমা দিন'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}


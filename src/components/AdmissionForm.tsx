import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Phone,
  MapPin,
  MessageCircle,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import {
  BATCH_OPTIONS,
  BATCH_TIME_OPTIONS,
  COURSE_OPTIONS,
  type AdmissionSubmission,
  type BatchOption,
  type BatchTimeOption,
  type CourseOption,
} from '../types/admission';

interface AdmissionFormProps {
  preselectedBatch: BatchOption | '';
}

interface FormErrors {
  studentName?: string;
  batch?: string;
  mobile?: string;
  guardianMobile?: string;
  batchTime?: string;
  courseOption?: string;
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

export default function AdmissionForm({ preselectedBatch }: AdmissionFormProps) {
  const [studentName, setStudentName] = useState('');
  const [batch, setBatch] = useState<BatchOption | ''>(preselectedBatch);
  const [mobile, setMobile] = useState('');
  const [guardianMobile, setGuardianMobile] = useState('');
  const [batchTime, setBatchTime] = useState<BatchTimeOption | ''>('');
  const [courseOption, setCourseOption] = useState<CourseOption | ''>('Combo');
  const [institution, setInstitution] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submission, setSubmission] = useState<AdmissionSubmission | null>(null);

  useEffect(() => {
    if (preselectedBatch) {
      setBatch(preselectedBatch);
      setErrors((prev) => ({ ...prev, batch: undefined }));
      setSubmission(null);
    }
  }, [preselectedBatch]);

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

    if (!courseOption) {
      nextErrors.courseOption = 'অনুগ্রহ করে একটি কোর্স অপশন নির্বাচন করুন।';
    }

    if (!institution.trim() || institution.trim().length < 2) {
      nextErrors.institution = 'অনুগ্রহ করে স্কুল বা কলেজের নাম লিখুন।';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate() || !batch || !batchTime || !courseOption) {
      return;
    }

    const normalizedMobile = normalizeMobileNumber(mobile);
    const normalizedGuardianMobile = normalizeMobileNumber(guardianMobile);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const referenceId = `SECC-${new Date().getFullYear()}-${randomCode}`;

    setSubmission({
      referenceId,
      studentName: studentName.trim(),
      batch,
      mobile: normalizedMobile,
      guardianMobile: normalizedGuardianMobile,
      batchTime,
      courseOption,
      institution: institution.trim(),
      submittedAt: new Date().toLocaleDateString('bn-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    });
  };

  const handleReset = () => {
    setSubmission(null);
    setStudentName('');
    setBatch(preselectedBatch || '');
    setMobile('');
    setGuardianMobile('');
    setBatchTime('');
    setCourseOption('Combo');
    setInstitution('');
    setErrors({});
  };

  const whatsappShareUrl = submission
    ? `https://wa.me/8801571236697?text=${encodeURIComponent(
        `আসসালামু আলাইকুম, আমি Special English Coaching Centre-এ ভর্তির আবেদন করেছি।\nরেফারেন্স কোড: ${submission.referenceId}\nশিক্ষার্থীর নাম: ${submission.studentName}\nশ্রেণি/ব্যাচ: ${submission.batch}\nকোর্স অপশন: ${submission.courseOption}\nপছন্দের ব্যাচ সময়: ${submission.batchTime}\nশিক্ষার্থীর মোবাইল: ${submission.mobile}\nঅভিভাবকের মোবাইল: ${submission.guardianMobile}\nশিক্ষা প্রতিষ্ঠান: ${submission.institution}`
      )}`
    : '#';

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
          প্রতিটি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী হওয়ায় আগে আসলে আগে পাবেন ভিত্তিতে ভর্তি নেওয়া
          হচ্ছে। নিচের নিবন্ধন ফর্মটি পূরণ করুন।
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] text-[#F59E0B]">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">সরাসরি যোগাযোগ</div>
              <a
                href="tel:01571236697"
                className="font-mono text-sm text-[#F59E0B] tabular-nums hover:underline"
              >
                01571236697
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
              <div className="sm:col-span-2">
                <dt className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  শিক্ষা প্রতিষ্ঠান
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#F4F4F5]">
                  {submission.institution}
                </dd>
              </div>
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
                  {BATCH_TIME_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.batchTime && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.batchTime}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Course Option Segmented Control */}
            <div className="mb-6">
              <span className="mb-2 block text-sm font-semibold text-[#F4F4F5]">
                কোর্স অপশন *
              </span>
              <div
                role="group"
                aria-label="কোর্স অপশন নির্বাচন করুন"
                className="grid grid-cols-3 gap-2 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-1.5"
              >
                {COURSE_OPTIONS.map((option) => {
                  const isActive = courseOption === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setCourseOption(option);
                        if (errors.courseOption) {
                          setErrors((prev) => ({ ...prev, courseOption: undefined }));
                        }
                      }}
                      aria-pressed={isActive}
                      className={`min-h-[40px] rounded-[2px] px-3 py-2 font-mono text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#F59E0B] text-[#111113]'
                          : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                      }`}
                    >
                      {option === 'Combo' ? 'Combo (Both)' : option}
                    </button>
                  );
                })}
              </div>
              {errors.courseOption && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.courseOption}</span>
                </p>
              )}
            </div>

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

            <button
              type="submit"
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-6 py-4 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
            >
              আবেদন জমা দিন
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

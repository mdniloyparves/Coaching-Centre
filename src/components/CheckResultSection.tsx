import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  MessageSquareQuote,
  Printer,
  RotateCcw,
  Search,
  UserCheck,
} from 'lucide-react';
import { CHECK_RESULT_EXAM_NAMES } from '../constants/resultsData';
import { BATCH_OPTIONS } from '../types/admission';
import type {
  CheckResultExamName,
  PublishedExamResult,
} from '../types/coaching';
import { searchPublishedExamResult } from '../utils/appDb';
import { downloadMarkSheetPdf } from '../utils/generateMarkSheetPdf';

interface CheckResultSectionProps {
  publishedResults?: PublishedExamResult[];
}

const SAMPLE_RESULT_QUERIES: {
  label: string;
  rollOrId: string;
  studentClass: string;
  examName: CheckResultExamName;
}[] = [
  {
    label: 'Roll 101 · HSC 2nd Year (Monthly)',
    rollOrId: '101',
    studentClass: 'HSC 2nd Year',
    examName: 'Monthly Model Test',
  },
  {
    label: 'Roll 204 · Class 10 (Monthly)',
    rollOrId: '204',
    studentClass: 'Class 10',
    examName: 'Monthly Model Test',
  },
  {
    label: 'Roll 112 · HSC 1st Year (Monthly)',
    rollOrId: '112',
    studentClass: 'HSC 1st Year',
    examName: 'Monthly Model Test',
  },
  {
    label: 'Roll 101 · HSC 2nd Year (Final Exam)',
    rollOrId: '101',
    studentClass: 'HSC 2nd Year',
    examName: 'Final Exam',
  },
];

export default function CheckResultSection({
  publishedResults,
}: CheckResultSectionProps) {
  const [rollOrId, setRollOrId] = useState('');
  const [studentClass, setStudentClass] = useState<string>('HSC 2nd Year');
  const [examName, setExamName] = useState<CheckResultExamName>(
    'Monthly Model Test'
  );
  const [activeQuery, setActiveQuery] = useState<{
    rollOrId: string;
    studentClass: string;
    examName: CheckResultExamName;
  } | null>(null);
  const [result, setResult] = useState<PublishedExamResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Re-sync displayed mark sheet if Admin edits/updates marks in app_db
  useEffect(() => {
    if (!activeQuery) return;
    const refreshed = searchPublishedExamResult(activeQuery);
    if (refreshed.ok) {
      setResult(refreshed.result);
    }
  }, [publishedResults, activeQuery]);

  // Clean up body print class after print finishes
  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-marksheet');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('printing-marksheet');
    };
  }, []);

  const runSearch = (query: {
    rollOrId: string;
    studentClass: string;
    examName: CheckResultExamName;
  }) => {
    const response = searchPublishedExamResult(query);
    if (!response.ok) {
      setResult(null);
      setActiveQuery(null);
      setErrorMessage(response.error);
      return;
    }

    setErrorMessage('');
    setActiveQuery(query);
    setResult(response.result);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runSearch({
      rollOrId,
      studentClass,
      examName,
    });
  };

  const handleSampleClick = (sample: {
    rollOrId: string;
    studentClass: string;
    examName: CheckResultExamName;
  }) => {
    setRollOrId(sample.rollOrId);
    setStudentClass(sample.studentClass);
    setExamName(sample.examName);
    runSearch(sample);
  };

  const handleReset = () => {
    setRollOrId('');
    setResult(null);
    setActiveQuery(null);
    setErrorMessage('');
  };

  const handlePrintMarkSheet = () => {
    if (!result) return;
    document.body.classList.add('printing-marksheet');
    window.print();
    window.setTimeout(() => {
      document.body.classList.remove('printing-marksheet');
    }, 1000);
  };

  const handleDownloadPdf = async () => {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadMarkSheetPdf(result);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <section
      id="check-result"
      className="scroll-mt-24 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-[#F4F4F5]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F59E0B]">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>Online Exam Result · Mark Sheet</span>
          </div>
          <h2 className="mt-2 font-sans text-2xl font-bold text-[#F4F4F5] sm:text-4xl">
            অনলাইন পরীক্ষার ফলাফল (Check Result)
          </h2>
          <p className="mt-2 max-w-[720px] text-sm leading-relaxed text-[#F4F4F5]/75">
            শিক্ষার্থী ও অভিভাবকেরা রোল নম্বর বা স্টুডেন্ট আইডি, শ্রেণি এবং পরীক্ষার ধরন নির্বাচন করে তাৎক্ষণিক বিষয়ভিত্তিক নম্বর, গ্রেড, শিক্ষকের মন্তব্য ও প্রিন্টযোগ্য মার্কশিট দেখতে পারবেন।
          </p>
        </div>

        <div className="rounded-[4px] border border-[#F59E0B]/30 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80">
          <span className="font-mono font-bold text-[#F59E0B]">
            {publishedResults?.length ?? 0}+
          </span>{' '}
          টি মার্কশিট প্রকাশিত ও সংরক্ষিত রয়েছে
        </div>
      </div>

      {/* 1. Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-7 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="result-roll-input"
              className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
            >
              Student Roll / ID <span className="text-[#F59E0B]">*</span>
            </label>
            <input
              id="result-roll-input"
              type="text"
              value={rollOrId}
              onChange={(e) => {
                setRollOrId(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="যেমন: 101 বা SECC-2026-101"
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3.5 py-2.5 font-mono text-sm text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="result-class-select"
              className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
            >
              Class / Level
            </label>
            <select
              id="result-class-select"
              value={studentClass}
              onChange={(e) => {
                setStudentClass(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3.5 py-2.5 text-sm text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              {BATCH_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="result-exam-select"
              className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
            >
              Exam Name
            </label>
            <select
              id="result-exam-select"
              value={examName}
              onChange={(e) => {
                setExamName(e.target.value as CheckResultExamName);
                if (errorMessage) setErrorMessage('');
              }}
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3.5 py-2.5 text-sm text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              {CHECK_RESULT_EXAM_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>ফলাফল দেখুন</span>
            </button>
            {result && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="ফলাফল রিসেট করুন"
                title="রিসেট করুন"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Quick Demo / Sample Lookups */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F4F4F5]/10 pt-3.5 text-xs">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#F4F4F5]/55">
            নমুনা রোল (Quick Check):
          </span>
          {SAMPLE_RESULT_QUERIES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSampleClick(sample)}
              className="rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-1 font-mono text-[11px] text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B]/60 hover:text-[#F59E0B] cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-[4px] border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>

      {/* 2. Printable Mark Sheet Display */}
      {result ? (
        <article className="marksheet-print-area mt-8 overflow-hidden rounded-[8px] border border-[#F59E0B]/40 bg-[#111113] shadow-xl">
          {/* Official Mark Sheet Top Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F4F5]/15 bg-[#043628]/80 px-6 py-5 print:border-b print:border-gray-300 print:bg-white">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#F59E0B] print:text-amber-700">
                OFFICIAL ACADEMIC MARK SHEET · SECC
              </p>
              <h3 className="mt-1 font-display text-xl font-bold tracking-[0.04em] text-[#F4F4F5] sm:text-2xl print:text-gray-900">
                SPECIAL ENGLISH COACHING CENTRE
              </h3>
              <p className="mt-0.5 text-xs text-[#F4F4F5]/75 print:text-gray-600">
                চতুর বাড়িয়া বাজার, শালিখা - মাগুরা · হেল্পলাইন:{' '}
                <span className="font-mono font-semibold text-[#F59E0B] print:text-gray-900">
                  01571236697
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={handlePrintMarkSheet}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/55 bg-[#18181B] px-3.5 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print Mark Sheet</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {downloadingPdf ? 'PDF তৈরি হচ্ছে...' : 'Download Mark Sheet PDF'}
                </span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {/* Student Details Grid */}
            <div className="grid grid-cols-1 gap-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 sm:grid-cols-2 lg:grid-cols-4 print:border-gray-300 print:bg-gray-50">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Student&apos;s Name
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#F4F4F5] print:text-gray-900">
                  <UserCheck
                    className="h-4 w-4 shrink-0 text-[#F59E0B] print:hidden"
                    aria-hidden="true"
                  />
                  <span>{result.studentName}</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Roll No / ID
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-[#F59E0B] print:text-gray-900">
                  {result.rollNo}
                  {result.studentId ? ` (${result.studentId})` : ''}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Class / Level
                </p>
                <p className="mt-1 text-sm font-bold text-[#F4F4F5] print:text-gray-900">
                  {result.studentClass}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Exam &amp; Date
                </p>
                <p className="mt-1 text-sm font-bold text-[#F4F4F5] print:text-gray-900">
                  {result.examName}{' '}
                  <span className="block font-mono text-[11px] font-normal text-[#F4F4F5]/65 print:text-gray-600">
                    {result.examDate}
                  </span>
                </p>
              </div>
            </div>

            {/* Subject-wise Marks Table */}
            <div className="mt-6 overflow-x-auto rounded-[6px] border border-[#F4F4F5]/12 print:border-gray-300">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#F4F4F5]/12 bg-[#18181B] font-mono text-[11px] uppercase tracking-[0.08em] text-[#F59E0B] print:border-gray-300 print:bg-gray-100 print:text-gray-900">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Subject (বিষয়)</th>
                    <th className="px-4 py-3 text-right">Marks Obtained</th>
                    <th className="px-4 py-3 text-right">Full Marks</th>
                    <th className="px-4 py-3 text-right">Percentage</th>
                    <th className="px-4 py-3 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]/10 print:divide-gray-200">
                  {result.subjects.map((sub, idx) => {
                    const pct =
                      sub.totalMarks > 0
                        ? ((sub.obtainedMarks / sub.totalMarks) * 100).toFixed(1)
                        : '0.0';
                    return (
                      <tr
                        key={`${sub.subject}-${idx}`}
                        className="hover:bg-[#18181B]/60 print:hover:bg-transparent"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-[#F4F4F5]/55 print:text-gray-500">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#F4F4F5] print:text-gray-900">
                          <span className="inline-flex items-center gap-2">
                            <BookOpen
                              className="h-3.5 w-3.5 shrink-0 text-[#F59E0B] print:hidden"
                              aria-hidden="true"
                            />
                            <span>{sub.subject}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-[#F4F4F5] print:text-gray-900">
                          {sub.obtainedMarks}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[#F4F4F5]/70 print:text-gray-600">
                          {sub.totalMarks}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-[#F4F4F5]/80 print:text-gray-700">
                          {pct}%
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-block rounded-[2px] border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300 print:border-gray-400 print:bg-transparent print:text-gray-900">
                            {sub.grade || '—'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary Metrics */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 print:border-gray-300 print:bg-gray-50">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Total Marks (মোট নম্বর)
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F4F4F5] print:text-gray-900">
                  {result.totalObtained}{' '}
                  <span className="text-sm font-normal text-[#F4F4F5]/60 print:text-gray-600">
                    / {result.totalMaxMarks}
                  </span>
                </p>
              </div>

              <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 print:border-gray-300 print:bg-gray-50">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#F4F4F5]/55 print:text-gray-500">
                  Percentage (শতকরা হার)
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F59E0B] print:text-gray-900">
                  {result.percentage}%
                </p>
              </div>

              <div className="rounded-[6px] border border-emerald-400/35 bg-emerald-500/10 p-4 print:border-gray-300 print:bg-gray-100">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-emerald-300 print:text-gray-600">
                  Final Grade (গ্রেড)
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-300 print:text-gray-900">
                  {result.grade}
                </p>
              </div>
            </div>

            {/* Teacher's Remarks */}
            <div className="mt-6 rounded-[6px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4 print:border-gray-300 print:bg-amber-50">
              <div className="flex items-start gap-3">
                <MessageSquareQuote
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B] print:text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#F59E0B] print:text-amber-800">
                    Teacher&apos;s Remarks (শিক্ষকের মন্তব্য)
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#F4F4F5]/90 print:text-gray-800">
                    {result.teacherRemarks}
                  </p>
                </div>
              </div>
            </div>

            {/* Signatures (Most useful on printed sheet) */}
            <div className="mt-10 hidden justify-between border-t border-gray-300 pt-8 text-xs text-gray-700 print:flex">
              <div className="text-center">
                <div className="mb-1 w-44 border-t border-gray-500" />
                <span>Guardian&apos;s Signature</span>
              </div>
              <div className="text-center">
                <div className="mb-1 w-52 border-t border-gray-500" />
                <span>Principal / Head Teacher (SECC)</span>
              </div>
            </div>
          </div>
        </article>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-[6px] border border-dashed border-[#F4F4F5]/15 bg-[#111113]/60 px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[6px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]">
            <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-bold text-[#F4F4F5]">
            মার্কশিট দেখতে উপরের ফর্মটি পূরণ করুন
          </h3>
          <p className="mt-1 max-w-[520px] text-xs leading-relaxed text-[#F4F4F5]/65">
            উদাহরণস্বরূপ উপরের যেকোনো একটি <span className="text-[#F59E0B]">Quick Check</span> বাটনে ক্লিক করে অথবা আপনার Roll / Student ID, Class এবং Exam Name দিয়ে ফলাফল যাচাই করুন।
          </p>
          <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] text-[#F4F4F5]/55">
            <ClipboardCheck className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
            <span>সাপ্তাহিক, মাসিক মডেল টেস্ট ও ফাইনাল পরীক্ষার মার্কশিট সাপোর্টেড</span>
          </div>
        </div>
      )}
    </section>
  );
}

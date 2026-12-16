import { ArrowLeft, Award, ClipboardCheck } from 'lucide-react';
import type {
  OnlineModelTestExam,
  PublishedExamResult,
} from '../types/coaching';
import CheckResultSection from './CheckResultSection';
import OnlineModelTestSection from './OnlineModelTestSection';

interface ModelTestPageProps {
  onlineModelTests: OnlineModelTestExam[];
  publishedResults?: PublishedExamResult[];
  onBackHome: () => void;
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliDigits(value: number): string {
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

export default function ModelTestPage({
  onlineModelTests,
  publishedResults = [],
  onBackHome,
}: ModelTestPageProps) {
  const scrollToInnerSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="model-test-page"
      aria-labelledby="model-test-page-heading"
      className="space-y-10 pt-2 pb-6"
    >
      {/* Page Header */}
      <div className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 pb-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>হোমপেজে ফিরে যান (Back)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToInnerSection('model-test')}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>MCQ Model Test</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToInnerSection('check-result')}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-emerald-400/40 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-300 transition-colors hover:bg-emerald-500 hover:text-[#111113] cursor-pointer"
            >
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Exam Result · Mark Sheet</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Special English Coaching Centre · Online Exam &amp; Results</span>
            </div>
            <h1
              id="model-test-page-heading"
              className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            >
              Model Test — অনলাইন পরীক্ষা ও ফলাফল
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
              SSC ও HSC শিক্ষার্থীদের জন্য অনলাইন MCQ মডেল টেস্ট অনুশীলন এবং অনলাইন পরীক্ষার ফলাফল ও প্রিন্টযোগ্য মার্কশিট একসাথে এখানে পাবেন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80">
              <ClipboardCheck className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                মডেল টেস্ট:{' '}
                <strong className="text-[#F59E0B]">
                  {toBengaliDigits(onlineModelTests.length)}টি
                </strong>
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80">
              <Award className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                প্রকাশিত ফলাফল:{' '}
                <strong className="text-emerald-300">
                  {toBengaliDigits(publishedResults.length)}টি
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Moved 1: Online Model Test · SSC & HSC MCQ Practice */}
      <OnlineModelTestSection onlineModelTests={onlineModelTests} />

      {/* Moved 2: Online Exam Result · Mark Sheet */}
      <CheckResultSection publishedResults={publishedResults} />
    </section>
  );
}

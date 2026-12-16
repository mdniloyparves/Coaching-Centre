import { ArrowLeft, GraduationCap, HelpCircle } from 'lucide-react';
import FaqSection from './FaqSection';

interface FaqPageProps {
  onBackHome: () => void;
  onEnrollClick: () => void;
}

export default function FaqPage({ onBackHome, onEnrollClick }: FaqPageProps) {
  return (
    <section
      id="faq-page"
      aria-labelledby="faq-page-heading"
      className="space-y-8 pt-2 pb-6"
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

          <button
            type="button"
            onClick={onEnrollClick}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
          >
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ভর্তি আবেদন (Admission)</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Special English Coaching Centre · Frequently Asked Questions</span>
            </div>
            <h1
              id="faq-page-heading"
              className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            >
              FAQ — সাধারণ জিজ্ঞাসা ও উত্তর
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
              ভর্তি প্রক্রিয়া, ব্যাচের সময়সূচি এবং টিউশন ফি সংক্রান্ত সকল সাধারণ প্রশ্ন ও উত্তর এখানে দেখুন।
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80 sm:self-auto">
            <HelpCircle className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              মোট প্রশ্নোত্তর: <strong className="text-[#F59E0B]">৬টি</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Moved FAQ Accordion Section */}
      <FaqSection onEnrollClick={onEnrollClick} />
    </section>
  );
}

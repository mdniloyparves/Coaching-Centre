import { ArrowLeft, GraduationCap, MessageSquareQuote } from 'lucide-react';
import Testimonials from './Testimonials';

interface GuardiansReviewPageProps {
  onBackHome: () => void;
  onEnrollClick?: () => void;
}

export default function GuardiansReviewPage({
  onBackHome,
  onEnrollClick,
}: GuardiansReviewPageProps) {
  return (
    <section
      id="guardians-review-page"
      aria-labelledby="guardians-review-page-heading"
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

          {onEnrollClick && (
            <button
              type="button"
              onClick={onEnrollClick}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ভর্তি আবেদন (Admission)</span>
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              <MessageSquareQuote className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Special English Coaching Centre · Guardians &amp; Student Feedback</span>
            </div>
            <h1
              id="guardians-review-page-heading"
              className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            >
              Guardians Review — অভিভাবক ও শিক্ষার্থীদের মতামত
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
              আমাদের কোচিং সম্পর্কে অভিভাবক ও শিক্ষার্থীদের সকল মতামত, অভিজ্ঞতা এবং সাফল্যের মন্তব্য একত্রে এখানে দেখুন।
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80 sm:self-auto">
            <MessageSquareQuote className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              মোট মন্তব্য: <strong className="text-[#F59E0B]">৪টি</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Moved Total Comments / Testimonials Section */}
      <Testimonials />
    </section>
  );
}

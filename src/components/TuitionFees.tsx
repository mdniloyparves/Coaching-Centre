import { useState } from 'react';
import { Check, ArrowRight, Phone, Info } from 'lucide-react';
import type { BatchOption } from '../types/admission';

type FeeCategory = 'all' | 'school' | 'hsc';

interface FeeTier {
  id: string;
  category: Exclude<FeeCategory, 'all'>;
  categoryLabel: string;
  title: string;
  batchType: string;
  monthlyFee: string;
  subjects: string;
  targetBatch: BatchOption;
  includes: string[];
  highlighted?: boolean;
  note?: string;
}

interface TuitionFeesProps {
  onInquiryClick: (batch: BatchOption) => void;
}

const FEE_TIERS: FeeTier[] = [
  {
    id: 'school-6-8',
    category: 'school',
    categoryLabel: 'স্কুল ব্যাচ',
    title: 'Class 6 – Class 8',
    batchType: 'সকল বিষয় · সাধারণ ও বোর্ড ভিত্তিক ব্যাচ (সর্বোচ্চ ২০ জন)',
    monthlyFee: '৳ ১,০০০',
    subjects: 'সকল বিষয় (ইংরেজি ও গণিতে বিশেষ গুরুত্ব)',
    targetBatch: 'Class 8',
    includes: [
      'সপ্তাহে ৫ দিন নিয়মিত ও নিবিড় পাঠদান',
      'ইংরেজি ও গণিতের বেসিক ফাউন্ডেশন ও আলাদা কেয়ার',
      'সাপ্তাহিক পরীক্ষা, স্পেশাল শিট ও অভিভাবক আপডেট',
    ],
  },
  {
    id: 'school-9-10',
    category: 'school',
    categoryLabel: 'স্কুল ব্যাচ',
    title: 'Class 9 – Class 10',
    batchType: 'সকল বিষয় · SSC প্রস্তুতি ব্যাচ (সর্বোচ্চ ২০ জন)',
    monthlyFee: '৳ ১,২০০',
    subjects: 'সকল বিষয় (ইংরেজি ও গণিতে বিশেষ গুরুত্ব)',
    targetBatch: 'Class 9',
    note: 'বিঃদ্রঃ Science & Commerce গ্রুপের বিষয়সমূহ পড়ানো হয় না।',
    includes: [
      'বোর্ড সিলেবাস অনুযায়ী পূর্ণাঙ্গ প্রস্তুতি',
      'নিয়মিত মডেল টেস্ট ও সমাধান ক্লাস',
      'হ্যান্ডনোট ও অধ্যায়ভিত্তিক লেকচার শিট',
    ],
  },
  {
    id: 'hsc-single',
    category: 'hsc',
    categoryLabel: 'HSC ব্যাচ',
    title: 'HSC 1st & 2nd Year (একক বিষয়)',
    batchType: 'English অথবা ICT যেকোনো ১টি বিষয় (সর্বোচ্চ ২০ জন)',
    monthlyFee: '৳ ৬০০',
    subjects: 'English (1st & 2nd Paper) অথবা ICT',
    targetBatch: 'HSC 1st Year',
    includes: [
      'সপ্তাহে ৩ দিন বিশেষায়িত ক্লাস',
      'বোর্ড পরীক্ষা-ভিত্তিক স্পেশাল লেকচার শিট',
      'নিয়মিত অধ্যায়ভিত্তিক মডেল টেস্ট',
    ],
  },
  {
    id: 'hsc-combo',
    category: 'hsc',
    categoryLabel: 'HSC কম্বো ব্যাচ',
    title: 'HSC 1st & 2nd Year (English + ICT)',
    batchType: 'দুইটি বিষয় একসাথে · সাশ্রয়ী কম্বো ব্যাচ (সর্বোচ্চ ২০ জন)',
    monthlyFee: '৳ ১,০০০',
    subjects: 'English এবং ICT সম্পূর্ণ সিলেবাস',
    targetBatch: 'HSC 1st Year',
    highlighted: true,
    includes: [
      'উভয় বিষয়ের সমন্বিত রুটিন ও প্রস্তুতি',
      'মাসে ৳ ২০০ সাশ্রয়ী কম্বো টিউশন ফি',
      'সমস্ত লেকচার শিট ও বোর্ড স্ট্যান্ডার্ড মডেল টেস্ট',
    ],
  },
];

const CATEGORY_TABS: { key: FeeCategory; label: string }[] = [
  { key: 'all', label: 'সকল ক্লাস ও ব্যাচ' },
  { key: 'school', label: 'স্কুল ব্যাচ (৬ষ্ঠ – ১০ম)' },
  { key: 'hsc', label: 'HSC ব্যাচ (ICT ও English)' },
];

export default function TuitionFees({ onInquiryClick }: TuitionFeesProps) {
  const [activeCategory, setActiveCategory] = useState<FeeCategory>('all');

  const visibleTiers =
    activeCategory === 'all'
      ? FEE_TIERS
      : FEE_TIERS.filter((tier) => tier.category === activeCategory);

  return (
    <section id="fees" aria-labelledby="fees-heading">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Tuition Structure · স্বচ্ছ মাসিক বেতন কাঠামো
          </p>
          <h2
            id="fees-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            শ্রেণি ও ব্যাচভিত্তিক মাসিক টিউশন ফি
          </h2>
          <p className="mt-2 max-w-[640px] text-base text-[#F4F4F5]/70">
            কোনো গোপন চার্জ নেই — প্রতিটি ব্যাচের মাসিক ফিতেই স্পেশাল লেকচার শিট ও নিয়মিত মডেল টেস্ট
            অন্তর্ভুক্ত।
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="শ্রেণি ও ব্যাচ অনুযায়ী ফি দেখুন"
          className="inline-flex flex-wrap items-center gap-1 self-start rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1 sm:self-auto"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                aria-pressed={isActive}
                className={`min-h-[36px] rounded-[2px] px-3 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fee Cards Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {visibleTiers.map((tier) => (
          <article
            key={tier.id}
            className={`flex flex-col justify-between rounded-[8px] border bg-[#18181B] p-6 sm:p-7 ${
              tier.highlighted
                ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]/30'
                : 'border-[#F4F4F5]/12'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#F4F4F5]/10 pb-3">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                  {tier.categoryLabel}
                </span>
                {tier.highlighted && (
                  <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.08em] text-[#EF4444]">
                    জনপ্রিয় প্যাকেজ
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-xl font-bold text-[#F4F4F5]">{tier.title}</h3>
              <p className="mt-1 text-xs text-[#F4F4F5]/65">{tier.batchType}</p>

              {/* Price Display */}
              <div className="mt-5 flex items-baseline gap-2 border-y border-[#F4F4F5]/10 py-4">
                <span className="font-display text-3xl font-bold text-[#F59E0B] tabular-nums sm:text-4xl">
                  {tier.monthlyFee}
                </span>
                <span className="text-sm font-medium text-[#F4F4F5]/70">/ প্রতি মাস</span>
              </div>

              <p className="mt-4 text-sm font-semibold text-[#F4F4F5]/90">{tier.subjects}</p>

              <ul className="mt-4 space-y-2.5 text-sm text-[#F4F4F5]/75">
                {tier.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {tier.note && (
                <p className="mt-4 flex items-start gap-2 rounded-[4px] border border-red-600/30 bg-red-600/10 p-3 text-xs text-red-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tier.note}</span>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onInquiryClick(tier.targetBatch)}
              className={`mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[2px] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] transition-colors whitespace-nowrap cursor-pointer ${
                tier.highlighted
                  ? 'bg-[#F59E0B] text-[#111113] hover:opacity-90'
                  : 'border border-[#F4F4F5]/15 bg-transparent text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B]'
              }`}
            >
              <span>ফি ও ভর্তি ইনকোয়ারি</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>

      {/* Direct Fee Inquiry Callout Bar */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-[#F4F4F5] sm:text-lg">
            ব্যাচের সময়সূচি, স্কলারশিপ বা একাধিক ভাইবোনের ফি ছাড় সম্পর্কে জানতে চান?
          </h3>
          <p className="mt-1 text-sm text-[#F4F4F5]/70">
            সরাসরি ফোনে কথা বলুন অথবা অনলাইন ফর্মে আপনার শ্রেণি উল্লেখ করে ইনকোয়ারি পাঠান।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onInquiryClick('HSC 1st Year')}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <span>অনলাইন ইনকোয়ারি</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
          <a
            href="tel:01571236697"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap"
          >
            <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span className="tabular-nums">01571236697</span>
          </a>
        </div>
      </div>
    </section>
  );
}

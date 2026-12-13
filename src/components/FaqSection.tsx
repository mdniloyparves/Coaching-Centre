import { useState } from 'react';
import { ChevronDown, Phone, ArrowRight } from 'lucide-react';

type FaqCategory = 'all' | 'admission' | 'timings' | 'fees';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

interface FaqSectionProps {
  onEnrollClick: () => void;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-admission-start',
    category: 'admission',
    categoryLabel: 'ভর্তি প্রক্রিয়া',
    question: 'নতুন ব্যাচের ক্লাস কবে থেকে শুরু হবে এবং কীভাবে ভর্তি হতে হবে?',
    answer:
      'আগামী ১লা জানুয়ারী থেকে নতুন ব্যাচের ক্লাস শুরু হবে। আপনি এই ওয়েবসাইটের অনলাইন ভর্তি ফর্ম পূরণ করে আসন বুকিং করতে পারেন, অথবা চতুর বাড়িয়া বাজার ক্যাম্পাসে সরাসরি এসে ও 01571236697 নম্বরে কল করে ভর্তি সম্পন্ন করতে পারবেন।',
  },
  {
    id: 'faq-seat-limit',
    category: 'admission',
    categoryLabel: 'ভর্তি প্রক্রিয়া',
    question: 'প্রতি ব্যাচে কতজন শিক্ষার্থী নেওয়া হয় এবং দুর্বল শিক্ষার্থীদের জন্য কী ব্যবস্থা আছে?',
    answer:
      'প্রতিটি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী নেওয়া হয় যাতে শিক্ষক প্রত্যেকের খাতা ও অগ্রগতি ব্যক্তিগতভাবে পর্যবেক্ষণ করতে পারেন। দুর্বল শিক্ষার্থীদের জন্য আলাদা কেয়ার, অতিরিক্ত অনুশীলন ও ১০০% পাশের নিশ্চয়তায় নিবিড় তত্ত্বাবধানের ব্যবস্থা রয়েছে।',
  },
  {
    id: 'faq-timings',
    category: 'timings',
    categoryLabel: 'সময়সূচি ও বিষয়',
    question: 'স্কুল এবং HSC ব্যাচের ক্লাসের সময়সূচি কী?',
    answer:
      'HSC 1st Year ব্যাচের ক্লাস শনি·সোম·বুধ (সকাল ৮:০০–৯:৩০ ও বিকেল ৩:৩০–৫:০০), HSC 2nd Year রবি·মঙ্গল·বৃহঃ (সকাল ৮:০০–৯:৩০), Class 6–8 রবি থেকে বৃহঃ (বিকেল ৩:০০–৪:৩০) এবং Class 9–10 রবি থেকে বৃহঃ (বিকেল ৪:৪৫–৬:৩০) পরিচালিত হয়।',
  },
  {
    id: 'faq-science-commerce',
    category: 'timings',
    categoryLabel: 'সময়সূচি ও বিষয়',
    question: '৬ষ্ঠ থেকে ১০ম শ্রেণিতে কি Science বা Commerce গ্রুপের বিষয় পড়ানো হয়?',
    answer:
      'না। আমাদের স্কুল একাডেমিক প্রোগ্রামে ৬ষ্ঠ থেকে ১০ম শ্রেণি পর্যন্ত সাধারণ সকল বিষয় (বিশেষ করে ইংরেজি ও গণিতের ওপর বিশেষ গুরুত্ব দিয়ে) পড়ানো হয়। Science ও Commerce গ্রুপের বিষয়সমূহ এখানে পড়ানো হয় না।',
  },
  {
    id: 'faq-tuition-fees',
    category: 'fees',
    categoryLabel: 'বেতন ও ফি',
    question: 'মাসিক টিউশন ফি কত এবং লেকচার শিট ও মডেল টেস্টের জন্য কি আলাদা টাকা লাগে?',
    answer:
      'Class 6–8: ৳ ১,০০০/মাস, Class 9–10: ৳ ১,২০০/মাস, HSC একক বিষয় (English বা ICT): ৳ ৬০০/মাস এবং HSC কম্বো (English + ICT): ৳ ১,০০০/মাস। এর বাইরে কোনো গোপন চার্জ নেই—স্পেশাল লেকচার শিট ও সাপ্তাহিক মডেল টেস্ট মাসিক ফিতেই অন্তর্ভুক্ত।',
  },
  {
    id: 'faq-discount',
    category: 'fees',
    categoryLabel: 'বেতন ও ফি',
    question: 'একই পরিবারের একাধিক শিক্ষার্থী ভর্তি হলে কি কোনো ফি ছাড় পাওয়া যায়?',
    answer:
      'হ্যাঁ, একই পরিবারের একাধিক ভাইবোন একসাথে ভর্তি হলে এবং মেধাবী বা আর্থিকভাবে অসচ্ছল শিক্ষার্থীদের জন্য বিশেষ টিউশন ফি ছাড়ের সুযোগ রয়েছে। এ বিষয়ে সরাসরি 01571236697 নম্বরে কথা বলুন।',
  },
];

const CATEGORY_TABS: { key: FaqCategory; label: string }[] = [
  { key: 'all', label: 'সকল প্রশ্ন' },
  { key: 'admission', label: 'ভর্তি' },
  { key: 'timings', label: 'সময়সূচি' },
  { key: 'fees', label: 'বেতন ও ফি' },
];

export default function FaqSection({ onEnrollClick }: FaqSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const visibleFaqs =
    activeCategory === 'all'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  const handleCategoryChange = (key: FaqCategory) => {
    setActiveCategory(key);
    const nextList =
      key === 'all' ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === key);
    if (nextList.length > 0 && !nextList.some((item) => item.id === openId)) {
      setOpenId(nextList[0].id);
    }
  };

  return (
    <section id="faq" aria-labelledby="faq-heading">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Summary */}
        <div className="lg:col-span-5">
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            FAQ · সাধারণ জিজ্ঞাসা
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            ভর্তি, সময়সূচি ও টিউশন ফি সংক্রান্ত সাধারণ প্রশ্নোত্তর
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#F4F4F5]/70">
            অভিভাবক ও শিক্ষার্থীদের সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্নগুলোর উত্তর এখানে দেওয়া হয়েছে। আরও
            কিছু জানতে চাইলে সরাসরি কল বা অনলাইন আবেদন করুন।
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEnrollClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              <span>ভর্তি আবেদন করুন</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <a
              href="tel:01571236697"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-5 py-2.5 font-mono text-xs font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span className="tabular-nums">01571236697</span>
            </a>
          </div>
        </div>

        {/* Right Accordion Stack */}
        <div className="lg:col-span-7">
          {/* Category Filter */}
          <div
            role="group"
            aria-label="প্রশ্নের ধরন বাছাই করুন"
            className="mb-6 inline-flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleCategoryChange(tab.key)}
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

          <div className="space-y-3">
            {visibleFaqs.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              const buttonId = `${item.id}-button`;

              return (
                <div
                  key={item.id}
                  className={`rounded-[8px] border bg-[#18181B] transition-colors duration-150 ${
                    isOpen ? 'border-[#F59E0B]/70' : 'border-[#F4F4F5]/12 hover:border-[#F4F4F5]/25'
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-start justify-between gap-4 p-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                          {item.categoryLabel}
                        </span>
                        <span className="mt-1 block text-base font-bold leading-snug text-[#F4F4F5] sm:text-lg">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`mt-1 h-5 w-5 shrink-0 text-[#F59E0B] transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : 'rotate-0'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#F4F4F5]/10 px-5 pt-4 pb-5 text-sm leading-relaxed text-[#F4F4F5]/80 sm:text-[0.95rem]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

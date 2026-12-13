import { useState } from 'react';
import { Quote } from 'lucide-react';

type StoryCategory = 'all' | 'student' | 'parent';

interface SuccessStory {
  id: string;
  category: Exclude<StoryCategory, 'all'>;
  categoryLabel: string;
  name: string;
  context: string;
  outcome: string;
  quote: string;
}

const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: 'tahmid-hsc',
    category: 'student',
    categoryLabel: 'শিক্ষার্থী',
    name: 'তাহমিদ হাসান',
    context: 'HSC ব্যাচ · ICT এবং English',
    outcome: 'উভয় বিষয়ে A+',
    quote:
      'কলেজের শুরুতে English Grammar আর ICT-র C-Programming ও HTML নিয়ে খুব চিন্তায় ছিলাম। ২০ জনের ছোট ব্যাচে প্রতিদিনের অনুশীলন, স্পেশাল শিট আর নিয়মিত মডেল টেস্ট আমাকে দুই বিষয়েই A+ পেতে সাহায্য করেছে।',
  },
  {
    id: 'rafiqul-parent',
    category: 'parent',
    categoryLabel: 'অভিভাবক',
    name: 'Abul Kashem',
    context: 'অভিভাবক (৮ম শ্রেণির শিক্ষার্থী) · চতুর বাড়িয়া বাজার',
    outcome: '৪ মাসে ৮৫%+ নম্বর',
    quote:
      'আগে বড় কোচিংয়ের ভিড়ে আমার ছেলে প্রশ্ন করার সুযোগ পেত না। এখানে প্রতি ব্যাচে সর্বোচ্চ ২০ জন থাকায় এবং দুর্বল শিক্ষার্থীদের আলাদা কেয়ার নেওয়ায় ইংরেজি ও গণিতে ওর ভয় সম্পূর্ণ কেটে গেছে।',
  },
  {
    id: 'nusrat-ssc',
    category: 'student',
    categoryLabel: 'শিক্ষার্থী',
    name: 'নুসরাত জাহান মিম',
    context: 'Class 10 · ইংরেজি ও গণিত',
    outcome: 'টেস্ট পরীক্ষায় +২৫ নম্বর উন্নতি',
    quote:
      'গণিতের কঠিন অধ্যায় আর ইংরেজি Free-hand Writing-এ আগে কম নম্বর আসত। বেসিক থেকে অ্যাডভান্সড লেভেল পর্যন্ত ধাপে ধাপে শেখানোয় এবং বোর্ড প্যাটার্নের মডেল টেস্ট দেওয়ায় প্রি-টেস্টের চেয়ে ২৫ নম্বর বেশি পেয়েছি।',
  },
  {
    id: 'salma-parent',
    category: 'parent',
    categoryLabel: 'অভিভাবক',
    name: 'সালমা আক্তার',
    context: 'অভিভাবক (HSC 1st Year শিক্ষার্থী)',
    outcome: 'নিয়মিত অভিভাবক আপডেট',
    quote:
      'সন্তান ক্লাসে মনোযোগী কি না তা নিয়ে প্রতিটি অভিভাবকের দুশ্চিন্তা থাকে। Special English Coaching Centre-এর প্রতিটি পরীক্ষার ফলাফল সরাসরি জানানো হয়, আর সীমিত আসনের কারণে পড়াশোনার মানও অটুট থাকে।',
  },
];

const FILTER_TABS: { key: StoryCategory; label: string }[] = [
  { key: 'all', label: 'সবগুলো (৪)' },
  { key: 'student', label: 'শিক্ষার্থীদের সাফল্য' },
  { key: 'parent', label: 'অভিভাবকদের মতামত' },
];

export default function Testimonials() {
  const [activeFilter, setActiveFilter] = useState<StoryCategory>('all');

  const visibleStories =
    activeFilter === 'all'
      ? SUCCESS_STORIES
      : SUCCESS_STORIES.filter((story) => story.category === activeFilter);

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Success Stories · শিক্ষার্থী ও অভিভাবকদের আস্থা
          </p>
          <h2
            id="testimonials-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            সাফল্যের গল্প ও অভিভাবকদের মতামত
          </h2>
          <p className="mt-2 max-w-[620px] text-base text-[#F4F4F5]/70">
            নিয়মিত যত্ন, সীমিত আসন ও মানসম্মত পাঠদানে আমাদের শিক্ষার্থীদের বাস্তব অগ্রগতি।
          </p>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="group"
          aria-label="মতামত ফিল্টার করুন"
          className="inline-flex shrink-0 items-center gap-1 self-start rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1 sm:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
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

      {/* Stories Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {visibleStories.map((story) => (
          <article
            key={story.id}
            className="flex flex-col justify-between rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-8"
          >
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F5]/12 pb-4">
                <div className="flex items-center gap-2 font-mono text-xs text-[#F4F4F5]/65">
                  <span className="font-bold text-[#F59E0B]">{story.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#F4F4F5]/90">{story.outcome}</span>
                </div>
                <Quote className="h-5 w-5 shrink-0 text-[#F59E0B]/70" aria-hidden="true" />
              </div>

              <blockquote className="mt-5 text-[0.98rem] leading-[1.7] text-[#F4F4F5]/90">
                “{story.quote}”
              </blockquote>
            </div>

            <footer className="mt-6 border-t border-[#F4F4F5]/10 pt-4">
              <div className="text-base font-bold text-[#F4F4F5]">{story.name}</div>
              <div className="mt-0.5 text-xs font-medium text-[#F4F4F5]/60">{story.context}</div>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}

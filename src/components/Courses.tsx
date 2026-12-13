import { AlertCircle, CalendarClock } from 'lucide-react';
import type { BatchOption } from '../types/admission';
import type { ScheduleTab } from './ScheduleModal';

interface CoursesProps {
  onSelectCourse: (batch: BatchOption) => void;
  onOpenSchedule: (tab: ScheduleTab) => void;
}

export default function Courses({ onSelectCourse, onOpenSchedule }: CoursesProps) {
  return (
    <section id="courses">
      <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-12 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Academic Matrix // [02]
          </div>
          <h2 className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]">
            কোর্স ও প্রোগ্রামসমূহ
          </h2>
          <p className="mt-2 text-base text-[#F4F4F5]/70">
            বোর্ড সিলেবাস অনুযায়ী প্রতিটি বিষয়ের মৌলিক ধারণা ও পূর্ণাঙ্গ প্রস্তুতি।
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenSchedule('routine')}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-[2px] border border-[#F59E0B]/50 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ক্লাস রুটিন ও মডেল টেস্ট সূচি</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Card 1: HSC Academic Program */}
        <article className="flex flex-col justify-between rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10 lg:col-span-7">
          <div>
            <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              Program 01
            </div>
            <h3 className="mt-2 mb-3 text-2xl font-bold text-[#F4F4F5] sm:text-[1.75rem]">
              HSC Academic Program
            </h3>
            <p className="font-mono text-sm text-[#F59E0B]">1st Year &amp; 2nd Year</p>

            <div className="mt-7 border-t border-[#F4F4F5]/12 pt-6">
              <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
                Subjects
              </div>
              <p className="mt-2 text-lg font-semibold text-[#F4F4F5]">
                ICT (Information &amp; Communication Technology) &amp; English
              </p>
            </div>

            <ul className="my-7 flex flex-col gap-3.5 text-[0.95rem] text-[#F4F4F5]/80">
              <li className="flex items-center gap-3">
                <span className="text-[#F59E0B]">✓</span>
                <span>বোর্ড পরীক্ষা-ভিত্তিক পূর্ণাঙ্গ প্রস্তুতি (Exam-focused preparation)</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-[#F59E0B]">✓</span>
                <span>সহজবোধ্য ও আপডেটেড স্পেশাল লেকচার শিট</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="text-[#F59E0B]">✓</span>
                <span>অধ্যায়ভিত্তিক ও চূড়ান্ত নিয়মিত মডেল টেস্ট</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onSelectCourse('HSC 1st Year')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              HSC 1st Year ভর্তি
            </button>
            <button
              type="button"
              onClick={() => onSelectCourse('HSC 2nd Year')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 bg-transparent px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              HSC 2nd Year ভর্তি
            </button>
          </div>
        </article>

        {/* Card 2: School Academic Program */}
        <article className="flex flex-col justify-between rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10 lg:col-span-5">
          <div>
            <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              Program 02
            </div>
            <h3 className="mt-2 mb-3 text-2xl font-bold text-[#F4F4F5] sm:text-[1.75rem]">
              School Academic
            </h3>
            <p className="font-mono text-sm text-[#F59E0B]">Class 6 to Class 10</p>

            <div className="mt-7 border-t border-[#F4F4F5]/12 pt-6">
              <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
                Subjects
              </div>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-[#F4F4F5]/85">
                সকল বিষয় পড়ানো হয় — বিশেষ করে{' '}
                <strong className="font-bold text-[#F4F4F5]">
                  ইংরেজি ও গণিতের উপর বিশেষ গুরুত্ব
                </strong>{' '}
                দেওয়া হয়।
              </p>
            </div>

            <div className="my-6 flex items-center gap-3 rounded-[4px] border border-red-600/30 bg-red-600/10 p-4 text-sm text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>বিঃদ্রঃ Science &amp; Commerce গ্রুপের বিষয়সমূহ পড়ানো হয় না।</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectCourse('Class 9')}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            স্কুল ব্যাচে আবেদন করুন
          </button>
        </article>
      </div>
    </section>
  );
}

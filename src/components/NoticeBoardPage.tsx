import { ArrowLeft, Bell, CalendarClock } from 'lucide-react';
import { DEFAULT_NOTICES } from '../constants/noticesData';
import type { NoticeItem } from '../types/coaching';
import NoticeBoard from './NoticeBoard';
import type { ScheduleTab } from './ScheduleModal';

interface NoticeBoardPageProps {
  notices?: NoticeItem[];
  onBackHome: () => void;
  onOpenSchedule: (tab: ScheduleTab) => void;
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

export default function NoticeBoardPage({
  notices = DEFAULT_NOTICES,
  onBackHome,
  onOpenSchedule,
}: NoticeBoardPageProps) {
  const safeNotices = notices.length > 0 ? notices : DEFAULT_NOTICES;

  return (
    <section
      id="notice-board-page"
      aria-labelledby="notice-board-page-heading"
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
            onClick={() => onOpenSchedule('routine')}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
          >
            <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>ক্লাস রুটিন ও সূচি</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Special English Coaching Centre · Announcements &amp; Updates</span>
            </div>
            <h1
              id="notice-board-page-heading"
              className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            >
              Notice Board — সকল নোটিশ ও আপডেট নিউজ
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
              কোচিং সেন্টারের সকল জরুরি আপডেট, মডেল টেস্ট ও পরীক্ষার রুটিন, এবং ছুটির বিজ্ঞপ্তি একসাথে এখানে দেখুন।
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-2.5 text-xs text-[#F4F4F5]/80 sm:self-auto">
            <Bell className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              মোট নোটিশ:{' '}
              <strong className="text-[#F59E0B]">
                {toBengaliDigits(safeNotices.length)}টি
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Moved Total Notices & Update News Section */}
      <NoticeBoard notices={notices} onOpenSchedule={onOpenSchedule} />
    </section>
  );
}

import { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  FileText,
  Clock,
  CalendarClock,
  Download,
} from 'lucide-react';
import type { ScheduleTab } from './ScheduleModal';
import { downloadSchedulePdf } from '../utils/generateSchedulePdf';

interface NoticeBoardProps {
  onOpenSchedule: (tab: ScheduleTab) => void;
}

type NoticeCategory = 'all' | 'urgent' | 'exam' | 'holiday';

interface NoticeItem {
  id: string;
  category: Exclude<NoticeCategory, 'all'>;
  categoryLabel: string;
  date: string;
  audience: string;
  title: string;
  summary: string;
  schedule: string;
}

const NOTICES: NoticeItem[] = [
  {
    id: 'january-batch-intake',
    category: 'urgent',
    categoryLabel: 'জরুরি আপডেট',
    date: '১৩ ডিসেম্বর ২০২৬',
    audience: 'সকল ব্যাচ (৬ষ্ঠ – HSC)',
    title: '১লা জানুয়ারী ২০২৭ থেকে নতুন ব্যাচের ক্লাস শুরু — আসন সংরক্ষণ চলছে',
    summary:
      'প্রতি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী নেওয়া হবে। নির্ধারিত আসন পূর্ণ হওয়ার আগেই আগামী ২৫ ডিসেম্বরের মধ্যে অনলাইন ফর্ম বা সরাসরি অফিসে ভর্তি সম্পন্ন করার জন্য অনুরোধ করা হচ্ছে।',
    schedule: 'অফিস সময়: সকাল ৯:০০ – সন্ধ্যা ৭:০০',
  },
  {
    id: 'hsc-ict-english-exam',
    category: 'exam',
    categoryLabel: 'পরীক্ষার রুটিন',
    date: '১২ ডিসেম্বর ২০২৬',
    audience: 'HSC 1st & 2nd Year',
    title: 'HSC ICT (অধ্যায় ৩ ও ৪) ও English 1st Paper সাপ্তাহিক মডেল টেস্ট সূচি',
    summary:
      'বোর্ড পরীক্ষার অনুরূপ সৃজনশীল ও বহুনির্বাচনি প্রশ্নপত্রে সাপ্তাহিক মডেল টেস্ট অনুষ্ঠিত হবে। পরীক্ষার পর স্পেশাল সমাধান শিট প্রদান করা হবে।',
    schedule: 'শুক্রবার · সকাল ৯:০০ টা – ১০:৩০ টা',
  },
  {
    id: 'victory-day-holiday',
    category: 'holiday',
    categoryLabel: 'ছুটির বিজ্ঞপ্তি',
    date: '১১ ডিসেম্বর ২০২৬',
    audience: 'স্কুল ও কলেজ সকল ব্যাচ',
    title: 'মহান বিজয় দিবস (১৬ ডিসেম্বর) উপলক্ষে ক্লাস ছুটির নোটিশ',
    summary:
      'আগামী ১৬ ডিসেম্বর সরকারি ছুটি উপলক্ষে নিয়মিত একাডেমিক ক্লাসসমূহ বন্ধ থাকবে। ১৭ ডিসেম্বর থেকে পূর্বনির্ধারিত সময় অনুযায়ী সকল ব্যাচের ক্লাস যথারীতি চলবে।',
    schedule: 'পুনরায় ক্লাস শুরু: ১৭ ডিসেম্বর ২০২৬',
  },
  {
    id: 'school-math-english-test',
    category: 'exam',
    categoryLabel: 'পরীক্ষার রুটিন',
    date: '১০ ডিসেম্বর ২০২৬',
    audience: 'Class 6 to Class 10',
    title: '৬ষ্ঠ থেকে ১০ম শ্রেণির ইংরেজি Grammar ও গণিত বেসিক মূল্যায়ন পরীক্ষা',
    summary:
      'দুর্বল শিক্ষার্থীদের চিহ্নিত করে বিশেষ কেয়ার দেওয়ার লক্ষ্যে অধ্যায়ভিত্তিক রিভিশন টেস্ট নেওয়া হবে। ফলাফল অভিভাবকদের মোবাইল নম্বরে জানানো হবে।',
    schedule: '২০ ডিসেম্বর ২০২৬ · বিকেল ৩:৩০ টা',
  },
];

const FILTER_TABS: { key: NoticeCategory; label: string }[] = [
  { key: 'all', label: 'সকল নোটিশ' },
  { key: 'urgent', label: 'জরুরি আপডেট' },
  { key: 'exam', label: 'পরীক্ষার রুটিন' },
  { key: 'holiday', label: 'ছুটির বিজ্ঞপ্তি' },
];

export default function NoticeBoard({ onOpenSchedule }: NoticeBoardProps) {
  const [activeFilter, setActiveFilter] = useState<NoticeCategory>('all');
  const [tickerIndex, setTickerIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(NOTICES[0].id);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDirectPdf = async () => {
    try {
      setDownloadingPdf(true);
      await downloadSchedulePdf();
    } finally {
      setDownloadingPdf(false);
    }
  };

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % NOTICES.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentTickerNotice = NOTICES[tickerIndex];

  const filteredNotices =
    activeFilter === 'all'
      ? NOTICES
      : NOTICES.filter((item) => item.category === activeFilter);

  const handlePrevTicker = () => {
    setTickerIndex((prev) => (prev - 1 + NOTICES.length) % NOTICES.length);
  };

  const handleNextTicker = () => {
    setTickerIndex((prev) => (prev + 1) % NOTICES.length);
  };

  const handleSelectTickerNotice = () => {
    setActiveFilter('all');
    setSelectedNoticeId(currentTickerNotice.id);
  };

  return (
    <section id="notices" aria-labelledby="notices-heading">
      {/* Dynamic Announcement Ticker Strip */}
      <div
        className="rounded-[8px] border border-[#F59E0B]/40 bg-[#18181B] p-3 sm:px-5 sm:py-3.5"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="inline-flex shrink-0 items-center gap-2 rounded-[2px] bg-[#EF4444] px-2.5 py-1 font-mono text-[0.7rem] font-bold uppercase tracking-[0.08em] text-white whitespace-nowrap">
              <Bell className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>নোটিশ বোর্ড</span>
            </div>

            <button
              type="button"
              onClick={handleSelectTickerNotice}
              className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-[#F4F4F5] transition-colors hover:text-[#F59E0B] cursor-pointer"
              title={currentTickerNotice.title}
            >
              <span className="mr-2 font-mono text-xs text-[#F59E0B]">
                [{currentTickerNotice.categoryLabel}]
              </span>
              {currentTickerNotice.title}
            </button>
          </div>

          {/* Ticker Controls */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#F4F4F5]/10 pt-2 sm:justify-end sm:border-t-0 sm:pt-0">
            <span className="font-mono text-xs text-[#F4F4F5]/55 tabular-nums">
              {tickerIndex + 1} / {NOTICES.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevTicker}
                aria-label="পূর্ববর্তী নোটিশ"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'নোটিশ স্লাইডার চালু করুন' : 'নোটিশ স্লাইডার থামান'}
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleNextTicker}
                aria-label="পরবর্তী নোটিশ"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Notice Board Section Header & Category Filters */}
      <div className="mt-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Notice Board · জরুরি আপডেট, রুটিন ও ছুটি
          </p>
          <h2
            id="notices-heading"
            className="mt-2 font-sans text-[clamp(1.75rem,2.8vw,2.5rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            কোচিং নোটিশ বোর্ড ও পরীক্ষার সময়সূচি
          </h2>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenSchedule('model-test')}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/50 bg-[#F59E0B]/10 px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] whitespace-nowrap cursor-pointer"
            >
              <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>রুটিন ও মডেল টেস্ট সূচি</span>
            </button>

            <button
              type="button"
              onClick={handleDirectPdf}
              disabled={downloadingPdf}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span>{downloadingPdf ? 'PDF তৈরি হচ্ছে...' : 'রুটিন PDF'}</span>
            </button>
          </div>

          <div
            role="group"
            aria-label="নোটিশের ধরন নির্বাচন করুন"
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1 sm:self-auto"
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
      </div>

      {/* Interactive Notice Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredNotices.map((notice) => {
          const isSelected = selectedNoticeId === notice.id;
          const isUrgent = notice.category === 'urgent';

          return (
            <article
              key={notice.id}
              className={`flex flex-col justify-between rounded-[8px] border bg-[#18181B] p-6 transition-colors duration-150 ${
                isSelected ? 'border-[#F59E0B]' : 'border-[#F4F4F5]/12 hover:border-[#F4F4F5]/30'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/10 pb-3">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span
                      className={`font-bold ${
                        isUrgent ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {notice.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-[#F4F4F5]/35">
                      ·
                    </span>
                    <span className="text-[#F4F4F5]/70">{notice.audience}</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F4F4F5]/55 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                    <span>{notice.date}</span>
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold leading-snug text-[#F4F4F5]">
                  {notice.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#F4F4F5]/75">
                  {notice.summary}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F4F5]/10 pt-4">
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#F59E0B] tabular-nums">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{notice.schedule}</span>
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedNoticeId(notice.id)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F4F4F5]/80 transition-colors hover:text-[#F59E0B] cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isSelected ? 'নির্বাচিত' : 'হাইলাইট করুন'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

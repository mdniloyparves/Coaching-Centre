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
import { DEFAULT_NOTICES } from '../constants/noticesData';
import type { NoticeItem } from '../types/coaching';
import { downloadSchedulePdf } from '../utils/generateSchedulePdf';

interface NoticeBoardProps {
  onOpenSchedule: (tab: ScheduleTab) => void;
  notices?: NoticeItem[];
}

type NoticeCategory = 'all' | 'urgent' | 'exam' | 'holiday';

const FILTER_TABS: { key: NoticeCategory; label: string }[] = [
  { key: 'all', label: 'সকল নোটিশ' },
  { key: 'urgent', label: 'জরুরি আপডেট' },
  { key: 'exam', label: 'পরীক্ষার রুটিন' },
  { key: 'holiday', label: 'ছুটির বিজ্ঞপ্তি' },
];

export default function NoticeBoard({
  onOpenSchedule,
  notices = DEFAULT_NOTICES,
}: NoticeBoardProps) {
  const [activeFilter, setActiveFilter] = useState<NoticeCategory>('all');
  const [tickerIndex, setTickerIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedNoticeId, setSelectedNoticeId] = useState<string>(
    notices[0]?.id ?? ''
  );
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const safeNotices = notices.length > 0 ? notices : DEFAULT_NOTICES;

  useEffect(() => {
    if (tickerIndex >= safeNotices.length) {
      setTickerIndex(0);
    }
    if (!safeNotices.some((n) => n.id === selectedNoticeId)) {
      setSelectedNoticeId(safeNotices[0]?.id ?? '');
    }
  }, [safeNotices, selectedNoticeId, tickerIndex]);

  const handleDirectPdf = async () => {
    try {
      setDownloadingPdf(true);
      await downloadSchedulePdf();
    } finally {
      setDownloadingPdf(false);
    }
  };

  useEffect(() => {
    if (isPaused || safeNotices.length <= 1) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % safeNotices.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [isPaused, safeNotices.length]);

  const currentTickerNotice = safeNotices[tickerIndex % safeNotices.length];

  const filteredNotices =
    activeFilter === 'all'
      ? safeNotices
      : safeNotices.filter((item) => item.category === activeFilter);

  const handlePrevTicker = () => {
    setTickerIndex((prev) => (prev - 1 + safeNotices.length) % safeNotices.length);
  };

  const handleNextTicker = () => {
    setTickerIndex((prev) => (prev + 1) % safeNotices.length);
  };

  const handleSelectTickerNotice = () => {
    setActiveFilter('all');
    if (currentTickerNotice) {
      setSelectedNoticeId(currentTickerNotice.id);
    }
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
              {tickerIndex + 1} / {safeNotices.length}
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

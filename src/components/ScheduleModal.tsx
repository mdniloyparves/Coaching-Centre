import { useEffect, useState } from 'react';
import {
  X,
  Download,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import {
  CLASS_ROUTINES,
  MODEL_TESTS,
  SCHEDULE_BATCH_FILTERS,
  type ModelTestItem,
  type ScheduleBatchFilter,
} from '../constants/scheduleData';
import { downloadSchedulePdf } from '../utils/generateSchedulePdf';
import type { BatchOption } from '../types/admission';

export type ScheduleTab = 'routine' | 'model-test';

interface ScheduleModalProps {
  isOpen: boolean;
  initialTab?: ScheduleTab;
  onClose: () => void;
  onEnrollFromSchedule: (batch: BatchOption) => void;
  modelTests?: ModelTestItem[];
}

export default function ScheduleModal({
  isOpen,
  initialTab = 'routine',
  onClose,
  onEnrollFromSchedule,
  modelTests = MODEL_TESTS,
}: ScheduleModalProps) {
  const [activeTab, setActiveTab] = useState<ScheduleTab>(initialTab);
  const [batchFilter, setBatchFilter] = useState<ScheduleBatchFilter>('all');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const filteredRoutines =
    batchFilter === 'all'
      ? CLASS_ROUTINES
      : CLASS_ROUTINES.filter((item) => item.batch === batchFilter);

  const filteredTests =
    batchFilter === 'all'
      ? modelTests
      : modelTests.filter((item) => item.batch === batchFilter);

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      await downloadSchedulePdf();
      setDownloadSuccess(true);
      window.setTimeout(() => setDownloadSuccess(false), 3500);
    } finally {
      setIsDownloading(false);
    }
  };

  const resolveBatchForForm = (): BatchOption => {
    if (batchFilter === 'HSC 1st Year' || batchFilter === 'HSC 2nd Year') {
      return batchFilter;
    }
    if (batchFilter === 'Class 6–8') {
      return 'Class 8';
    }
    if (batchFilter === 'Class 9–10') {
      return 'Class 9';
    }
    return 'HSC 1st Year';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-modal-title"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] p-5 sm:px-7 sm:py-5">
          <div>
            <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              Interactive Schedule · ডাউনলোডযোগ্য রুটিন
            </p>
            <h2
              id="schedule-modal-title"
              className="mt-1 text-xl font-bold text-[#F4F4F5] sm:text-2xl"
            >
              ক্লাস রুটিন ও আসন্ন মডেল টেস্ট সময়সূচি
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>PDF ডাউনলোড সম্পন্ন</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isDownloading ? 'তৈরি হচ্ছে...' : 'রুটিন PDF ডাউনলোড'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="সময়সূচি পপ-আপ বন্ধ করুন"
              className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Controls Bar: Tabs + Batch Filter */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#18181B] px-5 py-4 sm:px-7 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="রুটিন ও মডেল টেস্ট ট্যাব"
            className="inline-flex rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'routine'}
              onClick={() => setActiveTab('routine')}
              className={`min-h-[36px] rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'routine'
                  ? 'bg-[#F59E0B] text-[#111113]'
                  : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
              }`}
            >
              ক্লাস রুটিন ({CLASS_ROUTINES.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'model-test'}
              onClick={() => setActiveTab('model-test')}
              className={`min-h-[36px] rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'model-test'
                  ? 'bg-[#F59E0B] text-[#111113]'
                  : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
              }`}
            >
              আসন্ন মডেল টেস্ট ({MODEL_TESTS.length})
            </button>
          </div>

          {/* Batch Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SCHEDULE_BATCH_FILTERS.map((filter) => {
              const isSelected = batchFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setBatchFilter(filter.key)}
                  aria-pressed={isSelected}
                  className={`min-h-[32px] rounded-[2px] border px-2.5 py-1 font-mono text-[0.7rem] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-[#F4F4F5]/12 text-[#F4F4F5]/70 hover:border-[#F4F4F5]/30 hover:text-[#F4F4F5]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Schedule Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {activeTab === 'routine' ? (
            <div className="space-y-3">
              {filteredRoutines.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-3">
                    <span className="font-mono text-xs font-bold text-[#F59E0B]">
                      {item.batch}
                    </span>
                    <div className="mt-1 text-xs text-[#F4F4F5]/60">{item.seatLimit}</div>
                  </div>
                  <div className="sm:col-span-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>{item.days}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-xs text-[#F4F4F5]/75 tabular-nums">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>{item.time}</span>
                    </div>
                  </div>
                  <div className="sm:col-span-5">
                    <div className="flex items-start gap-2 text-sm text-[#F4F4F5]/90">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>{item.subjects}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTests.map((test) => (
                <div
                  key={test.id}
                  className="grid grid-cols-1 gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#F4F4F5] tabular-nums">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>{test.date}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-xs text-[#F4F4F5]/70 tabular-nums">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>{test.time}</span>
                    </div>
                  </div>
                  <div className="sm:col-span-5">
                    <span className="font-mono text-xs font-bold text-[#F59E0B]">
                      {test.batch}
                    </span>
                    <div className="mt-1 text-sm font-medium text-[#F4F4F5]/90">
                      {test.subjectAndTopic}
                    </div>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <span className="font-mono text-xs font-bold text-[#EF4444] tabular-nums">
                      {test.marksAndFormat}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#F4F4F5]/12 bg-[#111113] px-5 py-4 sm:flex-row sm:items-center sm:px-7">
          <p className="text-xs text-[#F4F4F5]/65">
            ১লা জানুয়ারী থেকে নতুন ব্যাচের ক্লাস শুরু · ঠিকানা: চতুর বাড়িয়া বাজার
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEnrollFromSchedule(resolveBatchForForm());
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#EF4444] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <span>ভর্তি আবেদন করুন</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

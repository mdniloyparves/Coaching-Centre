import { ArrowLeft, GraduationCap, Users } from 'lucide-react';
import type { BatchOption, StudyModeOption } from '../types/admission';
import type { PublicRosterEntry } from '../types/coaching';
import BatchRosterSection from './BatchRosterSection';

interface StudentPageProps {
  roster?: PublicRosterEntry[];
  batchCapacity?: number;
  onBackHome: () => void;
  onReserveSeat?: (batch: BatchOption, studyMode: StudyModeOption) => void;
  onOpenPortal?: () => void;
}

export default function StudentPage({
  roster,
  batchCapacity,
  onBackHome,
  onReserveSeat,
  onOpenPortal,
}: StudentPageProps) {
  return (
    <section
      id="student-page"
      aria-labelledby="student-page-heading"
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

          {onOpenPortal && (
            <button
              type="button"
              onClick={onOpenPortal}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Student Portal</span>
            </button>
          )}
        </div>

        <div className="mt-6">
          <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Special English Coaching Centre · Student Directory</span>
          </div>
          <h1
            id="student-page-heading"
            className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
          >
            Student — সকল শিক্ষার্থীর তথ্য ও ব্যাচ তালিকা
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
            শিক্ষার্থীদের Student ID ও রোল, নাম, শ্রেণি / ব্যাচ এবং ব্যাচের সময়সূচি এখানে একত্রে দেখুন ও অনুসন্ধান করুন।
          </p>
        </div>
      </div>

      {/* Total Student Information & Batch Roster */}
      <BatchRosterSection
        roster={roster}
        batchCapacity={batchCapacity}
        onReserveSeat={onReserveSeat}
      />
    </section>
  );
}

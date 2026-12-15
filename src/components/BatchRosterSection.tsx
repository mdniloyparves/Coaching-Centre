import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Lock,
  MonitorPlay,
  RotateCcw,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_BATCH_CAPACITY,
  INITIAL_STUDENTS,
} from '../constants/studentPortalData';
import type { BatchOption, StudyModeOption } from '../types/admission';
import {
  MAX_BATCH_CAPACITY,
  type PublicRosterEntry,
} from '../types/coaching';

export type RosterBatchFilter =
  | 'all'
  | 'hsc-combined'
  | 'HSC 1st Year'
  | 'HSC 2nd Year'
  | 'Class 6–8'
  | 'Class 9–10'
  | 'Online Course';

interface BatchRosterSectionProps {
  roster?: PublicRosterEntry[];
  batchCapacity?: number;
  onReserveSeat?: (batch: BatchOption, studyMode: StudyModeOption) => void;
}

interface SeatGroupDefinition {
  key: Exclude<RosterBatchFilter, 'all' | 'hsc-combined'>;
  title: string;
  subtitle: string;
  reserveBatch: BatchOption;
  reserveStudyMode: StudyModeOption;
  matches: (entry: PublicRosterEntry) => boolean;
}

const SEAT_GROUP_DEFINITIONS: SeatGroupDefinition[] = [
  {
    key: 'HSC 1st Year',
    title: 'HSC 1st Year',
    subtitle: 'ক্যাম্পাস ব্যাচ · English ও ICT',
    reserveBatch: 'HSC 1st Year',
    reserveStudyMode: 'Offline Campus',
    matches: (entry) =>
      entry.studyMode !== 'Online Course' && entry.batch === 'HSC 1st Year',
  },
  {
    key: 'HSC 2nd Year',
    title: 'HSC 2nd Year',
    subtitle: 'ক্যাম্পাস ব্যাচ · বোর্ড প্রস্তুতি',
    reserveBatch: 'HSC 2nd Year',
    reserveStudyMode: 'Offline Campus',
    matches: (entry) =>
      entry.studyMode !== 'Online Course' && entry.batch === 'HSC 2nd Year',
  },
  {
    key: 'Class 6–8',
    title: 'Class 6–8',
    subtitle: 'স্কুল ফাউন্ডেশন (৬ষ্ঠ – ৮ম)',
    reserveBatch: 'Class 8',
    reserveStudyMode: 'Offline Campus',
    matches: (entry) =>
      entry.studyMode !== 'Online Course' &&
      (entry.batch === 'Class 6' ||
        entry.batch === 'Class 7' ||
        entry.batch === 'Class 8'),
  },
  {
    key: 'Class 9–10',
    title: 'Class 9–10',
    subtitle: 'SSC প্রস্তুতি (৯ম ও ১০ম শ্রেণি)',
    reserveBatch: 'Class 9',
    reserveStudyMode: 'Offline Campus',
    matches: (entry) =>
      entry.studyMode !== 'Online Course' &&
      (entry.batch === 'Class 9' || entry.batch === 'Class 10'),
  },
  {
    key: 'Online Course',
    title: 'Online Course',
    subtitle: 'লাইভ + রেকর্ডেড · ৬ষ্ঠ – HSC',
    reserveBatch: 'HSC 1st Year',
    reserveStudyMode: 'Online Course',
    matches: (entry) => entry.studyMode === 'Online Course',
  },
];

const ROSTER_FILTER_TABS: { key: RosterBatchFilter; label: string }[] = [
  { key: 'all', label: 'All Batches (সকল)' },
  { key: 'hsc-combined', label: 'HSC 1st & 2nd Year' },
  { key: 'HSC 1st Year', label: 'HSC 1st Year' },
  { key: 'HSC 2nd Year', label: 'HSC 2nd Year' },
  { key: 'Class 6–8', label: 'Class 6–8' },
  { key: 'Class 9–10', label: 'Class 9–10' },
  { key: 'Online Course', label: 'Online Course' },
];

const FALLBACK_PUBLIC_ROSTER: PublicRosterEntry[] = INITIAL_STUDENTS.map((s) => ({
  id: s.id,
  rollNo: s.rollNo,
  name: s.name,
  batch: s.batch,
  studyMode: s.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus',
  batchTime:
    s.batchTime ||
    (s.studyMode === 'Online Course'
      ? 'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)'
      : 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)'),
  subjects: s.subjects,
}));

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliDigits(value: number | string): string {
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

function matchesBatchFilter(
  entry: PublicRosterEntry,
  filter: RosterBatchFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'hsc-combined') {
    return (
      entry.batch === 'HSC 1st Year' || entry.batch === 'HSC 2nd Year'
    );
  }
  if (filter === 'Online Course') {
    return entry.studyMode === 'Online Course';
  }
  if (filter === 'Class 6–8') {
    return (
      entry.studyMode !== 'Online Course' &&
      (entry.batch === 'Class 6' ||
        entry.batch === 'Class 7' ||
        entry.batch === 'Class 8')
    );
  }
  if (filter === 'Class 9–10') {
    return (
      entry.studyMode !== 'Online Course' &&
      (entry.batch === 'Class 9' || entry.batch === 'Class 10')
    );
  }
  return entry.studyMode !== 'Online Course' && entry.batch === filter;
}

export default function BatchRosterSection({
  roster,
  batchCapacity = MAX_BATCH_CAPACITY || DEFAULT_BATCH_CAPACITY,
  onReserveSeat,
}: BatchRosterSectionProps) {
  const [selectedBatch, setSelectedBatch] = useState<RosterBatchFilter>('all');
  const [selectedSlot, setSelectedSlot] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const safeRoster =
    Array.isArray(roster) && roster.length > 0 ? roster : FALLBACK_PUBLIC_ROSTER;
  const maxSeats = Math.max(1, batchCapacity || 20);

  const seatSummaries = useMemo(() => {
    return SEAT_GROUP_DEFINITIONS.map((group) => {
      const filled = safeRoster.filter(group.matches).length;
      const seatsLeft = Math.max(0, maxSeats - filled);
      const isFull = filled >= maxSeats;
      const fillPercent = Math.min(100, Math.round((filled / maxSeats) * 100));
      return {
        ...group,
        filled,
        seatsLeft,
        isFull,
        fillPercent,
      };
    });
  }, [safeRoster, maxSeats]);

  const availableSlots = useMemo(() => {
    const slots = new Set<string>();
    for (const entry of safeRoster) {
      if (matchesBatchFilter(entry, selectedBatch) && entry.batchTime) {
        slots.add(entry.batchTime);
      }
    }
    return Array.from(slots);
  }, [safeRoster, selectedBatch]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safeRoster.filter((entry) => {
      if (!matchesBatchFilter(entry, selectedBatch)) {
        return false;
      }
      if (selectedSlot !== 'all' && entry.batchTime !== selectedSlot) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q) ||
        entry.rollNo.toLowerCase().includes(q) ||
        entry.batch.toLowerCase().includes(q)
      );
    });
  }, [safeRoster, selectedBatch, selectedSlot, searchQuery]);

  const handleBatchSwitch = (nextBatch: RosterBatchFilter) => {
    setSelectedBatch(nextBatch);
    setSelectedSlot('all');
  };

  const resetAllFilters = () => {
    setSelectedBatch('all');
    setSelectedSlot('all');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedBatch !== 'all' ||
    selectedSlot !== 'all' ||
    searchQuery.trim() !== '';

  return (
    <section id="batch-roster" aria-labelledby="batch-roster-heading">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Live Seat Counter &amp; Roster · ব্যাচভিত্তিক আসন সংখ্যা ও তালিকা
          </p>
          <h2
            id="batch-roster-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            ব্যাচভিত্তিক লাইভ আসন সংখ্যা ও শিক্ষার্থী তালিকা
          </h2>
          <p className="mt-2 max-w-[680px] text-base text-[#F4F4F5]/70">
            প্রতিটি ব্যাচে সর্বোচ্চ{' '}
            <span className="font-semibold text-[#F59E0B]">
              {toBengaliDigits(maxSeats)} জন
            </span>{' '}
            শিক্ষার্থী ভর্তি নেওয়া হয়। নিচে প্রতিটি শ্রেণি ও অনলাইন ব্যাচের বর্তমান
            ভর্তি ও খালি আসন সংখ্যা দেখুন।
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] px-4 py-2.5 text-xs text-[#F4F4F5]/80 lg:self-auto">
          <Users className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          <span className="font-mono tabular-nums">
            মোট সক্রিয় শিক্ষার্থী:{' '}
            <strong className="text-[#F59E0B]">
              {toBengaliDigits(safeRoster.length)} জন
            </strong>
          </span>
        </div>
      </div>

      {/* Live Seat Counter Cards (Max 20 per batch) */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {seatSummaries.map((group) => {
          const isSelected = selectedBatch === group.key;
          return (
            <div
              key={group.key}
              className={`flex flex-col justify-between rounded-[8px] border bg-[#18181B] p-5 transition-colors duration-150 ${
                group.isFull
                  ? 'border-red-500/45'
                  : isSelected
                    ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]/40'
                    : 'border-[#F4F4F5]/12 hover:border-[#F59E0B]/45'
              }`}
            >
              <div>
                <button
                  type="button"
                  onClick={() =>
                    handleBatchSwitch(isSelected ? 'all' : group.key)
                  }
                  aria-pressed={isSelected}
                  className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#F59E0B]">
                      {group.title}
                    </span>
                    {group.key === 'Online Course' && (
                      <MonitorPlay
                        className="h-4 w-4 shrink-0 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#F4F4F5]/60">{group.subtitle}</p>

                  {/* Seat Counter Readout */}
                  <div className="mt-4">
                    {group.isFull ? (
                      <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-red-400 tabular-nums">
                        <AlertTriangle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>Full ({group.filled} / {maxSeats})</span>
                      </div>
                    ) : (
                      <div className="font-mono text-sm font-bold text-[#F4F4F5] tabular-nums">
                        {group.filled} / {maxSeats}{' '}
                        <span className="text-xs font-normal text-[#F4F4F5]/70">
                          Seats Filled
                        </span>
                      </div>
                    )}

                    <p
                      className={`mt-1 font-mono text-xs font-semibold tabular-nums ${
                        group.isFull ? 'text-red-300' : 'text-emerald-400'
                      }`}
                    >
                      {group.isFull
                        ? 'ব্যাচ পূর্ণ (নতুন আসন খালি নেই)'
                        : `${group.seatsLeft} Seats Left · ${toBengaliDigits(
                            group.seatsLeft
                          )}টি আসন খালি`}
                    </p>
                  </div>

                  {/* Capacity Progress Bar */}
                  <div
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-full overflow-hidden rounded-[2px] bg-[#111113]"
                  >
                    <div
                      className={`h-full transition-all duration-300 ${
                        group.isFull ? 'bg-red-400' : 'bg-[#F59E0B]'
                      }`}
                      style={{ width: `${group.fillPercent}%` }}
                    />
                  </div>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F4F4F5]/10 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    handleBatchSwitch(isSelected ? 'all' : group.key)
                  }
                  className="font-mono text-[11px] font-semibold text-[#F4F4F5]/75 hover:text-[#F59E0B] cursor-pointer"
                >
                  {isSelected ? 'সব ব্যাচ দেখুন' : 'তালিকা দেখুন'}
                </button>

                {onReserveSeat && !group.isFull && (
                  <button
                    type="button"
                    onClick={() =>
                      onReserveSeat(group.reserveBatch, group.reserveStudyMode)
                    }
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#F59E0B] hover:underline cursor-pointer"
                  >
                    <span>ভর্তি আবেদন</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Privacy Notice + Filter & Search Controls */}
      <div className="mt-8 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#F4F4F5]/12 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F4F4F5]/75 sm:items-center">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400 sm:mt-0"
              aria-hidden="true"
            />
            <span>
              গোপনীয়তা সুরক্ষিত রোস্টার: শিক্ষার্থীর{' '}
              <strong className="text-[#F4F4F5]">
                নাম, আইডি/রোল, শ্রেণি/ব্যাচ ও ক্লাস সময়
              </strong>{' '}
              ব্যতীত কোনো ফোন নম্বর, ঠিকানা বা লগইন পিন এখানে প্রদর্শিত হয় না।
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#F59E0B] tabular-nums shrink-0">
            প্রদর্শিত হচ্ছে: {toBengaliDigits(filteredRoster.length)} জন
          </span>
        </div>

        {/* Batch Tabs */}
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="শ্রেণি ও ব্যাচ অনুযায়ী শিক্ষার্থী ফিল্টার করুন"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ROSTER_FILTER_TABS.map((tab) => {
              const active = selectedBatch === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleBatchSwitch(tab.key)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-[2px] border px-3 py-1.5 font-mono text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113]'
                      : 'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/75 hover:border-[#F59E0B]/50 hover:text-[#F4F4F5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search + Batch Schedule Slot Dropdown */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[460px]">
            <select
              aria-label="ব্যাচের সময়সূচি অনুযায়ী ফিল্টার করুন"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">সকল ব্যাচ স্লট ({availableSlots.length})</option>
              {availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F4F4F5]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="নাম বা স্টুডেন্ট আইডি/রোল..."
                aria-label="নাম বা স্টুডেন্ট আইডি দিয়ে শিক্ষার্থী খুঁজুন"
                className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-2 pr-8 pl-9 text-xs text-[#F4F4F5] placeholder-[#F4F4F5]/40 focus:border-[#F59E0B] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="অনুসন্ধান মুছুন"
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#F4F4F5]/60 hover:text-[#F59E0B] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Roster List */}
        {filteredRoster.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#F4F4F5]/15 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-[#F59E0B]">
                  <th className="py-3 pr-4">Student ID &amp; রোল</th>
                  <th className="py-3 pr-4">শিক্ষার্থীর নাম</th>
                  <th className="py-3 pr-4">শ্রেণি / ব্যাচ</th>
                  <th className="py-3">ব্যাচের সময়সূচি / স্লট</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]/10 text-sm">
                {filteredRoster.map((student) => (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-[#111113]/70"
                  >
                    <td className="py-3.5 pr-4 align-top font-mono text-xs tabular-nums">
                      <span className="font-bold text-[#F59E0B]">
                        {student.id}
                      </span>
                      <span className="mx-1.5 text-[#F4F4F5]/30" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-[#F4F4F5]/75">
                        রোল: {student.rollNo}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 align-top font-semibold text-[#F4F4F5]">
                      {student.name}
                    </td>
                    <td className="py-3.5 pr-4 align-top text-xs text-[#F4F4F5]/85">
                      <span className="font-semibold text-[#F4F4F5]">
                        {student.batch}
                      </span>
                      <span className="mx-1.5 text-[#F4F4F5]/30" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={
                          student.studyMode === 'Online Course'
                            ? 'font-mono text-emerald-400'
                            : 'font-mono text-[#F4F4F5]/65'
                        }
                      >
                        {student.studyMode}
                      </span>
                    </td>
                    <td className="py-3.5 align-top text-xs text-[#F4F4F5]/75">
                      <div className="flex items-start gap-1.5">
                        <Clock
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]/80"
                          aria-hidden="true"
                        />
                        <span>{student.batchTime}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-[6px] border border-[#F4F4F5]/10 bg-[#111113] px-4 py-10 text-center">
            <p className="text-sm font-semibold text-[#F4F4F5]">
              নির্বাচিত ব্যাচ বা অনুসন্ধানের সাথে মিলে এমন কোনো শিক্ষার্থী পাওয়া যায়নি।
            </p>
            <p className="mt-1 text-xs text-[#F4F4F5]/60">
              নাম, স্টুডেন্ট আইডি বা ব্যাচ ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#F59E0B] px-4 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>সকল ফিল্টার রিসেট করুন</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

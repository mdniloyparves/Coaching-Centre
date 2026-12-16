import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  FileText,
  PlayCircle,
  Smartphone,
  Video,
} from 'lucide-react';
import {
  BOARD_SUBJECTS,
  getSubjectsByLevel,
} from '../constants/boardQuestionsData';
import {
  ONLINE_PAYMENT_NUMBER,
  type BatchOption,
  type StudyModeOption,
} from '../types/admission';
import type { BoardExamItem, BoardPaperSubject } from '../types/coaching';
import GlowCard from './GlowCard';
import type { ScheduleTab } from './ScheduleModal';

interface CoursesProps {
  onSelectCourse: (batch: BatchOption, studyMode?: StudyModeOption) => void;
  onOpenSchedule: (tab: ScheduleTab) => void;
  onOpenBoardSubject: (subject: BoardPaperSubject) => void;
  boardExams?: BoardExamItem[];
}

export default function Courses({
  onSelectCourse,
  onOpenSchedule,
  onOpenBoardSubject,
  boardExams = [],
}: CoursesProps) {
  const sscSubjects = getSubjectsByLevel('SSC');
  const hscSubjects = getSubjectsByLevel('HSC');

  const countForSubject = (subjectId: string) =>
    boardExams.filter((item) => item.subjectId === subjectId).length;

  return (
    <section id="courses">
      <div className="mb-10 flex flex-col justify-between gap-6 sm:mb-12 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Academic Matrix · 02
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
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-[2px] border border-[#F59E0B]/50 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors duration-200 hover:bg-[#F59E0B] hover:text-[#111113] sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>ক্লাস রুটিন ও মডেল টেস্ট সূচি</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Card 1: HSC Academic Program */}
        <GlowCard
          wrapperClassName="lg:col-span-7"
          cardClassName="bg-[#18181B] p-6 sm:p-10"
          floatDelayMs={0}
          accentTone="amber"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B] transition-colors duration-200 group-hover:text-[#FBBF24]">
                Program 01
              </div>
              <span
                aria-hidden="true"
                className="h-1.5 w-8 rounded-full bg-[#F59E0B]/35 transition-all duration-200 group-hover:w-14 group-hover:bg-[#F59E0B]"
              />
            </div>
            <h3 className="mt-2 mb-3 text-2xl font-bold text-[#F4F4F5] transition-colors duration-200 group-hover:text-white sm:text-[1.75rem]">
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
              <li className="flex items-center gap-3 transition-transform duration-200 group-hover:translate-x-0.5">
                <span className="text-[#F59E0B]">✓</span>
                <span>বোর্ড পরীক্ষা-ভিত্তিক পূর্ণাঙ্গ প্রস্তুতি (Exam-focused preparation)</span>
              </li>
              <li className="flex items-center gap-3 transition-transform duration-200 group-hover:translate-x-0.5">
                <span className="text-[#F59E0B]">✓</span>
                <span>সহজবোধ্য ও আপডেটেড স্পেশাল লেকচার শিট</span>
              </li>
              <li className="flex items-center gap-3 transition-transform duration-200 group-hover:translate-x-0.5">
                <span className="text-[#F59E0B]">✓</span>
                <span>অধ্যায়ভিত্তিক ও চূড়ান্ত নিয়মিত মডেল টেস্ট</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onSelectCourse('HSC 1st Year', 'Offline Campus')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-[opacity,box-shadow] duration-200 hover:opacity-90 group-hover:shadow-[0_8px_24px_-6px_rgba(245,158,11,0.45)] whitespace-nowrap cursor-pointer"
            >
              HSC 1st Year ভর্তি
            </button>
            <button
              type="button"
              onClick={() => onSelectCourse('HSC 2nd Year', 'Offline Campus')}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 bg-transparent px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F4F5] transition-colors duration-200 hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              HSC 2nd Year ভর্তি
            </button>
          </div>
        </GlowCard>

        {/* Card 2: School Academic Program */}
        <GlowCard
          wrapperClassName="lg:col-span-5"
          cardClassName="bg-[#18181B] p-6 sm:p-10"
          floatDelayMs={-2400}
          accentTone="emerald"
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-emerald-400 transition-colors duration-200 group-hover:text-emerald-300">
                Program 02
              </div>
              <span
                aria-hidden="true"
                className="h-1.5 w-8 rounded-full bg-emerald-400/35 transition-all duration-200 group-hover:w-14 group-hover:bg-emerald-400"
              />
            </div>
            <h3 className="mt-2 mb-3 text-2xl font-bold text-[#F4F4F5] transition-colors duration-200 group-hover:text-white sm:text-[1.75rem]">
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
            onClick={() => onSelectCourse('Class 9', 'Offline Campus')}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-[opacity,box-shadow] duration-200 hover:opacity-90 group-hover:shadow-[0_8px_24px_-6px_rgba(245,158,11,0.45)] whitespace-nowrap cursor-pointer"
          >
            স্কুল ব্যাচে আবেদন করুন
          </button>
        </GlowCard>

        {/* Card 3: Online Course Program (Live + Recorded + bKash/Nagad Steps) */}
        <GlowCard
          wrapperClassName="lg:col-span-12"
          cardClassName="bg-[#18181B] p-6 sm:p-10"
          floatDelayMs={-1200}
          accentTone="amber"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left Details: Live Classes, Recorded Videos, PDF Sheets, Weekly Model Tests */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B] transition-colors duration-200 group-hover:text-[#FBBF24]">
                      Program 03 · Online Course
                    </span>
                    <span className="rounded-[2px] border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-300">
                      Live + Recorded
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-8 rounded-full bg-[#F59E0B]/35 transition-all duration-200 group-hover:w-14 group-hover:bg-[#F59E0B]"
                  />
                </div>

                <h3 className="mt-2 mb-2 text-2xl font-bold text-[#F4F4F5] transition-colors duration-200 group-hover:text-white sm:text-[1.75rem]">
                  Online Course — ঘরে বসেই পূর্ণাঙ্গ প্রস্তুতি
                </h3>
                <p className="font-mono text-sm text-[#F59E0B]">
                  HSC (English &amp; ICT) ও Class 6–10 · দেশের যেকোনো প্রান্ত থেকে অংশগ্রহণযোগ্য
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#F4F4F5]/12 pt-6 sm:grid-cols-2">
                  <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113]/80 p-4 transition-colors duration-200 group-hover:border-[#F59E0B]/30">
                    <div className="flex items-center gap-2.5 text-sm font-bold text-[#F4F4F5]">
                      <Video className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>লাইভ ক্লাস (Live Classes)</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]/70">
                      নির্ধারিত রুটিনে সরাসরি ইন্টার‍্যাক্টিভ লাইভ ক্লাস ও তাৎক্ষণিক প্রশ্নোত্তর।
                    </p>
                  </div>

                  <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113]/80 p-4 transition-colors duration-200 group-hover:border-emerald-400/30">
                    <div className="flex items-center gap-2.5 text-sm font-bold text-[#F4F4F5]">
                      <PlayCircle
                        className="h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>রেকর্ডেড ভিডিও (Recorded Videos)</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]/70">
                      প্রতিটি লাইভ ক্লাসের HD রেকর্ডেড ভিডিও ব্যাকআপ — সুবিধামতো সময়ে বারবার রিভিশন।
                    </p>
                  </div>

                  <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113]/80 p-4 transition-colors duration-200 group-hover:border-[#F59E0B]/30">
                    <div className="flex items-center gap-2.5 text-sm font-bold text-[#F4F4F5]">
                      <FileText className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                      <span>PDF লেকচার শিট (PDF Sheets)</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]/70">
                      অধ্যায়ভিত্তিক ১০+ গুরুত্বপূর্ণ নিয়ম ও সমাধানসমৃদ্ধ সুরক্ষিত PDF নোটস ডাউনলোড।
                    </p>
                  </div>

                  <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113]/80 p-4 transition-colors duration-200 group-hover:border-emerald-400/30">
                    <div className="flex items-center gap-2.5 text-sm font-bold text-[#F4F4F5]">
                      <ClipboardCheck
                        className="h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>সাপ্তাহিক মডেল টেস্ট (Model Tests)</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]/70">
                      প্রতি সপ্তাহে বোর্ড-স্ট্যান্ডার্ড অনলাইন পরীক্ষা, ফলাফল বিশ্লেষণ ও সলভ ক্লাস।
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: bKash / Nagad Payment Steps + Enroll CTA */}
            <div className="flex flex-col justify-between rounded-[6px] border border-[#F59E0B]/30 bg-[#111113] p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F5]/12 pb-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                    <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>bKash / Nagad পেমেন্ট ধাপসমূহ</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-emerald-400 tabular-nums">
                    {ONLINE_PAYMENT_NUMBER}
                  </span>
                </div>

                <ol className="mt-4 space-y-3.5 text-xs leading-relaxed text-[#F4F4F5]/80">
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#F59E0B]/15 font-mono text-[11px] font-bold text-[#F59E0B]">
                      ০১
                    </span>
                    <span>
                      নিচের বাটনে ক্লিক করে ভর্তি ফর্মে{' '}
                      <strong className="text-[#F4F4F5]">Online Course</strong>, শ্রেণি ও
                      বিষয় নির্বাচন করুন।
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#F59E0B]/15 font-mono text-[11px] font-bold text-[#F59E0B]">
                      ০২
                    </span>
                    <span>
                      <strong className="text-[#F4F4F5]">bKash বা Nagad (Send Money)</strong>{' '}
                      করুন{' '}
                      <span className="font-mono font-bold text-[#F59E0B] tabular-nums">
                        {ONLINE_PAYMENT_NUMBER}
                      </span>{' '}
                      নম্বরে (রেফারেন্সে শিক্ষার্থীর নাম লিখুন)।
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-emerald-400/15 font-mono text-[11px] font-bold text-emerald-300">
                      ০৩
                    </span>
                    <span>
                      পেমেন্টের <strong className="text-[#F4F4F5]">Transaction ID (TrxID)</strong>{' '}
                      ফর্মে লিখুন অথবা কনফার্মেশন কার্ড থেকে{' '}
                      <strong className="text-[#F4F4F5]">WhatsApp</strong>-এ পাঠিয়ে সাথে
                      সাথে ক্লাস অ্যাক্সেস নিন।
                    </span>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => onSelectCourse('HSC 1st Year', 'Online Course')}
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-[opacity,box-shadow] duration-200 hover:opacity-90 group-hover:shadow-[0_8px_24px_-6px_rgba(245,158,11,0.45)] whitespace-nowrap cursor-pointer"
              >
                Online Course-এ আবেদন করুন
              </button>
            </div>
          </div>
        </GlowCard>

        {/* Card 4: SSC & HSC Board Question & Solution Bank */}
        <GlowCard
          wrapperClassName="lg:col-span-12"
          cardClassName="bg-[#18181B] p-6 sm:p-10"
          floatDelayMs={-600}
          accentTone="amber"
        >
          <div id="board-question-bank" className="scroll-mt-24">
            <div className="flex flex-col justify-between gap-4 border-b border-[#F4F4F5]/12 pb-6 md:flex-row md:items-end">
              <div>
                <div className="flex items-center gap-2 font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>SSC &amp; HSC Board Question Bank</span>
                </div>
                <h3 className="mt-2 text-2xl font-bold text-[#F4F4F5] sm:text-[1.75rem]">
                  SSC ও HSC বোর্ড প্রশ্ন ও সমাধান ব্যাংক
                </h3>
                <p className="mt-1.5 text-sm text-[#F4F4F5]/75">
                  যেকোনো বিষয়ের উপর ক্লিক করে সকল শিক্ষা বোর্ড (Dhaka, Jashore, Rajshahi, Cumilla...) এবং সালভিত্তিক প্রশ্ন ও সমাধান PDF দেখুন ও ডাউনলোড করুন।
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenBoardSubject(BOARD_SUBJECTS[0])}
                className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-4 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>সকল বোর্ড প্রশ্ন দেখুন</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* SSC Subjects */}
              <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113]/85 p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[#F4F4F5]/10 pb-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    SSC Board Questions &amp; Solutions
                  </span>
                  <span className="font-mono text-[11px] text-[#F4F4F5]/60">
                    {sscSubjects.length} Subjects
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {sscSubjects.map((subject) => {
                    const count = countForSubject(subject.id);
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => onOpenBoardSubject(subject)}
                        className="group/sub flex items-center justify-between gap-2 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] px-4 py-3 text-left transition-all duration-150 hover:border-[#F59E0B] hover:bg-[#18181B]/90 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#F4F4F5] transition-colors group-hover/sub:text-[#F59E0B]">
                            SSC {subject.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-[#F4F4F5]/60">
                            Code {subject.subjectCode} · {count} Papers
                          </div>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[#F59E0B] transition-transform group-hover/sub:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* HSC Subjects */}
              <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113]/85 p-5">
                <div className="mb-4 flex items-center justify-between border-b border-[#F4F4F5]/10 pb-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-emerald-400">
                    HSC Board Questions &amp; Solutions
                  </span>
                  <span className="font-mono text-[11px] text-[#F4F4F5]/60">
                    {hscSubjects.length} Subjects
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {hscSubjects.map((subject) => {
                    const count = countForSubject(subject.id);
                    return (
                      <button
                        key={subject.id}
                        type="button"
                        onClick={() => onOpenBoardSubject(subject)}
                        className="group/sub flex items-center justify-between gap-2 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] px-4 py-3 text-left transition-all duration-150 hover:border-emerald-400 hover:bg-[#18181B]/90 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#F4F4F5] transition-colors group-hover/sub:text-emerald-300">
                            HSC {subject.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-[#F4F4F5]/60">
                            Code {subject.subjectCode} · {count} Papers
                          </div>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-emerald-400 transition-transform group-hover/sub:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </GlowCard>
      </div>
    </section>
  );
}


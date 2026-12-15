import { useEffect, useState } from 'react';
import {
  UserCheck,
  BookOpenCheck,
  TrendingUp,
  LogIn,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  KeyRound,
  User,
  Flame,
  Award,
  Check,
} from 'lucide-react';
import {
  DEMO_STUDENTS,
  type AttendanceStatus,
  type StudentProfile,
} from '../constants/studentPortalData';
import {
  getLastSevenDaySlots,
  getStreakMotivationMessage,
  recordDailyStudentLogin,
  type StudyStreakRecord,
} from '../utils/studyStreak';

type PortalTab = 'attendance' | 'assignments' | 'exams';

const BENGALI_NUMERALS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliDigits(value: number | string): string {
  return String(value)
    .split('')
    .map((ch) => {
      const idx = Number(ch);
      return Number.isInteger(idx) && ch >= '0' && ch <= '9'
        ? BENGALI_NUMERALS[idx]
        : ch;
    })
    .join('');
}

function getAttendanceBadge(status: AttendanceStatus) {
  if (status === 'present') {
    return {
      icon: CheckCircle2,
      textClass: 'text-emerald-400',
    };
  }
  if (status === 'excused') {
    return {
      icon: Clock,
      textClass: 'text-[#F59E0B]',
    };
  }
  return {
    icon: XCircle,
    textClass: 'text-red-400',
  };
}

interface StudentPortalProps {
  activeStudent?: StudentProfile | null;
  onStudentSessionChange?: (
    student: StudentProfile | null,
    token: string | null
  ) => void;
}

export default function StudentPortal({
  activeStudent: controlledStudent,
  onStudentSessionChange,
}: StudentPortalProps) {
  const [internalStudent, setInternalStudent] = useState<StudentProfile | null>(
    null
  );
  const activeStudent =
    controlledStudent !== undefined ? controlledStudent : internalStudent;

  const [studyStreak, setStudyStreak] = useState<StudyStreakRecord | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab>('attendance');
  const [studentIdInput, setStudentIdInput] = useState('SECC-2026-101');
  const [pinInput, setPinInput] = useState('6697');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (activeStudent) {
      setStudyStreak(recordDailyStudentLogin(activeStudent.id));
    } else {
      setStudyStreak(null);
    }
  }, [activeStudent?.id]);

  const activateStudentSession = (
    student: StudentProfile,
    token: string | null = null
  ) => {
    const streak = recordDailyStudentLogin(student.id);
    setInternalStudent(student);
    onStudentSessionChange?.(student, token);
    setStudyStreak(streak);
    setActiveTab('attendance');
  };

  const performServerLogin = async (
    studentId: string,
    pin: string,
    fallbackDemo?: StudentProfile
  ) => {
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const response = await fetch('/api/student-portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, pin }),
      });

      const data = (await response.json()) as {
        student?: StudentProfile;
        studentToken?: string;
        error?: string;
      };

      if (!response.ok || !data.student) {
        if (fallbackDemo && response.status >= 500) {
          activateStudentSession(fallbackDemo, null);
          return;
        }
        setLoginError(
          data.error ||
            'সঠিক স্টুডেন্ট আইডি ও পিন দিন অথবা নিচের ডেমো প্রোফাইলগুলোর যেকোনো একটি নির্বাচন করুন।'
        );
        return;
      }

      activateStudentSession(data.student, data.studentToken ?? null);
    } catch {
      if (fallbackDemo) {
        activateStudentSession(fallbackDemo, null);
        return;
      }
      setLoginError(
        'লগইন যাচাই করা যায়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoggingIn) return;

    const cleanedId = studentIdInput.trim().toUpperCase();
    const cleanedPin = pinInput.trim();
    if (!cleanedId || !cleanedPin) {
      setLoginError(
        'সঠিক স্টুডেন্ট আইডি ও পিন দিন অথবা নিচের ডেমো প্রোফাইলগুলোর যেকোনো একটি নির্বাচন করুন।'
      );
      return;
    }

    await performServerLogin(cleanedId, cleanedPin);
  };

  const handleDemoSelect = async (student: StudentProfile) => {
    if (isLoggingIn) return;
    setStudentIdInput(student.id);
    setPinInput(student.pin);
    await performServerLogin(student.id, student.pin, student);
  };

  const handleLogout = () => {
    setInternalStudent(null);
    onStudentSessionChange?.(null, null);
    setStudyStreak(null);
    setLoginError('');
  };

  return (
    <section id="portal" aria-labelledby="portal-heading">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Student Portal · শিক্ষার্থী ও অভিভাবক ড্যাশবোর্ড
          </p>
          <h2
            id="portal-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            উপস্থিতি, অ্যাসাইনমেন্ট ও পরীক্ষার ফলাফল পোর্টাল
          </h2>
          <p className="mt-2 max-w-[660px] text-base text-[#F4F4F5]/70">
            ভর্তিকৃত শিক্ষার্থী ও অভিভাবকগণ স্টুডেন্ট আইডি ও পিন দিয়ে নিয়মিত ক্লাস উপস্থিতি,
            লেকচার শিট নম্বর এবং মডেল টেস্টের অগ্রগতি দেখতে পারবেন।
          </p>
        </div>

        {activeStudent && (
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold text-[#F4F4F5] transition-colors hover:border-[#EF4444] hover:text-[#EF4444] sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>লগআউট করুন</span>
          </button>
        )}
      </div>

      {!activeStudent ? (
        /* Login Mock Card */
        <div className="grid grid-cols-1 gap-8 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10 lg:grid-cols-12">
          {/* Left: Login Form */}
          <div className="lg:col-span-6">
            <div className="border-b border-[#F4F4F5]/10 pb-4">
              <h3 className="text-xl font-bold text-[#F4F4F5]">শিক্ষার্থী পোর্টাল লগইন</h3>
              <p className="mt-1 text-sm text-[#F4F4F5]/65">
                আপনার নির্ধারিত স্টুডেন্ট আইডি ও ৪ ডিজিটের পিন নম্বর প্রবেশ করান।
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="portal-student-id"
                  className="mb-1.5 block text-sm font-semibold text-[#F4F4F5]"
                >
                  স্টুডেন্ট আইডি (Student ID)
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-student-id"
                    type="text"
                    value={studentIdInput}
                    onChange={(e) => {
                      setStudentIdInput(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="SECC-2026-101"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-3 pr-4 pl-10 font-mono text-sm text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="portal-pin"
                  className="mb-1.5 block text-sm font-semibold text-[#F4F4F5]"
                >
                  পিন নম্বর (PIN)
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-pin"
                    type="password"
                    inputMode="numeric"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="৪ ডিজিটের পিন"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-3 pr-4 pl-10 font-mono text-sm text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              {loginError && (
                <p className="flex items-start gap-2 rounded-[4px] border border-red-600/30 bg-red-600/10 p-3 text-xs text-red-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{loginError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isLoggingIn ? 'যাচাই হচ্ছে...' : 'ড্যাশবোর্ডে প্রবেশ করুন'}</span>
              </button>
            </form>
          </div>

          {/* Right: Quick Demo Accounts */}
          <div className="flex flex-col justify-between border-t border-[#F4F4F5]/10 pt-6 lg:col-span-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
                Demo Preview · এক ক্লিকে ডেমো ড্যাশবোর্ড দেখুন
              </p>
              <h4 className="mt-2 text-lg font-bold text-[#F4F4F5]">
                নমুনা শিক্ষার্থী প্রোফাইল নির্বাচন করুন
              </h4>
              <p className="mt-1 text-sm text-[#F4F4F5]/65">
                পোর্টালটি কীভাবে কাজ করে তা যাচাই করতে নিচের যেকোনো শিক্ষার্থীর প্রোফাইলে ক্লিক করুন।
              </p>

              <div className="mt-5 space-y-3">
                {DEMO_STUDENTS.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleDemoSelect(student)}
                    className="flex w-full items-center justify-between gap-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4 text-left transition-colors hover:border-[#F59E0B] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#F4F4F5]">
                        <span>{student.name}</span>
                        <span aria-hidden="true" className="text-[#F4F4F5]/35">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[#F59E0B]">{student.batch}</span>
                      </div>
                      <div className="mt-1 font-mono text-xs text-[#F4F4F5]/60 tabular-nums">
                        ID: {student.id} · PIN: {student.pin}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#F59E0B]">
                      প্রবেশ →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 border-t border-[#F4F4F5]/10 pt-4 text-xs text-[#F4F4F5]/55">
              অভিভাবকগণ শিক্ষার্থীর আইডি ব্যবহার করে বাসা থেকেই ক্লাস উপস্থিতি ও মডেল টেস্ট ফলাফল
              পর্যবেক্ষণ করতে পারেন।
            </p>
          </div>
        </div>
      ) : (
        /* Authenticated Student Dashboard */
        <div className="overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B]">
          {/* Student Identity Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] p-6 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F59E0B] tabular-nums">
                <span>ID: {activeStudent.id}</span>
                <span aria-hidden="true" className="text-[#F4F4F5]/35">
                  ·
                </span>
                <span>রোল: {activeStudent.rollNo}</span>
                <span aria-hidden="true" className="text-[#F4F4F5]/35">
                  ·
                </span>
                <span>{activeStudent.batch}</span>
              </div>
              <h3 className="mt-1.5 text-2xl font-bold text-[#F4F4F5]">
                {activeStudent.name}
              </h3>
              <p className="mt-0.5 text-sm text-[#F4F4F5]/70">
                বিষয়সমূহ: {activeStudent.subjects} · অভিভাবক: {activeStudent.guardianMobile}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              {studyStreak && (
                <div
                  aria-label="দৈনিক স্টাডি স্ট্রিক ব্যাজ"
                  className="flex items-center gap-3 rounded-[6px] border border-[#F59E0B]/45 bg-[#18181B] px-4 py-2.5 shadow-sm"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B]/15 text-[#F59E0B]">
                    <Flame className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-xl font-bold leading-none text-[#F59E0B] tabular-nums">
                        {toBengaliDigits(studyStreak.currentStreak)} দিন
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F4F4F5]/75">
                        Study Streak
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#F4F4F5]/65 tabular-nums">
                      সেরা: {toBengaliDigits(studyStreak.bestStreak)} দিন ·{' '}
                      <span className="text-emerald-400">
                        {studyStreak.justIncrementedToday
                          ? '+১ দিন যুক্ত হয়েছে'
                          : 'আজকের চেক-ইন সম্পন্ন'}
                      </span>
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {DEMO_STUDENTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleDemoSelect(s)}
                    className={`rounded-[2px] border px-3 py-1.5 font-sans text-xs font-semibold transition-colors cursor-pointer ${
                      s.id === activeStudent.id
                        ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                        : 'border-[#F4F4F5]/12 text-[#F4F4F5]/65 hover:border-[#F4F4F5]/30 hover:text-[#F4F4F5]'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Daily Study Streak Continuity Strip */}
          {studyStreak && (
            <div className="flex flex-col justify-between gap-4 border-b border-[#F4F4F5]/12 bg-gradient-to-r from-[#043628]/35 via-[#18181B] to-[#18181B] px-6 py-4 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-start gap-3">
                <Award
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-[#F4F4F5]">
                    দৈনিক পড়াশোনার ধারাবাহিকতা ({toBengaliDigits(studyStreak.currentStreak)}{' '}
                    দিনের স্ট্রিক)
                  </p>
                  <p className="mt-0.5 text-xs text-[#F4F4F5]/75">
                    {getStreakMotivationMessage(studyStreak.currentStreak)}
                  </p>
                </div>
              </div>

              <div
                aria-label="গত ৭ দিনের লগইন ধারাবাহিকতা"
                className="flex items-center gap-1.5 self-start sm:self-auto"
              >
                {getLastSevenDaySlots(studyStreak.checkedDates).map((slot) => (
                  <div
                    key={slot.dateKey}
                    className="flex flex-col items-center gap-1"
                  >
                    <div
                      title={slot.dateKey}
                      className={`flex h-8 w-8 items-center justify-center rounded-[4px] border text-xs font-bold transition-colors ${
                        slot.completed
                          ? slot.isToday
                            ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113] shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                            : 'border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#F59E0B]'
                          : 'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/30'
                      }`}
                    >
                      {slot.completed ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <span aria-hidden="true">·</span>
                      )}
                    </div>
                    <span
                      className={`font-mono text-[10px] ${
                        slot.isToday
                          ? 'font-bold text-[#F59E0B]'
                          : 'text-[#F4F4F5]/55'
                      }`}
                    >
                      {slot.dayLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3 Summary KPI Cards */}
          <div className="grid grid-cols-1 divide-y divide-[#F4F4F5]/12 border-b border-[#F4F4F5]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                  Attendance · উপস্থিতি
                </span>
                <UserCheck className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-[#F4F4F5] tabular-nums">
                {toBengaliDigits(activeStudent.attendancePercent)}%
              </div>
              <p className="mt-1 text-xs text-[#F4F4F5]/65 tabular-nums">
                মোট {toBengaliDigits(activeStudent.totalClasses)} দিনের মধ্যে{' '}
                {toBengaliDigits(activeStudent.classesAttended)} দিন উপস্থিত
              </p>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                  Assignments · শিট ও হোমওয়ার্ক
                </span>
                <BookOpenCheck className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-[#F4F4F5] tabular-nums">
                {toBengaliDigits(activeStudent.assignmentAvgPercent)}%
              </div>
              <p className="mt-1 text-xs text-[#F4F4F5]/65">
                জমাকৃত সকল অ্যাসাইনমেন্টের গড় নম্বর
              </p>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                  Exam Progress · মডেল টেস্ট গড়
                </span>
                <TrendingUp className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-[#F59E0B] tabular-nums">
                {toBengaliDigits(activeStudent.examAvgScore)} / ১০০
              </div>
              <p className="mt-1 text-xs text-emerald-400 font-semibold tabular-nums">
                {activeStudent.examDelta}
              </p>
            </div>
          </div>

          {/* Dashboard Sub-Navigation Tabs */}
          <div className="border-b border-[#F4F4F5]/12 bg-[#111113]/60 px-6 py-3 sm:px-8">
            <div
              role="tablist"
              aria-label="শিক্ষার্থী পোর্টাল বিভাগ"
              className="inline-flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'attendance'}
                onClick={() => setActiveTab('attendance')}
                className={`min-h-[36px] rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'attendance'
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                ক্লাস উপস্থিতি ({toBengaliDigits(activeStudent.attendanceLog.length)})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'assignments'}
                onClick={() => setActiveTab('assignments')}
                className={`min-h-[36px] rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'assignments'
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                অ্যাসাইনমেন্ট গ্রেড ({toBengaliDigits(activeStudent.assignments.length)})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'exams'}
                onClick={() => setActiveTab('exams')}
                className={`min-h-[36px] rounded-[2px] px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'exams'
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                পরীক্ষার অগ্রগতি ({toBengaliDigits(activeStudent.exams.length)})
              </button>
            </div>
          </div>

          {/* Tab Panel Content */}
          <div className="p-6 sm:p-8">
            {activeTab === 'attendance' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F4F4F5]/12 font-mono text-xs uppercase tracking-[0.08em] text-[#F59E0B]">
                      <th className="py-3 pr-4 font-bold">তারিখ ও বার</th>
                      <th className="py-3 pr-4 font-bold">পাঠদানের বিষয়</th>
                      <th className="py-3 text-right font-bold">উপস্থিতি অবস্থা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F4F5]/10">
                    {activeStudent.attendanceLog.map((record) => {
                      const badge = getAttendanceBadge(record.status);
                      const StatusIcon = badge.icon;
                      return (
                        <tr key={record.id}>
                          <td className="py-3.5 pr-4 tabular-nums">
                            <div className="font-semibold text-[#F4F4F5]">{record.date}</div>
                            <div className="text-xs text-[#F4F4F5]/55">{record.day}</div>
                          </td>
                          <td className="py-3.5 pr-4 text-[#F4F4F5]/85">{record.subject}</td>
                          <td className="py-3.5 text-right">
                            <span
                              className={`inline-flex items-center justify-end gap-1.5 font-semibold ${badge.textClass}`}
                            >
                              <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{record.statusLabel}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'assignments' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F4F4F5]/12 font-mono text-xs uppercase tracking-[0.08em] text-[#F59E0B]">
                      <th className="py-3 pr-4 font-bold">অ্যাসাইনমেন্ট ও শিট</th>
                      <th className="py-3 pr-4 font-bold">বিষয়</th>
                      <th className="py-3 pr-4 font-bold">প্রাপ্ত নম্বর</th>
                      <th className="py-3 pr-4 font-bold">গ্রেড</th>
                      <th className="py-3 font-bold">শিক্ষকের মন্তব্য</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4F4F5]/10">
                    {activeStudent.assignments.map((asg) => (
                      <tr key={asg.id}>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-[#F4F4F5]">{asg.title}</div>
                          <div className="text-xs text-[#F4F4F5]/55 tabular-nums">
                            জমার তারিখ: {asg.submittedDate}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#F59E0B]">
                          {asg.subject}
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-bold text-[#F4F4F5] tabular-nums">
                          {toBengaliDigits(asg.score)} / {toBengaliDigits(asg.total)}
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-bold text-emerald-400">
                          {asg.grade}
                        </td>
                        <td className="py-3.5 text-xs text-[#F4F4F5]/75">{asg.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'exams' && (
              <div className="space-y-6">
                {/* Visual Score Progression Bars */}
                <div className="space-y-4 rounded-[6px] border border-[#F4F4F5]/10 bg-[#111113] p-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                      মডেল টেস্ট ধারাবাহিক অগ্রগতি (১০০ নম্বরের মধ্যে)
                    </h4>
                    <span className="font-mono text-xs text-emerald-400 tabular-nums">
                      {activeStudent.examDelta}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeStudent.exams.map((exam) => {
                      const pct = Math.round((exam.obtained / exam.total) * 100);
                      return (
                        <div key={exam.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#F4F4F5]">
                              {exam.examName} ·{' '}
                              <span className="text-[#F4F4F5]/65">{exam.subject}</span>
                            </span>
                            <span className="font-mono font-bold text-[#F59E0B] tabular-nums">
                              {toBengaliDigits(exam.obtained)}/{toBengaliDigits(exam.total)} (
                              {exam.grade})
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-[2px] bg-[#18181B]">
                            <div
                              className="h-full rounded-[2px] bg-[#F59E0B]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Exam Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#F4F4F5]/12 font-mono text-xs uppercase tracking-[0.08em] text-[#F59E0B]">
                        <th className="py-3 pr-4 font-bold">পরীক্ষা ও তারিখ</th>
                        <th className="py-3 pr-4 font-bold">বিষয়</th>
                        <th className="py-3 pr-4 font-bold">প্রাপ্ত নম্বর</th>
                        <th className="py-3 pr-4 font-bold">ব্যাচে সর্বোচ্চ</th>
                        <th className="py-3 text-right font-bold">গ্রেড</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F4F5]/10">
                      {activeStudent.exams.map((exam) => (
                        <tr key={exam.id}>
                          <td className="py-3.5 pr-4">
                            <div className="font-semibold text-[#F4F4F5]">{exam.examName}</div>
                            <div className="text-xs text-[#F4F4F5]/55 tabular-nums">
                              {exam.date}
                            </div>
                          </td>
                          <td className="py-3.5 pr-4 text-[#F4F4F5]/85">{exam.subject}</td>
                          <td className="py-3.5 pr-4 font-mono font-bold text-[#F59E0B] tabular-nums">
                            {toBengaliDigits(exam.obtained)} / {toBengaliDigits(exam.total)}
                          </td>
                          <td className="py-3.5 pr-4 font-mono text-xs text-[#F4F4F5]/70 tabular-nums">
                            {toBengaliDigits(exam.highest)}
                          </td>
                          <td className="py-3.5 text-right font-mono font-bold text-emerald-400">
                            {exam.grade}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

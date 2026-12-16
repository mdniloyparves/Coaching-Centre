import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
  HelpCircle,
  Play,
  RotateCcw,
  Send,
  Timer,
  XCircle,
} from 'lucide-react';
import {
  MODEL_TEST_LEVELS,
  MODEL_TEST_SUBJECTS,
} from '../constants/onlineModelTestsData';
import type {
  ModelTestLevel,
  ModelTestSubject,
  OnlineModelTestExam,
} from '../types/coaching';

interface OnlineModelTestSectionProps {
  onlineModelTests: OnlineModelTestExam[];
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function OnlineModelTestSection({
  onlineModelTests,
}: OnlineModelTestSectionProps) {
  const [levelFilter, setLevelFilter] = useState<'all' | ModelTestLevel>('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | ModelTestSubject>(
    'all'
  );

  // Active exam state
  const [activeTestId, setActiveTestId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timedOut, setTimedOut] = useState<boolean>(false);

  const sectionTopRef = useRef<HTMLElement | null>(null);

  const filteredTests = useMemo(() => {
    return onlineModelTests.filter((test) => {
      if (levelFilter !== 'all' && test.level !== levelFilter) return false;
      if (subjectFilter !== 'all' && test.subject !== subjectFilter) return false;
      return true;
    });
  }, [onlineModelTests, levelFilter, subjectFilter]);

  const activeTest = useMemo(
    () => onlineModelTests.find((t) => t.id === activeTestId) ?? null,
    [onlineModelTests, activeTestId]
  );

  // Countdown Timer while exam is running
  useEffect(() => {
    if (!activeTest || submitted) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          setElapsedSeconds(activeTest.durationMinutes * 60);
          setTimedOut(true);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [activeTest, submitted]);

  const handleStartTest = (test: OnlineModelTestExam) => {
    setActiveTestId(test.id);
    setAnswers({});
    setSecondsLeft(test.durationMinutes * 60);
    setElapsedSeconds(0);
    setTimedOut(false);
    setSubmitted(false);
    sectionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmitExam = () => {
    if (!activeTest || submitted) return;
    const totalSeconds = activeTest.durationMinutes * 60;
    setElapsedSeconds(Math.max(0, totalSeconds - secondsLeft));
    setTimedOut(false);
    setSubmitted(true);
    sectionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRetake = () => {
    if (!activeTest) return;
    handleStartTest(activeTest);
  };

  const handleBackToTests = () => {
    setActiveTestId(null);
    setAnswers({});
    setSecondsLeft(0);
    setElapsedSeconds(0);
    setTimedOut(false);
    setSubmitted(false);
  };

  // Compute score and breakdown on submission
  const evaluation = useMemo(() => {
    if (!activeTest || !submitted) return null;

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    for (const q of activeTest.questions) {
      const chosen = answers[q.id];
      if (chosen === undefined) {
        unansweredCount += 1;
      } else if (chosen === q.correctIndex) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    }

    const total = activeTest.questions.length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return {
      correctCount,
      wrongCount,
      unansweredCount,
      total,
      percentage,
    };
  }, [activeTest, submitted, answers]);

  const answeredCount = activeTest
    ? activeTest.questions.filter((q) => answers[q.id] !== undefined).length
    : 0;

  return (
    <section
      id="model-test"
      ref={sectionTopRef}
      aria-labelledby="online-model-test-heading"
      className="scroll-mt-24 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#F4F4F5]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F59E0B]">
            Online Model Test · SSC &amp; HSC MCQ Practice
          </p>
          <h2
            id="online-model-test-heading"
            className="mt-2 font-sans text-2xl font-bold text-[#F4F4F5] sm:text-4xl"
          >
            অনলাইন মডেল টেস্ট (SSC ও HSC MCQ)
          </h2>
          <p className="mt-2 max-w-[740px] text-sm leading-relaxed text-[#F4F4F5]/75">
            বোর্ড পরীক্ষার আদলে টাইমারসহ MCQ মডেল টেস্ট দিন। পরীক্ষা সাবমিট করার সাথে সাথেই মোট স্কোর, সঠিক উত্তর ও ভুল উত্তরের বিস্তারিত ব্যাখ্যা দেখুন।
          </p>
        </div>

        <div className="font-mono text-xs text-[#F4F4F5]/70">
          মোট মডেল টেস্ট:{' '}
          <span className="font-bold text-[#F59E0B]">
            {onlineModelTests.length}
          </span>
          টি
        </div>
      </div>

      {/* VIEW A: TEST SELECTION LOBBY */}
      {!activeTest && (
        <div className="mt-7 space-y-6">
          {/* Level & Subject Filters */}
          <div className="flex flex-col gap-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Level Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/65">
                <Filter className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>Level:</span>
              </span>
              <div
                role="group"
                aria-label="Filter tests by level"
                className="inline-flex items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
              >
                {(['all', ...MODEL_TEST_LEVELS] as const).map((lvl) => {
                  const active = levelFilter === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      aria-pressed={active}
                      className={`min-h-[34px] rounded-[2px] px-3 py-1 font-mono text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F59E0B] text-[#111113]'
                          : 'text-[#F4F4F5]/70 hover:text-[#F4F4F5]'
                      }`}
                    >
                      {lvl === 'all' ? 'All Levels' : lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subject Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/65">
                Subject:
              </span>
              <div
                role="group"
                aria-label="Filter tests by subject"
                className="inline-flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
              >
                {(['all', ...MODEL_TEST_SUBJECTS] as const).map((subj) => {
                  const active = subjectFilter === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setSubjectFilter(subj)}
                      aria-pressed={active}
                      className={`min-h-[34px] rounded-[2px] px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#F59E0B] text-[#111113]'
                          : 'text-[#F4F4F5]/70 hover:text-[#F4F4F5]'
                      }`}
                    >
                      {subj === 'all' ? 'All Subjects' : subj}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Model Tests Grid */}
          {filteredTests.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredTests.map((test) => (
                <article
                  key={test.id}
                  className="flex flex-col justify-between gap-5 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-5 transition-colors hover:border-[#F59E0B]/50"
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F59E0B]">
                      <span className="font-bold">{test.level}</span>
                      <span aria-hidden="true" className="text-[#F4F4F5]/35">
                        ·
                      </span>
                      <span>{test.subject}</span>
                      <span aria-hidden="true" className="text-[#F4F4F5]/35">
                        ·
                      </span>
                      <span className="text-[#F4F4F5]/60">
                        {test.createdAtLabel}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold leading-snug text-[#F4F4F5]">
                      {test.title}
                    </h3>

                    <div className="mt-4 flex items-center gap-4 border-t border-[#F4F4F5]/10 pt-3 font-mono text-xs text-[#F4F4F5]/70">
                      <span className="inline-flex items-center gap-1.5">
                        <HelpCircle
                          className="h-3.5 w-3.5 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <span>{test.questions.length} MCQs</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          className="h-3.5 w-3.5 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <span>{test.durationMinutes} Mins</span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStartTest(test)}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Start Model Test</span>
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[6px] border border-dashed border-[#F4F4F5]/15 bg-[#111113]/60 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#F4F4F5]/80">
                নির্বাচিত Level এবং Subject-এ এখনো কোনো মডেল টেস্ট পাওয়া যায়নি।
              </p>
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('all');
                  setSubjectFilter('all');
                }}
                className="mt-3 font-mono text-xs font-bold text-[#F59E0B] underline underline-offset-4 cursor-pointer"
              >
                সকল মডেল টেস্ট দেখুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW B: ACTIVE TIMED QUIZ INTERFACE */}
      {activeTest && !submitted && (
        <div className="mt-7 space-y-6">
          {/* Top Countdown Timer & Exam Bar */}
          <div className="sticky top-[74px] z-20 flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#F59E0B]/45 bg-[#111113]/95 p-4 shadow-lg backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#F59E0B]">
                <span>{activeTest.level}</span>
                <span aria-hidden="true">·</span>
                <span>{activeTest.subject}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#F4F4F5]/75">
                  Answered {answeredCount} / {activeTest.questions.length}
                </span>
              </div>
              <h3 className="mt-1 text-base font-bold text-[#F4F4F5] sm:text-lg">
                {activeTest.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Countdown Timer */}
              <div
                aria-live="polite"
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-[4px] border px-3.5 py-2 font-mono text-sm font-bold tabular-nums ${
                  secondsLeft <= 60
                    ? 'border-red-500/60 bg-red-500/15 text-red-300'
                    : 'border-[#F59E0B]/45 bg-[#18181B] text-[#F59E0B]'
                }`}
              >
                <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>

              <button
                type="button"
                onClick={handleBackToTests}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-3.5 py-2 font-mono text-xs font-bold text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>বাতিল</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitExam}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Submit</span>
              </button>
            </div>
          </div>

          {/* MCQ Question List */}
          <div className="space-y-4">
            {activeTest.questions.map((q, qIdx) => {
              const selectedIdx = answers[q.id];
              return (
                <article
                  key={q.id}
                  className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-bold leading-relaxed text-[#F4F4F5] sm:text-lg">
                      <span className="mr-2 font-mono text-[#F59E0B]">
                        {String(qIdx + 1).padStart(2, '0')}.
                      </span>
                      {q.question}
                    </h4>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {q.options.map((option, optIdx) => {
                      const isSelected = selectedIdx === optIdx;
                      return (
                        <button
                          key={`${q.id}-opt-${optIdx}`}
                          type="button"
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          aria-pressed={isSelected}
                          className={`flex min-h-[48px] items-center gap-3 rounded-[4px] border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                              : 'border-[#F4F4F5]/12 bg-[#18181B] text-[#F4F4F5]/85 hover:border-[#F59E0B]/55'
                          }`}
                        >
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border font-mono text-xs font-bold ${
                              isSelected
                                ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113]'
                                : 'border-[#F4F4F5]/20 text-[#F4F4F5]/75'
                            }`}
                          >
                            {OPTION_LETTERS[optIdx]}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Submit Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-5">
            <p className="font-mono text-xs text-[#F4F4F5]/70">
              উত্তর দেওয়া হয়েছে:{' '}
              <strong className="text-[#F59E0B]">
                {answeredCount} / {activeTest.questions.length}
              </strong>{' '}
              টি প্রশ্ন
            </p>
            <button
              type="button"
              onClick={handleSubmitExam}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit &amp; View Score</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW C: INSTANT RESULT & ANSWER REVIEW */}
      {activeTest && submitted && evaluation && (
        <div className="mt-7 space-y-6">
          {/* Score Summary Card */}
          <div className="rounded-[8px] border border-[#F59E0B]/40 bg-[#111113] p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[6px] bg-[#F59E0B] text-[#111113]">
                  <Award className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                    {timedOut
                      ? 'Time Up · Auto-Submitted'
                      : 'Model Test Completed · Instant Evaluation'}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#F4F4F5] sm:text-2xl">
                    {activeTest.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#F4F4F5]/65">
                    {activeTest.level} · {activeTest.subject} · Time Taken:{' '}
                    {formatTimer(elapsedSeconds)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/55 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>পুনরায় পরীক্ষা দিন</span>
                </button>
                <button
                  type="button"
                  onClick={handleBackToTests}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>অন্য মডেল টেস্ট বেছে নিন</span>
                </button>
              </div>
            </div>

            {/* Score Metrics */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[4px] border border-[#F59E0B]/35 bg-[#18181B] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55">
                  Total Score
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F59E0B] tabular-nums">
                  {evaluation.correctCount} / {evaluation.total}
                </p>
              </div>

              <div className="rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F4F4F5]/55">
                  Percentage
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#F4F4F5] tabular-nums">
                  {evaluation.percentage}%
                </p>
              </div>

              <div className="rounded-[4px] border border-emerald-500/30 bg-emerald-500/10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-emerald-300">
                  Correct Answers
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
                  {evaluation.correctCount}
                </p>
              </div>

              <div className="rounded-[4px] border border-red-500/30 bg-red-500/10 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-red-300">
                  Wrong / Skipped
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-red-300 tabular-nums">
                  {evaluation.wrongCount + evaluation.unansweredCount}
                </p>
              </div>
            </div>
          </div>

          {/* Question-by-Question Review & Explanations */}
          <div className="space-y-3">
            <h4 className="text-lg font-bold text-[#F4F4F5]">
              সঠিক উত্তর ও ভুল উত্তরের ব্যাখ্যা পর্যালোচনা
            </h4>

            {activeTest.questions.map((q, idx) => {
              const chosen = answers[q.id];
              const isCorrect = chosen === q.correctIndex;
              const isSkipped = chosen === undefined;

              return (
                <article
                  key={q.id}
                  className={`rounded-[6px] border p-5 ${
                    isCorrect
                      ? 'border-emerald-500/30 bg-[#111113]'
                      : 'border-red-500/35 bg-[#111113]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#F4F4F5] sm:text-base">
                      <span className="mr-2 font-mono text-[#F59E0B]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {q.question}
                    </p>

                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold whitespace-nowrap ${
                        isCorrect ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>সঠিক</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>{isSkipped ? 'উত্তর দেওয়া হয়নি' : 'ভুল উত্তর'}</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Option Summary */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                    {!isCorrect && chosen !== undefined && (
                      <span className="text-red-300">
                        আপনার উত্তর:{' '}
                        <strong>
                          {OPTION_LETTERS[chosen]} ({q.options[chosen]})
                        </strong>
                      </span>
                    )}
                    <span className="text-emerald-300">
                      সঠিক উত্তর:{' '}
                      <strong>
                        {OPTION_LETTERS[q.correctIndex]} (
                        {q.options[q.correctIndex]})
                      </strong>
                    </span>
                  </div>

                  {/* Highlight Explanation prominently especially for wrong/skipped questions */}
                  <div
                    className={`mt-3 flex items-start gap-2.5 rounded-[4px] border p-3 text-xs leading-relaxed sm:text-sm ${
                      isCorrect
                        ? 'border-[#F4F4F5]/10 bg-[#18181B]/70 text-[#F4F4F5]/75'
                        : 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F4F4F5]/90'
                    }`}
                  >
                    <BookOpen
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                      aria-hidden="true"
                    />
                    <div>
                      {!isCorrect && (
                        <span className="mr-1.5 font-mono text-[11px] font-bold uppercase text-[#F59E0B]">
                          ব্যাখ্যা:
                        </span>
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

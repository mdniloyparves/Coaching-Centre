import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Award,
  BookOpen,
  FileText,
} from 'lucide-react';
import {
  QUIZ_QUESTIONS,
  type QuizSubject,
  type RecommendedSheetRef,
} from '../constants/quizData';
import type { ResourceCategory } from '../constants/resourcesData';

interface PracticeQuizProps {
  onEnrollClick: () => void;
  onOpenRecommendedSheet: (
    category?: 'all' | ResourceCategory,
    resourceId?: string
  ) => void;
}

const SUBJECT_TABS: { key: QuizSubject; label: string }[] = [
  { key: 'english', label: 'English (৫ প্রশ্ন)' },
  { key: 'ict', label: 'ICT (৫ প্রশ্ন)' },
  { key: 'combo', label: 'কম্বো টেস্ট (১০ প্রশ্ন)' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliNumber(value: number): string {
  return String(value)
    .split('')
    .map((ch) => BENGALI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export default function PracticeQuiz({
  onEnrollClick,
  onOpenRecommendedSheet,
}: PracticeQuizProps) {
  const [subject, setSubject] = useState<QuizSubject>('english');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const questions =
    subject === 'combo'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.subject === subject);

  const currentQuestion = questions[currentIndex];
  const hasAnsweredCurrent = selectedOption !== null;
  const isLastQuestion = currentIndex === questions.length - 1;

  const recommendedSheetsFromMistakes = useMemo(() => {
    const map = new Map<
      string,
      { sheet: RecommendedSheetRef; topics: string[] }
    >();

    questions.forEach((q) => {
      const chosen = answers[q.id];
      if (chosen !== undefined && chosen !== q.correctIndex) {
        const existing = map.get(q.recommendedSheet.resourceId);
        if (existing) {
          if (!existing.topics.includes(q.topic)) {
            existing.topics.push(q.topic);
          }
        } else {
          map.set(q.recommendedSheet.resourceId, {
            sheet: q.recommendedSheet,
            topics: [q.topic],
          });
        }
      }
    });

    return Array.from(map.values());
  }, [answers, questions]);

  const handleSubjectChange = (nextSubject: QuizSubject) => {
    setSubject(nextSubject);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers({});
    setScore(0);
    setIsFinished(false);
  };

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnsweredCurrent || !currentQuestion) {
      return;
    }
    setSelectedOption(optionIndex);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    if (optionIndex === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setIsFinished(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers({});
    setScore(0);
    setIsFinished(false);
  };

  const percentScore =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const getResultRemark = () => {
    if (percentScore >= 80) {
      return {
        title: 'চমৎকার প্রস্তুতি!',
        detail:
          'আপনার মৌলিক ধারণা অত্যন্ত মজবুত। নিয়মিত মডেল টেস্টে A+ নিশ্চিত করতে আমাদের ব্যাচে যুক্ত হোন।',
      };
    }
    if (percentScore >= 50) {
      return {
        title: 'ভালো চেষ্টা — আরও একটু চর্চা প্রয়োজন',
        detail:
          'আমাদের স্পেশাল লেকচার শিট ও সাপ্তাহিক মূল্যায়নে অংশ নিলে দ্রুত পূর্ণ নম্বর অর্জন সম্ভব।',
      };
    }
    return {
      title: 'বেসিক আরও মজবুত করা দরকার',
      detail:
        'চিন্তার কিছু নেই — নিচের প্রস্তাবিত লেকচার শিটগুলো ডাউনলোড করে চর্চা করুন এবং আমাদের ২০ জনের ছোট ব্যাচে যুক্ত হোন।',
    };
  };

  const resultRemark = getResultRemark();

  return (
    <section id="quiz" aria-labelledby="quiz-heading">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Self Assessment · তাৎক্ষণিক মূল্যায়ন
          </p>
          <h2
            id="quiz-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            English ও ICT অনলাইন প্র্যাকটিস কুইজ
          </h2>
          <p className="mt-2 max-w-[640px] text-base text-[#F4F4F5]/70">
            বোর্ড পরীক্ষার উপযোগী প্রশ্নে নিজের প্রস্তুতি যাচাই করুন এবং উত্তর দেওয়ার সাথে সাথেই
            সঠিক ব্যাখ্যা ও সংশ্লিষ্ট লেকচার শিট সাজেশন দেখুন।
          </p>
        </div>

        {/* Subject Selector Tabs */}
        <div
          role="group"
          aria-label="কুইজের বিষয় নির্বাচন করুন"
          className="inline-flex flex-wrap items-center gap-1 self-start rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1 sm:self-auto"
        >
          {SUBJECT_TABS.map((tab) => {
            const isActive = subject === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSubjectChange(tab.key)}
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

      {/* Quiz Container */}
      <div className="mt-8 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-10">
        {isFinished ? (
          <div className="space-y-8">
            {/* Final Score Summary */}
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113]">
                <Award className="h-7 w-7" aria-hidden="true" />
              </div>

              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                Quiz Completed · আপনার চূড়ান্ত ফলাফল
              </p>

              <div className="mt-3 font-display text-5xl font-bold text-[#F59E0B] tabular-nums sm:text-6xl">
                {toBengaliNumber(score)} / {toBengaliNumber(questions.length)}
              </div>
              <p className="mt-1 font-mono text-sm font-bold text-[#F4F4F5] tabular-nums">
                সঠিক উত্তর: {toBengaliNumber(percentScore)}%
              </p>

              <h3 className="mt-6 text-2xl font-bold text-[#F4F4F5]">
                {resultRemark.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
                {resultRemark.detail}
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>পুনরায় অনুশীলন</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenRecommendedSheet('all')}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F59E0B]/60 bg-[#111113] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] whitespace-nowrap cursor-pointer"
                >
                  <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>শিট লাইব্রেরিতে যান</span>
                </button>

                <button
                  type="button"
                  onClick={onEnrollClick}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span>ভর্তি আবেদন করুন</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Recommended Lecture Sheets Based on Wrong Answers */}
            <div className="border-t border-[#F4F4F5]/12 pt-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    Recommended Study Sheets
                  </p>
                  <h4 className="mt-1 text-xl font-bold text-[#F4F4F5]">
                    {recommendedSheetsFromMistakes.length > 0
                      ? 'ভুল উত্তরের ওপর ভিত্তি করে প্রস্তাবিত শিট'
                      : 'সব উত্তর সঠিক হয়েছে — রিভিশন শিট দেখুন'}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenRecommendedSheet('all')}
                  className="inline-flex items-center gap-1.5 self-start font-mono text-xs font-bold text-[#F59E0B] hover:underline whitespace-nowrap sm:self-auto cursor-pointer"
                >
                  <span>সব PDF শিট দেখুন</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {recommendedSheetsFromMistakes.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {recommendedSheetsFromMistakes.map(({ sheet, topics }) => (
                    <div
                      key={sheet.resourceId}
                      className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#F59E0B]/35 bg-[#111113] p-5"
                    >
                      <div>
                        <p className="font-mono text-xs text-[#F59E0B]">
                          প্রস্তাবিত শিট · {sheet.chapterTag}
                        </p>
                        <h5 className="mt-1.5 text-base font-bold text-[#F4F4F5]">
                          {sheet.title}
                        </h5>
                        <p className="mt-1.5 text-xs text-[#F4F4F5]/70">
                          যে টপিকগুলো আবার চর্চা করতে হবে: {topics.join(', ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenRecommendedSheet(sheet.category, sheet.resourceId)
                        }
                        className="inline-flex min-h-[38px] items-center justify-center gap-2 self-start rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>শিট লাইব্রেরিতে দেখুন</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-[6px] border border-emerald-500/35 bg-[#111113] p-5 text-sm text-[#F4F4F5]/80">
                  অভিনন্দন! আপনি প্রতিটি প্রশ্নের সঠিক উত্তর দিয়েছেন। আরও গভীর অনুশীলনের জন্য
                  PDF শিট লাইব্রেরি থেকে বোর্ড পরীক্ষার টিপস সংগ্রহ করতে পারেন।
                </div>
              )}
            </div>

            {/* Question-by-Question Review with Explanations */}
            <div className="border-t border-[#F4F4F5]/12 pt-8">
              <h4 className="text-lg font-bold text-[#F4F4F5]">
                প্রশ্নভিত্তিক উত্তর ও সংক্ষিপ্ত ব্যাখ্যা
              </h4>
              <div className="mt-4 space-y-3">
                {questions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#F4F4F5] sm:text-base">
                          {toBengaliNumber(idx + 1)}. {q.question}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                            isCorrect ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>সঠিক</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>ভুল</span>
                            </>
                          )}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#F4F4F5]/75">
                        {!isCorrect && chosen !== undefined && (
                          <span className="text-red-300">
                            আপনার উত্তর: {OPTION_LETTERS[chosen]} ({q.options[chosen]})
                          </span>
                        )}
                        <span className="text-emerald-300">
                          সঠিক উত্তর: {OPTION_LETTERS[q.correctIndex]} (
                          {q.options[q.correctIndex]})
                        </span>
                      </div>

                      <p className="mt-2.5 flex items-start gap-2 text-xs leading-relaxed text-[#F4F4F5]/80 sm:text-sm">
                        <BookOpen
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <span>{q.explanation}</span>
                      </p>

                      {!isCorrect && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F4F5]/10 pt-2.5">
                          <span className="font-mono text-xs text-[#F59E0B]">
                            প্রস্তাবিত শিট: {q.recommendedSheet.title}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenRecommendedSheet(
                                q.recommendedSheet.category,
                                q.recommendedSheet.resourceId
                              )
                            }
                            className="font-mono text-xs font-bold text-[#F4F4F5] underline decoration-[#F59E0B] underline-offset-4 hover:text-[#F59E0B] cursor-pointer"
                          >
                            শিট খুলুন
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : currentQuestion ? (
          <div>
            {/* Progress & Live Score Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/10 pb-4">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="font-bold text-[#F59E0B]">
                  {currentQuestion.subjectLabel}
                </span>
                <span aria-hidden="true" className="text-[#F4F4F5]/35">
                  ·
                </span>
                <span className="text-[#F4F4F5]/70">{currentQuestion.topic}</span>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <span className="text-[#F4F4F5]/70">
                  প্রশ্ন {toBengaliNumber(currentIndex + 1)} /{' '}
                  {toBengaliNumber(questions.length)}
                </span>
                <span className="font-bold text-[#F59E0B]">
                  স্কোর: {toBengaliNumber(score)}
                </span>
              </div>
            </div>

            {/* Linear Progress Indicator */}
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-[2px] bg-[#111113]">
              <div
                className="h-full bg-[#F59E0B] transition-all duration-200"
                style={{
                  width: `${
                    ((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / questions.length) *
                    100
                  }%`,
                }}
              />
            </div>

            {/* Question Stem */}
            <h3 className="mt-6 text-lg font-bold leading-relaxed text-[#F4F4F5] sm:text-xl">
              {toBengaliNumber(currentIndex + 1)}. {currentQuestion.question}
            </h3>

            {/* Options Grid */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5] hover:border-[#F59E0B]';
                if (hasAnsweredCurrent) {
                  if (isCorrect) {
                    stateClasses =
                      'border-emerald-500 bg-emerald-500/15 text-emerald-300';
                  } else if (isSelected && !isCorrect) {
                    stateClasses =
                      'border-red-500 bg-red-500/15 text-red-300';
                  } else {
                    stateClasses =
                      'border-[#F4F4F5]/10 bg-[#111113]/60 text-[#F4F4F5]/50';
                  }
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[4px] border px-4 py-3 text-left text-sm font-semibold transition-colors duration-150 sm:text-base ${stateClasses} ${
                      hasAnsweredCurrent ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-current/25 font-mono text-xs font-bold">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span>{option}</span>
                    </span>

                    {hasAnsweredCurrent && isCorrect && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrect && (
                      <XCircle
                        className="h-5 w-5 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback, Explanation & Related Sheet */}
            {hasAnsweredCurrent && (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 flex flex-col justify-between gap-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {selectedOption === currentQuestion.correctIndex ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span className="text-emerald-400">সঠিক উত্তর!</span>
                      </>
                    ) : (
                      <>
                        <XCircle
                          className="h-4 w-4 shrink-0 text-red-400"
                          aria-hidden="true"
                        />
                        <span className="text-red-400">
                          ভুল উত্তর — সঠিক উত্তর:{' '}
                          {OPTION_LETTERS[currentQuestion.correctIndex]} (
                          {currentQuestion.options[currentQuestion.correctIndex]})
                        </span>
                      </>
                    )}
                  </div>
                  <p className="flex items-start gap-2 text-xs leading-relaxed text-[#F4F4F5]/80 sm:text-sm">
                    <BookOpen
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]"
                      aria-hidden="true"
                    />
                    <span>{currentQuestion.explanation}</span>
                  </p>
                  <p className="font-mono text-xs text-[#F59E0B]/90">
                    সম্পর্কিত শিট: {currentQuestion.recommendedSheet.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {isLastQuestion ? 'ফলাফল ও প্রস্তাবিত শিট দেখুন' : 'পরবর্তী প্রশ্ন'}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

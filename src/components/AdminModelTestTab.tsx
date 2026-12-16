import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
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
import {
  adminDeleteOnlineModelTest,
  adminSaveOnlineModelTest,
  type AppDatabase,
} from '../utils/appDb';

interface AdminModelTestTabProps {
  onlineModelTests: OnlineModelTestExam[];
  onDbUpdated: (db: AppDatabase) => void;
  onStatus: (type: 'success' | 'error', text: string) => void;
}

interface QuestionDraft {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function createEmptyQuestion(index: number): QuestionDraft {
  return {
    id: `draft-q-${Date.now()}-${index}`,
    question: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

export default function AdminModelTestTab({
  onlineModelTests,
  onDbUpdated,
  onStatus,
}: AdminModelTestTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<ModelTestLevel>('SSC');
  const [subject, setSubject] = useState<ModelTestSubject>('English');
  const [durationMinutes, setDurationMinutes] = useState<string>('5');
  const [questions, setQuestions] = useState<QuestionDraft[]>([
    createEmptyQuestion(1),
  ]);

  // Existing tests filter
  const [filterLevel, setFilterLevel] = useState<'all' | ModelTestLevel>('all');
  const [filterSubject, setFilterSubject] = useState<'all' | ModelTestSubject>(
    'all'
  );

  const filteredTests = useMemo(() => {
    return onlineModelTests.filter((t) => {
      if (filterLevel !== 'all' && t.level !== filterLevel) return false;
      if (filterSubject !== 'all' && t.subject !== filterSubject) return false;
      return true;
    });
  }, [onlineModelTests, filterLevel, filterSubject]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setLevel('SSC');
    setSubject('English');
    setDurationMinutes('5');
    setQuestions([createEmptyQuestion(1)]);
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion(prev.length + 1)]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const updateQuestionField = (
    index: number,
    field: 'question' | 'explanation',
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, [field]: value } : q))
    );
  };

  const updateOptionField = (
    qIndex: number,
    optIndex: 0 | 1 | 2 | 3,
    value: string
  ) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[optIndex] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const updateCorrectIndex = (qIndex: number, correctIndex: 0 | 1 | 2 | 3) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === qIndex ? { ...q, correctIndex } : q))
    );
  };

  const handleSaveTest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = adminSaveOnlineModelTest(
      {
        title,
        level,
        subject,
        durationMinutes: Number(durationMinutes) || 5,
        questions,
      },
      editingId
    );
    if (!res.ok) {
      onStatus('error', res.error);
      return;
    }

    onDbUpdated(res.db);
    onStatus(
      'success',
      editingId
        ? `"${res.test.title}" মডেল টেস্ট আপডেট করা হয়েছে (${res.test.questions.length}টি MCQ)।`
        : `"${res.test.title}" নতুন মডেল টেস্ট তৈরি ও প্রকাশিত হয়েছে (${res.test.questions.length}টি MCQ)।`
    );
    resetForm();
  };

  const handleEditTest = (test: OnlineModelTestExam) => {
    setEditingId(test.id);
    setTitle(test.title);
    setLevel(test.level);
    setSubject(test.subject);
    setDurationMinutes(String(test.durationMinutes));
    setQuestions(
      test.questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: [...q.options] as [string, string, string, string],
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      }))
    );
    onStatus(
      'success',
      `"${test.title}" এডিট করার জন্য প্রশ্ন বিল্ডারে লোড করা হয়েছে।`
    );
  };

  const handleDeleteTest = (test: OnlineModelTestExam) => {
    const db = adminDeleteOnlineModelTest(test.id);
    onDbUpdated(db);
    if (editingId === test.id) {
      resetForm();
    }
    onStatus('success', `"${test.title}" মডেল টেস্টটি মুছে ফেলা হয়েছে।`);
  };

  return (
    <div className="space-y-6">
      {/* Question Builder Form */}
      <form
        onSubmit={handleSaveTest}
        className="space-y-5 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/10 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#F4F4F5]">
              {editingId
                ? 'MCQ মডেল টেস্ট আপডেট করুন'
                : 'নতুন Online MCQ Model Test তৈরি করুন (Question Builder)'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113] px-3 py-1 font-mono text-[11px] font-bold text-[#F4F4F5]/80 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
            >
              নতুন টেস্ট তৈরি মোডে ফিরুন
            </button>
          )}
        </div>

        {/* Test Info Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
              Model Test Title <span className="text-[#F59E0B]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: SSC English Grammar Model Test 02"
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
              Level (SSC / HSC)
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ModelTestLevel)}
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              {MODEL_TEST_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as ModelTestSubject)}
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              {MODEL_TEST_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
              Timer (Minutes)
            </label>
            <input
              type="number"
              min={1}
              max={180}
              required
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-[#F59E0B]">
              MCQ প্রশ্নসমূহ ({questions.length}টি)
            </span>
            <button
              type="button"
              onClick={handleAddQuestion}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-3 py-1.5 font-mono text-xs font-bold text-[#F59E0B] hover:bg-[#F59E0B]/25 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>নতুন প্রশ্ন যোগ করুন (Add Question)</span>
            </button>
          </div>

          {questions.map((q, qIdx) => (
            <div
              key={q.id}
              className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#F59E0B]">
                  Question #{qIdx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(qIdx)}
                  disabled={questions.length <= 1}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-red-500/35 bg-red-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-red-300 hover:bg-red-500/20 disabled:opacity-35 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>সরান</span>
                </button>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                  প্রশ্ন (Question Text) <span className="text-[#F59E0B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={q.question}
                  onChange={(e) =>
                    updateQuestionField(qIdx, 'question', e.target.value)
                  }
                  placeholder="MCQ প্রশ্নটি এখানে লিখুন..."
                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              {/* 4 Options Grid + Select Correct Answer */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {OPTION_LETTERS.map((letter, rawOptIdx) => {
                  const optIdx = rawOptIdx as 0 | 1 | 2 | 3;
                  const isCorrect = q.correctIndex === optIdx;
                  return (
                    <div
                      key={`${q.id}-builder-opt-${optIdx}`}
                      className={`rounded-[4px] border p-2.5 transition-colors ${
                        isCorrect
                          ? 'border-emerald-500/60 bg-emerald-500/10'
                          : 'border-[#F4F4F5]/12 bg-[#18181B]'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#F4F4F5]/80">
                          Option {letter}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCorrectIndex(qIdx, optIdx)}
                          aria-pressed={isCorrect}
                          className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                            isCorrect
                              ? 'bg-emerald-500 text-[#111113]'
                              : 'border border-[#F4F4F5]/20 bg-[#111113] text-[#F4F4F5]/65 hover:border-emerald-400 hover:text-emerald-300'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>{isCorrect ? 'Correct Answer' : 'Mark Correct'}</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={q.options[optIdx]}
                        onChange={(e) =>
                          updateOptionField(qIdx, optIdx, e.target.value)
                        }
                        placeholder={`অপশন ${letter} লিখুন...`}
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                  সঠিক উত্তরের ব্যাখ্যা (Explanation for Wrong Answers)
                </label>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) =>
                    updateQuestionField(qIdx, 'explanation', e.target.value)
                  }
                  placeholder="ভুল উত্তর দিলে শিক্ষার্থী যে ব্যাখ্যাটি দেখবে (ঐচ্ছিক)..."
                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F4F5]/10 pt-4">
          <button
            type="button"
            onClick={handleAddQuestion}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113] px-4 py-2 font-mono text-xs font-bold text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>আরও প্রশ্ন যোগ করুন</span>
          </button>

          <button
            type="submit"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {editingId ? 'মডেল টেস্ট আপডেট করুন' : 'মডেল টেস্ট প্রকাশ করুন'}
            </span>
          </button>
        </div>
      </form>

      {/* Saved Online Model Tests List */}
      <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-[#F4F4F5]">
            সংরক্ষিত Online Model Tests ({filteredTests.length}টি)
          </h4>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterLevel}
              onChange={(e) =>
                setFilterLevel(e.target.value as 'all' | ModelTestLevel)
              }
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Levels</option>
              {MODEL_TEST_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <select
              value={filterSubject}
              onChange={(e) =>
                setFilterSubject(e.target.value as 'all' | ModelTestSubject)
              }
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {MODEL_TEST_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredTests.map((test) => (
            <div
              key={test.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-3 text-xs"
            >
              <div>
                <div className="font-bold text-[#F4F4F5]">{test.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-[#F4F4F5]/70">
                  <span className="text-[#F59E0B]">{test.level}</span>
                  <span>·</span>
                  <span>{test.subject}</span>
                  <span>·</span>
                  <span>{test.questions.length} MCQs</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
                    {test.durationMinutes} Mins
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEditTest(test)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1.5 font-mono text-[11px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTest(test)}
                  aria-label={`Delete ${test.title}`}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-red-500/35 bg-red-500/10 px-3 py-1.5 font-mono text-[11px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>মুছুন</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

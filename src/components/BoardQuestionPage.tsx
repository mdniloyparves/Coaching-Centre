import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Lock,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BOARD_EXAM_YEARS,
  BOARD_SUBJECTS,
  EDUCATION_BOARDS,
  getSubjectsByLevel,
  hasBoardQuestionAvailable,
  hasBoardSolutionAvailable,
} from '../constants/boardQuestionsData';
import type {
  BoardExamItem,
  BoardPaperSubject,
  EducationBoard,
  ExamLevel,
} from '../types/coaching';
import {
  adminDeleteBoardExamPaper,
  adminUpsertBoardExamPaper,
} from '../utils/appDb';
import { downloadBoardPaperPdf } from '../utils/generateBoardPaperPdf';

interface BoardQuestionPageProps {
  selectedSubject: BoardPaperSubject;
  boardExams: BoardExamItem[];
  isAdmin: boolean;
  onSelectSubject: (subject: BoardPaperSubject) => void;
  onBackHome: () => void;
  onOpenAdminLogin: () => void;
}

const MAX_UPLOAD_PDF_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB keeps localStorage quota healthy

function readPdfFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read PDF file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected PDF file.'));
    reader.readAsDataURL(file);
  });
}

export default function BoardQuestionPage({
  selectedSubject,
  boardExams,
  isAdmin,
  onSelectSubject,
  onBackHome,
  onOpenAdminLogin,
}: BoardQuestionPageProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [boardFilter, setBoardFilter] = useState<'all' | EducationBoard>('all');
  const [yearFilter, setYearFilter] = useState<'all' | number>('all');

  // Preview Modal state
  const [viewerState, setViewerState] = useState<{
    item: BoardExamItem;
    kind: 'question' | 'solution';
  } | null>(null);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  // Admin Upload Panel state (shown when isAdmin === true)
  const [uploadPanelOpen, setUploadPanelOpen] = useState(true);
  const [uploadLevel, setUploadLevel] = useState<ExamLevel>(selectedSubject.level);
  const [uploadSubjectId, setUploadSubjectId] = useState<string>(selectedSubject.id);
  const [uploadBoard, setUploadBoard] = useState<EducationBoard>('Dhaka');
  const [uploadYear, setUploadYear] = useState<number>(2026);
  const [uploadSubjectCode, setUploadSubjectCode] = useState<string>(
    selectedSubject.subjectCode
  );
  const [questionFile, setQuestionFile] = useState<File | null>(null);
  const [questionTextInput, setQuestionTextInput] = useState('');
  const [questionLinkInput, setQuestionLinkInput] = useState('');
  const [solutionFile, setSolutionFile] = useState<File | null>(null);
  const [solutionTextInput, setSolutionTextInput] = useState('');
  const [solutionLinkInput, setSolutionLinkInput] = useState('');
  const [uploadSubmitting, setUploadSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const questionInputRef = useRef<HTMLInputElement | null>(null);
  const solutionInputRef = useRef<HTMLInputElement | null>(null);

  // Reset filters & align upload form defaults when user switches subjects
  useEffect(() => {
    setSearchQuery('');
    setBoardFilter('all');
    setYearFilter('all');
    setUploadLevel(selectedSubject.level);
    setUploadSubjectId(selectedSubject.id);
    setUploadSubjectCode(selectedSubject.subjectCode);
  }, [selectedSubject]);

  // Close preview modal with Escape key
  useEffect(() => {
    if (!viewerState) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewerState(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [viewerState]);

  const sscSubjects = useMemo(() => getSubjectsByLevel('SSC'), []);
  const hscSubjects = useMemo(() => getSubjectsByLevel('HSC'), []);

  const uploadLevelSubjects = useMemo(
    () => getSubjectsByLevel(uploadLevel),
    [uploadLevel]
  );

  // Include all standard years + any custom years uploaded for this subject
  const availableYears = useMemo(() => {
    const yearSet = new Set<number>(BOARD_EXAM_YEARS);
    boardExams.forEach((item) => {
      if (item.subjectId === selectedSubject.id) {
        yearSet.add(item.year);
      }
    });
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [boardExams, selectedSubject.id]);

  // Filter exams in real time by subject, topic/year search query, board, and year
  const filteredExams = useMemo(() => {
    const tokens = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return boardExams
      .filter((item) => {
        if (item.subjectId !== selectedSubject.id) return false;
        if (boardFilter !== 'all' && item.board !== boardFilter) return false;
        if (yearFilter !== 'all' && item.year !== yearFilter) return false;

        if (tokens.length > 0) {
          const searchableText = [
            String(item.year),
            item.board,
            `${item.board} board`,
            item.level,
            item.subjectName,
            item.subjectCode,
            item.examTitle,
            item.questionText ?? '',
            item.solutionText ?? '',
            ...(item.questionSections ?? []).flatMap((sec) => [
              sec.heading,
              ...sec.items,
            ]),
            ...(item.solutionSections ?? []).flatMap((sec) => [
              sec.heading,
              ...sec.items,
            ]),
          ]
            .join(' ')
            .toLowerCase();

          return tokens.every((token) => searchableText.includes(token));
        }

        return true;
      })
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        return a.board.localeCompare(b.board);
      });
  }, [boardExams, selectedSubject.id, searchQuery, boardFilter, yearFilter]);

  const getMatchedTopicPreview = (item: BoardExamItem): string | null => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    const tokens = q.split(/\s+/).filter(Boolean);
    const topicLines = [
      ...(item.questionSections ?? []).flatMap((sec) => [sec.heading, ...sec.items]),
      ...(item.solutionSections ?? []).flatMap((sec) => [sec.heading, ...sec.items]),
      ...(item.questionText ? item.questionText.split('\n') : []),
      ...(item.solutionText ? item.solutionText.split('\n') : []),
    ]
      .map((line) => line.trim())
      .filter(Boolean);

    return (
      topicLines.find((line) => {
        const lower = line.toLowerCase();
        return tokens.some((tok) => !/^\d{4}$/.test(tok) && lower.includes(tok));
      }) ?? null
    );
  };

  const handleDownload = async (
    item: BoardExamItem,
    kind: 'question' | 'solution'
  ) => {
    const key = `${item.id}-${kind}`;
    setDownloadingKey(key);
    try {
      await downloadBoardPaperPdf(item, kind);
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleUploadLevelChange = (nextLevel: ExamLevel) => {
    setUploadLevel(nextLevel);
    const list = getSubjectsByLevel(nextLevel);
    if (list.length > 0) {
      setUploadSubjectId(list[0].id);
      setUploadSubjectCode(list[0].subjectCode);
    }
  };

  const handleUploadSubjectChange = (nextId: string) => {
    setUploadSubjectId(nextId);
    const found = BOARD_SUBJECTS.find((s) => s.id === nextId);
    if (found) {
      setUploadSubjectCode(found.subjectCode);
    }
  };

  const handlePdfSelection = (
    file: File | null,
    setter: (f: File | null) => void
  ) => {
    setUploadStatus(null);
    if (!file) {
      setter(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadStatus({
        type: 'error',
        text: 'অনুগ্রহ করে শুধুমাত্র PDF ফাইল (.pdf) নির্বাচন করুন।',
      });
      setter(null);
      return;
    }
    if (file.size > MAX_UPLOAD_PDF_BYTES) {
      setUploadStatus({
        type: 'error',
        text: 'ব্রাউজার স্টোরেজ সীমার জন্য প্রতিটি PDF ফাইল ১.৫ MB বা তার কম হতে হবে।',
      });
      setter(null);
      return;
    }
    setter(file);
  };

  const handleAdminUploadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (uploadSubmitting) return;

    const hasQ = Boolean(
      questionFile || questionTextInput.trim() || questionLinkInput.trim()
    );
    const hasS = Boolean(
      solutionFile || solutionTextInput.trim() || solutionLinkInput.trim()
    );

    if (!hasQ && !hasS) {
      setUploadStatus({
        type: 'error',
        text: 'অনুগ্রহ করে Question বা Solution-এর জন্য PDF আপলোড করুন অথবা Text / Link দিন।',
      });
      return;
    }

    setUploadSubmitting(true);
    setUploadStatus(null);

    try {
      const questionPdfDataUrl = questionFile
        ? await readPdfFileAsDataUrl(questionFile)
        : undefined;
      const solutionPdfDataUrl = solutionFile
        ? await readPdfFileAsDataUrl(solutionFile)
        : undefined;

      const result = adminUpsertBoardExamPaper({
        level: uploadLevel,
        subjectId: uploadSubjectId,
        board: uploadBoard,
        year: uploadYear,
        subjectCode: uploadSubjectCode,
        questionPdfDataUrl,
        questionPdfName: questionFile?.name,
        questionText: questionTextInput.trim() || undefined,
        questionLink: questionLinkInput.trim() || undefined,
        solutionPdfDataUrl,
        solutionPdfName: solutionFile?.name,
        solutionText: solutionTextInput.trim() || undefined,
        solutionLink: solutionLinkInput.trim() || undefined,
      });

      if (!result.ok) {
        setUploadStatus({ type: 'error', text: result.error });
        return;
      }

      setQuestionFile(null);
      setQuestionTextInput('');
      setQuestionLinkInput('');
      setSolutionFile(null);
      setSolutionTextInput('');
      setSolutionLinkInput('');
      if (questionInputRef.current) questionInputRef.current.value = '';
      if (solutionInputRef.current) solutionInputRef.current.value = '';

      setUploadStatus({
        type: 'success',
        text: `${uploadLevel} ${result.item.subjectName} (${uploadBoard} Board ${uploadYear}) সফলভাবে আপলোড হয়েছে!`,
      });

      // Switch view to the uploaded subject so the admin sees it immediately
      const targetSubject = BOARD_SUBJECTS.find((s) => s.id === uploadSubjectId);
      if (targetSubject && targetSubject.id !== selectedSubject.id) {
        onSelectSubject(targetSubject);
      }
    } catch {
      setUploadStatus({
        type: 'error',
        text: 'PDF ফাইল পড়া সম্ভব হয়নি। আবার চেষ্টা করুন।',
      });
    } finally {
      setUploadSubmitting(false);
    }
  };

  const handleDeleteExam = (item: BoardExamItem) => {
    adminDeleteBoardExamPaper(item.id);
    if (viewerState?.item.id === item.id) {
      setViewerState(null);
    }
  };

  const hasActiveFilters =
    boardFilter !== 'all' || yearFilter !== 'all' || searchQuery.trim() !== '';

  return (
    <section
      aria-labelledby="board-question-page-heading"
      className="space-y-8 pt-2 pb-6"
    >
      {/* 1. Page Header */}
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

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
              Subject Code: {selectedSubject.subjectCode}
            </span>
            {!isAdmin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>Admin Upload</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{selectedSubject.level} Board Question Archive</span>
            </div>
            <h1
              id="board-question-page-heading"
              className="mt-2 font-sans text-[clamp(1.65rem,3vw,2.65rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            >
              {selectedSubject.level} - {selectedSubject.name} Board Questions &amp; Solutions
            </h1>
            <p className="mt-1.5 text-sm text-[#F4F4F5]/75 sm:text-base">
              {selectedSubject.bengaliName} · {selectedSubject.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-[4px] border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-2 font-mono text-xs font-bold text-emerald-300 lg:self-auto">
            <span>মোট বোর্ড প্রশ্ন: {filteredExams.length}টি</span>
          </div>
        </div>

        {/* Subject Quick Switcher (SSC & HSC) */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#F4F4F5]/10 pt-5 md:grid-cols-2">
          <div>
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
              SSC Subjects
            </div>
            <div className="flex flex-wrap gap-2">
              {sscSubjects.map((sub) => {
                const active = sub.id === selectedSubject.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSubject(sub)}
                    className={`rounded-[2px] border px-3 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113]'
                        : 'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/75 hover:border-[#F59E0B]/50 hover:text-[#F4F4F5]'
                    }`}
                  >
                    {sub.name} ({sub.subjectCode})
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-400">
              HSC Subjects
            </div>
            <div className="flex flex-wrap gap-2">
              {hscSubjects.map((sub) => {
                const active = sub.id === selectedSubject.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onSelectSubject(sub)}
                    className={`rounded-[2px] border px-3 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113]'
                        : 'border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/75 hover:border-[#F59E0B]/50 hover:text-[#F4F4F5]'
                    }`}
                  >
                    {sub.name} ({sub.subjectCode})
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Admin Upload Option (Visible directly when Admin is authenticated) */}
      {isAdmin && (
        <div className="rounded-[8px] border border-[#F59E0B]/40 bg-[#18181B] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#F4F4F5]">
                  Admin Upload — বোর্ড প্রশ্ন ও সমাধান PDF আপলোড
                </h2>
                <p className="text-xs text-[#F4F4F5]/65">
                  Level, Subject, Board ও Year নির্বাচন করে Question PDF এবং Solution PDF আলাদাভাবে আপলোড করুন।
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setUploadPanelOpen((prev) => !prev)}
              className="rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-xs font-bold text-[#F59E0B] hover:border-[#F59E0B] cursor-pointer"
            >
              {uploadPanelOpen ? 'ফর্ম লুকান' : 'আপলোড ফর্ম খুলুন'}
            </button>
          </div>

          {uploadPanelOpen && (
            <form
              onSubmit={handleAdminUploadSubmit}
              className="mt-5 space-y-4 border-t border-[#F4F4F5]/10 pt-5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label
                    htmlFor="admin-bq-level"
                    className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75"
                  >
                    Level (শ্রেণি)
                  </label>
                  <select
                    id="admin-bq-level"
                    value={uploadLevel}
                    onChange={(e) =>
                      handleUploadLevelChange(e.target.value as ExamLevel)
                    }
                    className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs font-semibold text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  >
                    <option value="SSC">SSC</option>
                    <option value="HSC">HSC</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-bq-subject"
                    className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75"
                  >
                    Subject (বিষয়)
                  </label>
                  <select
                    id="admin-bq-subject"
                    value={uploadSubjectId}
                    onChange={(e) => handleUploadSubjectChange(e.target.value)}
                    className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs font-semibold text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  >
                    {uploadLevelSubjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name} ({sub.subjectCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-bq-board"
                    className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75"
                  >
                    Board (শিক্ষা বোর্ড)
                  </label>
                  <select
                    id="admin-bq-board"
                    value={uploadBoard}
                    onChange={(e) =>
                      setUploadBoard(e.target.value as EducationBoard)
                    }
                    className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs font-semibold text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  >
                    {EDUCATION_BOARDS.map((board) => (
                      <option key={board} value={board}>
                        {board} Board
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-bq-year"
                    className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75"
                  >
                    Exam Year (সাল)
                  </label>
                  <select
                    id="admin-bq-year"
                    value={uploadYear}
                    onChange={(e) => setUploadYear(Number(e.target.value))}
                    className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs font-semibold text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  >
                    {BOARD_EXAM_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-bq-code"
                    className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F4F4F5]/75"
                  >
                    Subject Code
                  </label>
                  <input
                    id="admin-bq-code"
                    type="text"
                    value={uploadSubjectCode}
                    onChange={(e) => setUploadSubjectCode(e.target.value)}
                    placeholder="e.g. 107"
                    className="min-h-[42px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4">
                  <label
                    htmlFor="admin-bq-question-pdf"
                    className="flex items-center justify-between text-xs font-bold text-[#F4F4F5]"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                      <span>1. Question Upload (PDF বা Text / Link)</span>
                    </span>
                  </label>
                  <input
                    ref={questionInputRef}
                    id="admin-bq-question-pdf"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      handlePdfSelection(
                        e.target.files?.[0] ?? null,
                        setQuestionFile
                      )
                    }
                    className="block w-full text-xs text-[#F4F4F5]/75 file:mr-3 file:rounded-[2px] file:border file:border-[#F59E0B]/40 file:bg-[#F59E0B]/15 file:px-3 file:py-1.5 file:font-mono file:text-[11px] file:font-bold file:text-[#F59E0B] file:cursor-pointer"
                  />
                  {questionFile && (
                    <p className="font-mono text-[11px] text-emerald-300">
                      নির্বাচিত: {questionFile.name} (
                      {(questionFile.size / 1024).toFixed(0)} KB)
                    </p>
                  )}
                  <input
                    type="url"
                    value={questionLinkInput}
                    onChange={(e) => setQuestionLinkInput(e.target.value)}
                    placeholder="অথবা Question URL / Drive Link পেস্ট করুন (https://...)"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={questionTextInput}
                    onChange={(e) => setQuestionTextInput(e.target.value)}
                    placeholder="অথবা Question Text এখানে পেস্ট করুন..."
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <div className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] p-4">
                  <label
                    htmlFor="admin-bq-solution-pdf"
                    className="flex items-center justify-between text-xs font-bold text-[#F4F4F5]"
                  >
                    <span className="flex items-center gap-2">
                      <FileCheck2
                        className="h-4 w-4 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>2. Solution Upload (PDF বা Text / Link)</span>
                    </span>
                  </label>
                  <input
                    ref={solutionInputRef}
                    id="admin-bq-solution-pdf"
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      handlePdfSelection(
                        e.target.files?.[0] ?? null,
                        setSolutionFile
                      )
                    }
                    className="block w-full text-xs text-[#F4F4F5]/75 file:mr-3 file:rounded-[2px] file:border file:border-emerald-400/40 file:bg-emerald-500/15 file:px-3 file:py-1.5 file:font-mono file:text-[11px] file:font-bold file:text-emerald-300 file:cursor-pointer"
                  />
                  {solutionFile && (
                    <p className="font-mono text-[11px] text-emerald-300">
                      নির্বাচিত: {solutionFile.name} (
                      {(solutionFile.size / 1024).toFixed(0)} KB)
                    </p>
                  )}
                  <input
                    type="url"
                    value={solutionLinkInput}
                    onChange={(e) => setSolutionLinkInput(e.target.value)}
                    placeholder="অথবা Solution URL / Drive Link পেস্ট করুন (https://...)"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={solutionTextInput}
                    onChange={(e) => setSolutionTextInput(e.target.value)}
                    placeholder="অথবা Solution / Answer Text এখানে পেস্ট করুন..."
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              {uploadStatus && (
                <div
                  role="status"
                  className={`flex items-center gap-2 rounded-[4px] border px-3.5 py-2.5 text-xs font-semibold ${
                    uploadStatus.type === 'success'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/35 bg-red-500/10 text-red-300'
                  }`}
                >
                  {uploadStatus.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{uploadStatus.text}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[#F4F4F5]/60">
                  নোট: একই Board ও Year-এ পরে আলাদাভাবে Solution PDF আপলোড করলে তা স্বয়ংক্রিয়ভাবে যুক্ত হবে।
                </p>
                <button
                  type="submit"
                  disabled={uploadSubmitting}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {uploadSubmitting ? 'আপলোড হচ্ছে...' : 'প্রশ্ন / সমাধান সংরক্ষণ করুন'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 2. Real-Time Search & Filter Bar */}
      <div className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-6">
              <label
                htmlFor="filter-search-board-topic"
                className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Search by Topic or Year (টপিক বা সাল দিয়ে খুঁজুন)</span>
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F4F5]/45"
                  aria-hidden="true"
                />
                <input
                  id="filter-search-board-topic"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="e.g. Pahela Boishakh, Narration, HTML, 2025..."
                  aria-label="Filter board questions in real time by topic and year"
                  className="min-h-[44px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-2.5 pr-9 pl-10 text-sm font-medium text-[#F4F4F5] placeholder-[#F4F4F5]/40 focus:border-[#F59E0B] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#F4F4F5]/60 hover:text-[#F59E0B] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="filter-select-board"
                className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]"
              >
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Select Board</span>
              </label>
              <select
                id="filter-select-board"
                value={boardFilter}
                onChange={(e) =>
                  setBoardFilter(e.target.value as 'all' | EducationBoard)
                }
                className="min-h-[44px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3.5 py-2.5 text-sm font-medium text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="all">All Boards (সকল বোর্ড)</option>
                {EDUCATION_BOARDS.map((board) => (
                  <option key={board} value={board}>
                    {board}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="filter-select-year"
                className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Select Year</span>
              </label>
              <select
                id="filter-select-year"
                value={yearFilter === 'all' ? 'all' : String(yearFilter)}
                onChange={(e) =>
                  setYearFilter(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  )
                }
                className="min-h-[44px] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3.5 py-2.5 font-mono text-sm font-medium text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="all">All Years (সকল বছর)</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBoardFilter('all');
                setYearFilter('all');
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-4 py-2 font-mono text-xs font-bold text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ফিল্টার রিসেট</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 & 4. Question & Solution List (Desktop Table + Mobile Cards) */}
      {filteredExams.length === 0 ? (
        <div className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] px-6 py-14 text-center">
          <FileText
            className="mx-auto h-10 w-10 text-[#F59E0B]/60"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-lg font-bold text-[#F4F4F5]">
            নির্বাচিত টপিক, বোর্ড বা বছরে এখনো কোনো প্রশ্ন পাওয়া যায়নি
          </h3>
          <p className="mt-1.5 text-sm text-[#F4F4F5]/65">
            অনুগ্রহ করে সার্চ শব্দ পরিবর্তন করুন অথবা All Boards ও All Years নির্বাচন করে দেখুন।
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBoardFilter('all');
                setYearFilter('all');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 cursor-pointer"
            >
              সকল প্রশ্ন ও ফিল্টার রিসেট করুন
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table View */}
          <div className="hidden overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#F4F4F5]/12 bg-[#141417] font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                    <th className="px-5 py-3.5">Board Name</th>
                    <th className="px-4 py-3.5">Exam Year</th>
                    <th className="px-4 py-3.5">Subject Code</th>
                    <th className="px-4 py-3.5">Question Actions</th>
                    <th className="px-5 py-3.5">Solution Actions</th>
                    {isAdmin && <th className="px-4 py-3.5 text-right">Manage</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]/10 text-sm">
                  {filteredExams.map((item) => {
                    const hasQuestion = hasBoardQuestionAvailable(item);
                    const hasSolution = hasBoardSolutionAvailable(item);
                    const qDownloading = downloadingKey === `${item.id}-question`;
                    const sDownloading = downloadingKey === `${item.id}-solution`;

                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#111113]/65"
                      >
                        <td className="px-5 py-4">
                          <div className="font-bold text-[#F4F4F5]">
                            {item.board} Board
                          </div>
                          <div className="mt-0.5 text-xs text-[#F4F4F5]/60">
                            {item.level} {item.subjectName}
                          </div>
                          {(() => {
                            const matchedTopic = getMatchedTopicPreview(item);
                            return matchedTopic ? (
                              <div className="mt-1 max-w-[320px] truncate font-mono text-[11px] text-[#F59E0B]/85">
                                Topic: {matchedTopic}
                              </div>
                            ) : null;
                          })()}
                        </td>

                        <td className="px-4 py-4 font-mono text-sm font-bold text-[#F59E0B] tabular-nums">
                          {item.year}
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-block rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1 font-mono text-xs font-bold text-[#F4F4F5]">
                            {item.subjectCode}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          {hasQuestion ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setViewerState({ item, kind: 'question' })
                                }
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113] px-3 py-1.5 font-mono text-[11px] font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View Question</span>
                              </button>
                              <button
                                type="button"
                                disabled={qDownloading}
                                onClick={() => handleDownload(item, 'question')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-3 py-1.5 font-mono text-[11px] font-bold text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {qDownloading
                                    ? 'Preparing...'
                                    : 'Download Question PDF'}
                                </span>
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1 font-mono text-[11px] text-[#F4F4F5]/55">
                              Question Pending
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {hasSolution ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setViewerState({ item, kind: 'solution' })
                                }
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-300 transition-colors hover:bg-emerald-500/20 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View Solution</span>
                              </button>
                              <button
                                type="button"
                                disabled={sDownloading}
                                onClick={() => handleDownload(item, 'solution')}
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-emerald-400/45 bg-emerald-500 px-3 py-1.5 font-mono text-[11px] font-bold text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {sDownloading
                                    ? 'Preparing...'
                                    : 'Download Solution PDF'}
                                </span>
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F59E0B]">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Solution Coming Soon</span>
                            </span>
                          )}
                        </td>

                        {isAdmin && (
                          <td className="px-4 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteExam(item)}
                              aria-label={`Delete ${item.board} ${item.year}`}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-[2px] border border-red-500/30 bg-red-500/10 text-red-300 transition-colors hover:bg-red-500/20 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Small Screen Card List View */}
          <div className="grid grid-cols-1 gap-4 lg:hidden">
            {filteredExams.map((item) => {
              const hasQuestion = hasBoardQuestionAvailable(item);
              const hasSolution = hasBoardSolutionAvailable(item);
              const qDownloading = downloadingKey === `${item.id}-question`;
              const sDownloading = downloadingKey === `${item.id}-solution`;

              return (
                <article
                  key={item.id}
                  className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-5"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-[#F4F4F5]/10 pb-3.5">
                    <div>
                      <div className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                        {item.level} · {item.subjectName}
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-[#F4F4F5]">
                        {item.board} Board — {item.year}
                      </h3>
                      {(() => {
                        const matchedTopic = getMatchedTopicPreview(item);
                        return matchedTopic ? (
                          <p className="mt-1 line-clamp-1 font-mono text-[11px] text-[#F59E0B]/85">
                            Topic: {matchedTopic}
                          </p>
                        ) : null;
                      })()}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1 font-mono text-xs font-bold text-[#F59E0B]">
                        Code: {item.subjectCode}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteExam(item)}
                          aria-label={`Delete ${item.board} ${item.year}`}
                          className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-[2px] border border-red-500/30 bg-red-500/10 text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {/* Question Row */}
                    <div>
                      <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F4F4F5]/60">
                        Question Paper
                      </div>
                      {hasQuestion ? (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() =>
                              setViewerState({ item, kind: 'question' })
                            }
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113] px-3 py-2 font-mono text-xs font-bold text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Question</span>
                          </button>
                          <button
                            type="button"
                            disabled={qDownloading}
                            onClick={() => handleDownload(item, 'question')}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-3 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {qDownloading
                                ? 'Preparing...'
                                : 'Download Question PDF'}
                            </span>
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-xs text-[#F4F4F5]/60">
                          Question Pending
                        </span>
                      )}
                    </div>

                    {/* Solution Row */}
                    <div>
                      <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F4F4F5]/60">
                        Board Solution
                      </div>
                      {hasSolution ? (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() =>
                              setViewerState({ item, kind: 'solution' })
                            }
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 font-mono text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View Solution</span>
                          </button>
                          <button
                            type="button"
                            disabled={sDownloading}
                            onClick={() => handleDownload(item, 'solution')}
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] bg-emerald-500 px-3 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {sDownloading
                                ? 'Preparing...'
                                : 'Download Solution PDF'}
                            </span>
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#F59E0B]">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Solution Coming Soon</span>
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Question / Solution View Modal */}
      {viewerState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-paper-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setViewerState(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[8px] border border-[#F59E0B]/35 bg-[#111113] shadow-2xl">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 bg-[#18181B] px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
                  <span
                    className={
                      viewerState.kind === 'question'
                        ? 'text-[#F59E0B]'
                        : 'text-emerald-400'
                    }
                  >
                    {viewerState.kind === 'question'
                      ? 'Board Question Paper'
                      : 'Board Exam Solution'}
                  </span>
                  <span className="text-[#F4F4F5]/40">·</span>
                  <span className="text-[#F4F4F5]/75">
                    Code: {viewerState.item.subjectCode}
                  </span>
                </div>
                <h2
                  id="board-paper-modal-title"
                  className="mt-1 text-lg font-bold text-[#F4F4F5] sm:text-xl"
                >
                  {viewerState.item.level} {viewerState.item.subjectName} —{' '}
                  {viewerState.item.board} Board {viewerState.item.year}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDownload(viewerState.item, viewerState.kind)
                  }
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] px-3.5 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer ${
                    viewerState.kind === 'question'
                      ? 'bg-[#F59E0B]'
                      : 'bg-emerald-500'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {viewerState.kind === 'question'
                      ? 'Download Question PDF'
                      : 'Download Solution PDF'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewerState(null)}
                  aria-label="Close modal"
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {(() => {
                const uploadedPdfUrl =
                  viewerState.kind === 'question'
                    ? viewerState.item.questionPdfDataUrl
                    : viewerState.item.solutionPdfDataUrl;
                const pastedText =
                  viewerState.kind === 'question'
                    ? viewerState.item.questionText?.trim()
                    : viewerState.item.solutionText?.trim();
                const pastedLink =
                  viewerState.kind === 'question'
                    ? viewerState.item.questionLink?.trim()
                    : viewerState.item.solutionLink?.trim();

                if (uploadedPdfUrl) {
                  return (
                    <div className="space-y-3">
                      <iframe
                        title={`${viewerState.item.board} ${viewerState.item.year} ${viewerState.kind}`}
                        src={uploadedPdfUrl}
                        className="h-[68vh] w-full rounded-[4px] border border-[#F4F4F5]/15 bg-white"
                      />
                      <p className="text-center text-xs text-[#F4F4F5]/65">
                        মোবাইল ব্রাউজারে PDF প্রিভিউ না দেখালে উপরের Download PDF বাটনে ক্লিক করুন।
                      </p>
                    </div>
                  );
                }

                const sections =
                  viewerState.kind === 'question'
                    ? viewerState.item.questionSections ?? []
                    : viewerState.item.solutionSections ?? [];

                return (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] px-4 py-3 text-xs text-[#F4F4F5]/80">
                      <span>
                        {viewerState.item.examTitle ||
                          `${viewerState.item.level} Examination ${viewerState.item.year} — ${viewerState.item.board} Board`}
                      </span>
                      {viewerState.item.marksAndTime && (
                        <span className="font-mono font-bold text-[#F59E0B]">
                          {viewerState.item.marksAndTime}
                        </span>
                      )}
                    </div>

                    {pastedLink && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                            External Resource Link
                          </p>
                          <p className="mt-1 truncate font-mono text-xs text-[#F4F4F5]/85">
                            {pastedLink}
                          </p>
                        </div>
                        <a
                          href={pastedLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90"
                        >
                          <span>Open Link</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}

                    {pastedText && (
                      <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5">
                        <h3 className="border-b border-[#F4F4F5]/10 pb-2.5 text-sm font-bold text-[#F59E0B] sm:text-base">
                          {viewerState.kind === 'question'
                            ? 'Question Paper Text'
                            : 'Solution / Answer Text'}
                        </h3>
                        <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#F4F4F5]/90">
                          {pastedText}
                        </pre>
                      </div>
                    )}

                    {sections.map((section, idx) => (
                      <div
                        key={idx}
                        className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 sm:p-5"
                      >
                        <h3 className="border-b border-[#F4F4F5]/10 pb-2.5 text-sm font-bold text-[#F59E0B] sm:text-base">
                          {section.heading}
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#F4F4F5]/85">
                          {section.items.map((line, lineIdx) => (
                            <li key={lineIdx} className="flex gap-2.5">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import { useMemo, useRef, useState } from 'react';
import {
  FileCheck2,
  FileText,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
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
  EducationBoard,
  ExamLevel,
} from '../types/coaching';
import {
  adminBulkUpsertBoardExamPapers,
  adminDeleteBoardExamPaper,
  adminUpsertBoardExamPaper,
  type AppDatabase,
  type BulkBoardEntryInput,
} from '../utils/appDb';

interface AdminBoardQuestionsTabProps {
  boardExams: BoardExamItem[];
  onDbUpdated: (db: AppDatabase) => void;
  onStatus: (type: 'success' | 'error', text: string) => void;
}

const MAX_UPLOAD_PDF_BYTES = 1.5 * 1024 * 1024;

function readPdfAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read PDF'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read PDF'));
    reader.readAsDataURL(file);
  });
}

function getContentSourceSummary(
  item: BoardExamItem,
  kind: 'question' | 'solution'
): { available: boolean; badge: string } {
  const pdfName =
    kind === 'question' ? item.questionPdfName : item.solutionPdfName;
  const pdfUrl =
    kind === 'question' ? item.questionPdfDataUrl : item.solutionPdfDataUrl;
  const text = kind === 'question' ? item.questionText : item.solutionText;
  const link = kind === 'question' ? item.questionLink : item.solutionLink;
  const sections =
    kind === 'question' ? item.questionSections : item.solutionSections;

  if (pdfUrl) {
    return {
      available: true,
      badge: `PDF: ${pdfName || 'Uploaded'}`,
    };
  }
  if (text?.trim()) {
    return {
      available: true,
      badge: link?.trim() ? 'Text + Link' : 'Text Content',
    };
  }
  if (link?.trim()) {
    return {
      available: true,
      badge: 'External Link',
    };
  }
  if (sections && sections.length > 0) {
    return {
      available: true,
      badge: 'Archive Notes',
    };
  }
  return {
    available: false,
    badge: kind === 'question' ? 'Pending' : 'Coming Soon',
  };
}

interface BulkBoardDraftRow {
  board: EducationBoard;
  included: boolean;
  questionFile: File | null;
  questionTextOrLink: string;
  solutionFile: File | null;
  solutionTextOrLink: string;
}

function createInitialBulkRows(): BulkBoardDraftRow[] {
  return EDUCATION_BOARDS.map((board) => ({
    board,
    included: true,
    questionFile: null,
    questionTextOrLink: '',
    solutionFile: null,
    solutionTextOrLink: '',
  }));
}

export default function AdminBoardQuestionsTab({
  boardExams,
  onDbUpdated,
  onStatus,
}: AdminBoardQuestionsTabProps) {
  const [uploadMode, setUploadMode] = useState<'single' | 'bulk'>('single');

  // 1 & 2. Single Upload / Edit Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [level, setLevel] = useState<ExamLevel>('SSC');
  const [subjectId, setSubjectId] = useState<string>('ssc-eng-1');
  const [board, setBoard] = useState<EducationBoard>('Dhaka');
  const [year, setYear] = useState<number>(2025);
  const [subjectCode, setSubjectCode] = useState<string>('107');

  const [questionInputMode, setQuestionInputMode] = useState<'pdf' | 'text'>(
    'pdf'
  );
  const [questionFile, setQuestionFile] = useState<File | null>(null);
  const [questionText, setQuestionText] = useState('');
  const [questionLink, setQuestionLink] = useState('');

  const [solutionInputMode, setSolutionInputMode] = useState<'pdf' | 'text'>(
    'pdf'
  );
  const [solutionFile, setSolutionFile] = useState<File | null>(null);
  const [solutionText, setSolutionText] = useState('');
  const [solutionLink, setSolutionLink] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const questionFileRef = useRef<HTMLInputElement | null>(null);
  const solutionFileRef = useRef<HTMLInputElement | null>(null);

  // 3. Bulk Upload (All 9 Boards at Once) state
  const [bulkLevel, setBulkLevel] = useState<ExamLevel>('SSC');
  const [bulkSubjectId, setBulkSubjectId] = useState<string>('ssc-eng-1');
  const [bulkYear, setBulkYear] = useState<number>(2025);
  const [bulkSubjectCode, setBulkSubjectCode] = useState<string>('107');
  const [bulkRows, setBulkRows] = useState<BulkBoardDraftRow[]>(
    createInitialBulkRows
  );
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  // 4. Manage Uploaded Items Table filters + Replace File state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState<'all' | ExamLevel>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterBoard, setFilterBoard] = useState<'all' | EducationBoard>('all');
  const [filterYear, setFilterYear] = useState<'all' | number>('all');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'complete' | 'missing-solution'
  >('all');

  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [replaceQuestionFile, setReplaceQuestionFile] = useState<File | null>(
    null
  );
  const [replaceSolutionFile, setReplaceSolutionFile] = useState<File | null>(
    null
  );

  const singleSubjects = useMemo(() => getSubjectsByLevel(level), [level]);
  const bulkSubjects = useMemo(
    () => getSubjectsByLevel(bulkLevel),
    [bulkLevel]
  );

  const availableFilterSubjects = useMemo(() => {
    if (filterLevel === 'all') return BOARD_SUBJECTS;
    return getSubjectsByLevel(filterLevel);
  }, [filterLevel]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return boardExams
      .filter((item) => {
        if (filterLevel !== 'all' && item.level !== filterLevel) return false;
        if (filterSubject !== 'all' && item.subjectId !== filterSubject)
          return false;
        if (filterBoard !== 'all' && item.board !== filterBoard) return false;
        if (filterYear !== 'all' && item.year !== filterYear) return false;

        const solReady = hasBoardSolutionAvailable(item);
        if (filterStatus === 'complete' && !solReady) return false;
        if (filterStatus === 'missing-solution' && solReady) return false;

        if (!q) return true;
        return (
          item.board.toLowerCase().includes(q) ||
          item.subjectName.toLowerCase().includes(q) ||
          item.level.toLowerCase().includes(q) ||
          item.subjectCode.toLowerCase().includes(q) ||
          String(item.year).includes(q) ||
          (item.questionPdfName || '').toLowerCase().includes(q) ||
          (item.solutionPdfName || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        if (a.level !== b.level) return a.level.localeCompare(b.level);
        return a.board.localeCompare(b.board);
      });
  }, [
    boardExams,
    searchQuery,
    filterLevel,
    filterSubject,
    filterBoard,
    filterYear,
    filterStatus,
  ]);

  const validatePdf = (file: File | null): boolean => {
    if (!file) return true;
    if (
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      onStatus('error', 'অনুগ্রহ করে শুধুমাত্র PDF ফাইল (.pdf) নির্বাচন করুন।');
      return false;
    }
    if (file.size > MAX_UPLOAD_PDF_BYTES) {
      onStatus(
        'error',
        'প্রতিটি PDF ফাইল ১.৫ MB বা তার কম হতে হবে (Browser Storage সীমা)।'
      );
      return false;
    }
    return true;
  };

  const handleSingleLevelChange = (nextLvl: ExamLevel) => {
    setLevel(nextLvl);
    const list = getSubjectsByLevel(nextLvl);
    if (list[0]) {
      setSubjectId(list[0].id);
      setSubjectCode(list[0].subjectCode);
    }
  };

  const handleSingleSubjectChange = (nextId: string) => {
    setSubjectId(nextId);
    const matched = BOARD_SUBJECTS.find((s) => s.id === nextId);
    if (matched) setSubjectCode(matched.subjectCode);
  };

  const resetSingleForm = () => {
    setEditingId(null);
    setQuestionFile(null);
    setQuestionText('');
    setQuestionLink('');
    setSolutionFile(null);
    setSolutionText('');
    setSolutionLink('');
    if (questionFileRef.current) questionFileRef.current.value = '';
    if (solutionFileRef.current) solutionFileRef.current.value = '';
  };

  const handleSingleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validatePdf(questionFile) || !validatePdf(solutionFile)) return;

    setSubmitting(true);
    try {
      const questionPdfDataUrl = questionFile
        ? await readPdfAsDataUrl(questionFile)
        : undefined;
      const solutionPdfDataUrl = solutionFile
        ? await readPdfAsDataUrl(solutionFile)
        : undefined;

      const result = adminUpsertBoardExamPaper({
        editingId,
        level,
        subjectId,
        board,
        year,
        subjectCode,
        questionPdfDataUrl,
        questionPdfName: questionFile?.name,
        questionText,
        questionLink,
        solutionPdfDataUrl,
        solutionPdfName: solutionFile?.name,
        solutionText,
        solutionLink,
      });

      if (!result.ok) {
        onStatus('error', result.error);
        return;
      }

      onDbUpdated(result.db);
      onStatus(
        'success',
        editingId
          ? `${result.item.level} ${result.item.subjectName} (${result.item.board} ${result.item.year}) সফলভাবে আপডেট হয়েছে।`
          : `${result.item.level} ${result.item.subjectName} (${result.item.board} ${result.item.year}) আপলোড ও পাবলিক পেজে যুক্ত হয়েছে।`
      );
      resetSingleForm();
    } catch {
      onStatus('error', 'ফাইল আপলোড করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditItem = (item: BoardExamItem) => {
    setUploadMode('single');
    setEditingId(item.id);
    setLevel(item.level);
    setSubjectId(item.subjectId);
    setBoard(item.board);
    setYear(item.year);
    setSubjectCode(item.subjectCode);
    setQuestionText(item.questionText || '');
    setQuestionLink(item.questionLink || '');
    setSolutionText(item.solutionText || '');
    setSolutionLink(item.solutionLink || '');
    setQuestionFile(null);
    setSolutionFile(null);
    if (item.questionText || item.questionLink) {
      setQuestionInputMode('text');
    } else {
      setQuestionInputMode('pdf');
    }
    if (item.solutionText || item.solutionLink) {
      setSolutionInputMode('text');
    } else {
      setSolutionInputMode('pdf');
    }
    onStatus(
      'success',
      `${item.level} ${item.subjectName} (${item.board} ${item.year}) এডিট করার জন্য উপরের ফর্মে লোড হয়েছে।`
    );
  };

  const handleReplaceFilesSubmit = async (item: BoardExamItem) => {
    if (!replaceQuestionFile && !replaceSolutionFile) {
      onStatus(
        'error',
        'রিপ্লেস করার জন্য অন্তত Question PDF অথবা Solution PDF নির্বাচন করুন।'
      );
      return;
    }
    if (
      !validatePdf(replaceQuestionFile) ||
      !validatePdf(replaceSolutionFile)
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const questionPdfDataUrl = replaceQuestionFile
        ? await readPdfAsDataUrl(replaceQuestionFile)
        : undefined;
      const solutionPdfDataUrl = replaceSolutionFile
        ? await readPdfAsDataUrl(replaceSolutionFile)
        : undefined;

      const result = adminUpsertBoardExamPaper({
        editingId: item.id,
        level: item.level,
        subjectId: item.subjectId,
        board: item.board,
        year: item.year,
        subjectCode: item.subjectCode,
        questionPdfDataUrl,
        questionPdfName: replaceQuestionFile?.name,
        solutionPdfDataUrl,
        solutionPdfName: replaceSolutionFile?.name,
      });

      if (!result.ok) {
        onStatus('error', result.error);
        return;
      }

      onDbUpdated(result.db);
      setReplacingId(null);
      setReplaceQuestionFile(null);
      setReplaceSolutionFile(null);
      onStatus(
        'success',
        `${item.board} Board ${item.year}-এর PDF ফাইল সফলভাবে পরিবর্তন (Replace) করা হয়েছে।`
      );
    } catch {
      onStatus('error', 'ফাইল রিপ্লেস করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = (item: BoardExamItem) => {
    const db = adminDeleteBoardExamPaper(item.id);
    onDbUpdated(db);
    if (editingId === item.id) resetSingleForm();
    if (replacingId === item.id) setReplacingId(null);
    onStatus(
      'success',
      `${item.level} ${item.subjectName} (${item.board} ${item.year}) মুছে ফেলা হয়েছে।`
    );
  };

  // Bulk Upload handlers
  const handleBulkLevelChange = (nextLvl: ExamLevel) => {
    setBulkLevel(nextLvl);
    const list = getSubjectsByLevel(nextLvl);
    if (list[0]) {
      setBulkSubjectId(list[0].id);
      setBulkSubjectCode(list[0].subjectCode);
    }
  };

  const handleBulkSubjectChange = (nextId: string) => {
    setBulkSubjectId(nextId);
    const matched = BOARD_SUBJECTS.find((s) => s.id === nextId);
    if (matched) setBulkSubjectCode(matched.subjectCode);
  };

  const updateBulkRow = (
    boardName: EducationBoard,
    patch: Partial<BulkBoardDraftRow>
  ) => {
    setBulkRows((prev) =>
      prev.map((row) =>
        row.board === boardName ? { ...row, ...patch } : row
      )
    );
  };

  const handleBulkSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const activeRows = bulkRows.filter((r) => r.included);

    for (const row of activeRows) {
      if (!validatePdf(row.questionFile) || !validatePdf(row.solutionFile)) {
        return;
      }
    }

    setBulkSubmitting(true);
    try {
      const entries: BulkBoardEntryInput[] = [];
      for (const row of activeRows) {
        const qVal = row.questionTextOrLink.trim();
        const sVal = row.solutionTextOrLink.trim();
        const isQLink = /^https?:\/\//i.test(qVal);
        const isSLink = /^https?:\/\//i.test(sVal);

        const questionPdfDataUrl = row.questionFile
          ? await readPdfAsDataUrl(row.questionFile)
          : undefined;
        const solutionPdfDataUrl = row.solutionFile
          ? await readPdfAsDataUrl(row.solutionFile)
          : undefined;

        entries.push({
          board: row.board,
          questionPdfDataUrl,
          questionPdfName: row.questionFile?.name,
          questionText: !isQLink && qVal ? qVal : undefined,
          questionLink: isQLink ? qVal : undefined,
          solutionPdfDataUrl,
          solutionPdfName: row.solutionFile?.name,
          solutionText: !isSLink && sVal ? sVal : undefined,
          solutionLink: isSLink ? sVal : undefined,
        });
      }

      const result = adminBulkUpsertBoardExamPapers({
        level: bulkLevel,
        subjectId: bulkSubjectId,
        year: bulkYear,
        subjectCode: bulkSubjectCode,
        entries,
      });

      if (!result.ok) {
        onStatus('error', result.error);
        return;
      }

      onDbUpdated(result.db);
      setBulkRows(createInitialBulkRows());
      onStatus(
        'success',
        `${bulkLevel} ${
          BOARD_SUBJECTS.find((s) => s.id === bulkSubjectId)?.name ?? ''
        } (${bulkYear})-এর ${result.savedCount}টি বোর্ডের প্রশ্ন ও সমাধান একসাথে আপলোড হয়েছে!`
      );
    } catch {
      onStatus('error', 'বাল্ক আপলোড সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher Bar: Single Upload / Edit vs Bulk 9-Board Upload */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] px-5 py-3.5">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
            All 9 Bangladesh Education Boards
          </p>
          <p className="text-xs text-[#F4F4F5]/75">
            এখানে আপলোডকৃত যেকোনো প্রশ্ন বা সমাধান সাথে সাথেই পাবলিক Board Questions পেজে প্রদর্শিত হবে।
          </p>
        </div>

        <div
          role="group"
          aria-label="Upload mode"
          className="inline-flex rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-1"
        >
          <button
            type="button"
            onClick={() => setUploadMode('single')}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
              uploadMode === 'single'
                ? 'bg-[#F59E0B] text-[#111113]'
                : 'text-[#F4F4F5]/70 hover:text-[#F4F4F5]'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{editingId ? 'Edit Board Paper' : 'Single Upload'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetSingleForm();
              setUploadMode('bulk');
            }}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
              uploadMode === 'bulk'
                ? 'bg-[#F59E0B] text-[#111113]'
                : 'text-[#F4F4F5]/70 hover:text-[#F4F4F5]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bulk Upload (All 9 Boards)</span>
          </button>
        </div>
      </div>

      {/* MODE 1: SINGLE UPLOAD / EDIT FORM */}
      {uploadMode === 'single' ? (
        <form
          onSubmit={handleSingleSubmit}
          className="space-y-4 rounded-[6px] border border-[#F59E0B]/35 bg-[#18181B] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/10 pb-3">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#F4F4F5]">
                {editingId
                  ? 'বোর্ড প্রশ্ন ও সমাধান এডিট / আপডেট করুন'
                  : 'SSC ও HSC বোর্ড প্রশ্ন এবং সমাধান আপলোড করুন'}
              </h3>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetSingleForm}
                className="inline-flex items-center gap-1 rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113] px-3 py-1 font-mono text-[11px] font-bold text-[#F4F4F5]/80 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>এডিট বাতিল</span>
              </button>
            )}
          </div>

          {/* 1. Dropdowns: Level, Subject, Board, Year, Code */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Exam Level <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={level}
                onChange={(e) =>
                  handleSingleLevelChange(e.target.value as ExamLevel)
                }
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Subject (বিষয়) <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={subjectId}
                onChange={(e) => handleSingleSubjectChange(e.target.value)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {singleSubjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name} ({sub.subjectCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Education Board <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value as EducationBoard)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {EDUCATION_BOARDS.map((b) => (
                  <option key={b} value={b}>
                    {b} Board
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Exam Year <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {BOARD_EXAM_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Subject Code
              </label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          {/* 2. File & Text/Link Upload Options */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Question Upload */}
            <div className="space-y-3 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#F4F4F5]">
                  <FileText className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                  <span>Question Upload</span>
                </span>
                <div className="inline-flex rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setQuestionInputMode('pdf')}
                    className={`rounded-[2px] px-2.5 py-1 font-bold cursor-pointer ${
                      questionInputMode === 'pdf'
                        ? 'bg-[#F59E0B] text-[#111113]'
                        : 'text-[#F4F4F5]/70'
                    }`}
                  >
                    PDF File
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionInputMode('text')}
                    className={`rounded-[2px] px-2.5 py-1 font-bold cursor-pointer ${
                      questionInputMode === 'text'
                        ? 'bg-[#F59E0B] text-[#111113]'
                        : 'text-[#F4F4F5]/70'
                    }`}
                  >
                    Paste Text / Link
                  </button>
                </div>
              </div>

              {questionInputMode === 'pdf' ? (
                <div>
                  <input
                    ref={questionFileRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      setQuestionFile(e.target.files?.[0] ?? null)
                    }
                    className="block w-full text-xs text-[#F4F4F5]/75 file:mr-3 file:rounded-[2px] file:border file:border-[#F59E0B]/40 file:bg-[#F59E0B]/15 file:px-3 file:py-1.5 file:font-mono file:text-[11px] file:font-bold file:text-[#F59E0B] file:cursor-pointer"
                  />
                  {questionFile && (
                    <p className="mt-1.5 font-mono text-[11px] text-emerald-300">
                      নির্বাচিত: {questionFile.name} (
                      {(questionFile.size / 1024).toFixed(0)} KB)
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <input
                    type="url"
                    value={questionLink}
                    onChange={(e) => setQuestionLink(e.target.value)}
                    placeholder="Question PDF / Drive Link (https://...)"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="অথবা সম্পূর্ণ Question Text এখানে পেস্ট করুন..."
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Solution Upload */}
            <div className="space-y-3 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#F4F4F5]">
                  <FileCheck2
                    className="h-4 w-4 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Solution / Answer Upload</span>
                </span>
                <div className="inline-flex rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setSolutionInputMode('pdf')}
                    className={`rounded-[2px] px-2.5 py-1 font-bold cursor-pointer ${
                      solutionInputMode === 'pdf'
                        ? 'bg-emerald-500 text-[#111113]'
                        : 'text-[#F4F4F5]/70'
                    }`}
                  >
                    PDF File
                  </button>
                  <button
                    type="button"
                    onClick={() => setSolutionInputMode('text')}
                    className={`rounded-[2px] px-2.5 py-1 font-bold cursor-pointer ${
                      solutionInputMode === 'text'
                        ? 'bg-emerald-500 text-[#111113]'
                        : 'text-[#F4F4F5]/70'
                    }`}
                  >
                    Paste Text / Link
                  </button>
                </div>
              </div>

              {solutionInputMode === 'pdf' ? (
                <div>
                  <input
                    ref={solutionFileRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) =>
                      setSolutionFile(e.target.files?.[0] ?? null)
                    }
                    className="block w-full text-xs text-[#F4F4F5]/75 file:mr-3 file:rounded-[2px] file:border file:border-emerald-400/40 file:bg-emerald-500/15 file:px-3 file:py-1.5 file:font-mono file:text-[11px] file:font-bold file:text-emerald-300 file:cursor-pointer"
                  />
                  {solutionFile && (
                    <p className="mt-1.5 font-mono text-[11px] text-emerald-300">
                      নির্বাচিত: {solutionFile.name} (
                      {(solutionFile.size / 1024).toFixed(0)} KB)
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <input
                    type="url"
                    value={solutionLink}
                    onChange={(e) => setSolutionLink(e.target.value)}
                    placeholder="Solution PDF / Drive Link (https://...)"
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={solutionText}
                    onChange={(e) => setSolutionText(e.target.value)}
                    placeholder="অথবা সম্পূর্ণ Solution / Answer Text এখানে পেস্ট করুন..."
                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? 'সংরক্ষণ হচ্ছে...'
                  : editingId
                    ? 'আপডেট সংরক্ষণ করুন'
                    : 'বোর্ড প্রশ্ন / সমাধান আপলোড করুন'}
              </span>
            </button>
          </div>
        </form>
      ) : (
        /* MODE 2: BULK UPLOAD / QUICK ADD (ALL 9 BOARDS FOR SUBJECT & YEAR) */
        <form
          onSubmit={handleBulkSubmit}
          className="space-y-4 rounded-[6px] border border-[#F59E0B]/35 bg-[#18181B] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/10 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#F4F4F5]">
                Bulk Upload — একসাথে সকল ৯টি শিক্ষা বোর্ডের প্রশ্ন ও সমাধান যুক্ত করুন
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#F4F4F5]/65">
              যে বোর্ডগুলোতে PDF বা Text/Link দেবেন সেগুলো একসাথে যুক্ত হবে
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Exam Level
              </label>
              <select
                value={bulkLevel}
                onChange={(e) =>
                  handleBulkLevelChange(e.target.value as ExamLevel)
                }
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Subject (বিষয়)
              </label>
              <select
                value={bulkSubjectId}
                onChange={(e) => handleBulkSubjectChange(e.target.value)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {bulkSubjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name} ({sub.subjectCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Exam Year
              </label>
              <select
                value={bulkYear}
                onChange={(e) => setBulkYear(Number(e.target.value))}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {BOARD_EXAM_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                Subject Code
              </label>
              <input
                type="text"
                value={bulkSubjectCode}
                onChange={(e) => setBulkSubjectCode(e.target.value)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F4F4F5]/12 bg-[#141417] font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                  <th className="px-3 py-2.5">Board</th>
                  <th className="px-3 py-2.5">Question (PDF / Text or Link)</th>
                  <th className="px-3 py-2.5">Solution (PDF / Text or Link)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]/10">
                {bulkRows.map((row) => (
                  <tr key={row.board} className="align-top">
                    <td className="px-3 py-2.5">
                      <label className="flex items-center gap-2 font-bold text-[#F4F4F5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={row.included}
                          onChange={(e) =>
                            updateBulkRow(row.board, {
                              included: e.target.checked,
                            })
                          }
                          className="accent-[#F59E0B]"
                        />
                        <span>{row.board}</span>
                      </label>
                    </td>

                    <td className="px-3 py-2.5 space-y-1.5">
                      <input
                        type="file"
                        disabled={!row.included}
                        accept="application/pdf,.pdf"
                        onChange={(e) =>
                          updateBulkRow(row.board, {
                            questionFile: e.target.files?.[0] ?? null,
                          })
                        }
                        className="block w-full text-[11px] text-[#F4F4F5]/75 file:mr-2 file:rounded-[2px] file:border file:border-[#F59E0B]/40 file:bg-[#F59E0B]/15 file:px-2 file:py-1 file:font-mono file:text-[10px] file:font-bold file:text-[#F59E0B] disabled:opacity-40"
                      />
                      <input
                        type="text"
                        disabled={!row.included}
                        value={row.questionTextOrLink}
                        onChange={(e) =>
                          updateBulkRow(row.board, {
                            questionTextOrLink: e.target.value,
                          })
                        }
                        placeholder="অথবা Question Text / https:// লিংক..."
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-1.5 text-[11px] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none disabled:opacity-40"
                      />
                    </td>

                    <td className="px-3 py-2.5 space-y-1.5">
                      <input
                        type="file"
                        disabled={!row.included}
                        accept="application/pdf,.pdf"
                        onChange={(e) =>
                          updateBulkRow(row.board, {
                            solutionFile: e.target.files?.[0] ?? null,
                          })
                        }
                        className="block w-full text-[11px] text-[#F4F4F5]/75 file:mr-2 file:rounded-[2px] file:border file:border-emerald-400/40 file:bg-emerald-500/15 file:px-2 file:py-1 file:font-mono file:text-[10px] file:font-bold file:text-emerald-300 disabled:opacity-40"
                      />
                      <input
                        type="text"
                        disabled={!row.included}
                        value={row.solutionTextOrLink}
                        onChange={(e) =>
                          updateBulkRow(row.board, {
                            solutionTextOrLink: e.target.value,
                          })
                        }
                        placeholder="অথবা Solution Text / https:// লিংক..."
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-1.5 text-[11px] text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none disabled:opacity-40"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setBulkRows(createInitialBulkRows())}
              className="rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-[11px] font-bold text-[#F4F4F5]/75 hover:border-[#F59E0B] cursor-pointer"
            >
              ফর্ম রিসেট করুন
            </button>
            <button
              type="submit"
              disabled={bulkSubmitting}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>
                {bulkSubmitting
                  ? 'বাল্ক আপলোড হচ্ছে...'
                  : 'সবগুলো বোর্ড একসাথে আপলোড করুন'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* 4. MANAGE UPLOADED ITEMS (SEARCHABLE & FILTERABLE TABLE) */}
      <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h4 className="text-sm font-bold text-[#F4F4F5]">
            আপলোডকৃত বোর্ড প্রশ্ন ও সমাধান তালিকা ({filteredItems.length}টি)
          </h4>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#F59E0B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="বোর্ড, বিষয়, কোড বা সাল খুঁজুন..."
                className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-1.5 pr-3 pl-8 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value as 'all' | ExamLevel);
                setFilterSubject('all');
              }}
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Levels</option>
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
            </select>

            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {availableFilterSubjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.level} · {sub.name}
                </option>
              ))}
            </select>

            <select
              value={filterBoard}
              onChange={(e) =>
                setFilterBoard(e.target.value as 'all' | EducationBoard)
              }
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Boards</option>
              {EDUCATION_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={filterYear === 'all' ? 'all' : String(filterYear)}
              onChange={(e) =>
                setFilterYear(
                  e.target.value === 'all' ? 'all' : Number(e.target.value)
                )
              }
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Years</option>
              {BOARD_EXAM_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as 'all' | 'complete' | 'missing-solution'
                )
              }
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="complete">Solution Ready</option>
              <option value="missing-solution">Solution Missing</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113]">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F4F4F5]/12 bg-[#141417] font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                <th className="px-4 py-3">Level &amp; Subject</th>
                <th className="px-4 py-3">Board &amp; Year</th>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Solution</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5]/10">
              {filteredItems.map((exam) => {
                const qMeta = getContentSourceSummary(exam, 'question');
                const sMeta = getContentSourceSummary(exam, 'solution');
                const isReplacing = replacingId === exam.id;

                return (
                  <tr key={exam.id} className="align-top hover:bg-[#18181B]/50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#F4F4F5]">
                        {exam.level} · {exam.subjectName}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#F59E0B]">
                        Code: {exam.subjectCode}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#F4F4F5]">
                        {exam.board} Board
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#F4F4F5]/65">
                        {exam.year}
                      </div>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px]">
                      <span
                        className={
                          hasBoardQuestionAvailable(exam)
                            ? 'text-emerald-300'
                            : 'text-[#F4F4F5]/50'
                        }
                      >
                        {qMeta.available ? `✓ ${qMeta.badge}` : qMeta.badge}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px]">
                      <span
                        className={
                          hasBoardSolutionAvailable(exam)
                            ? 'text-emerald-300'
                            : 'text-[#F59E0B]'
                        }
                      >
                        {sMeta.available ? `✓ ${sMeta.badge}` : sMeta.badge}
                      </span>

                      {/* Inline Replace File Drawer */}
                      {isReplacing && (
                        <div className="mt-2.5 space-y-2 rounded-[4px] border border-[#F59E0B]/40 bg-[#18181B] p-2.5 font-sans">
                          <p className="font-mono text-[10px] font-bold uppercase text-[#F59E0B]">
                            Replace PDF Files
                          </p>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={(e) =>
                              setReplaceQuestionFile(e.target.files?.[0] ?? null)
                            }
                            aria-label="Replace Question PDF"
                            className="block w-full text-[11px] text-[#F4F4F5]/75 file:mr-2 file:rounded-[2px] file:border file:border-[#F59E0B]/40 file:bg-[#F59E0B]/15 file:px-2 file:py-1 file:font-mono file:text-[10px] file:font-bold file:text-[#F59E0B]"
                          />
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={(e) =>
                              setReplaceSolutionFile(e.target.files?.[0] ?? null)
                            }
                            aria-label="Replace Solution PDF"
                            className="block w-full text-[11px] text-[#F4F4F5]/75 file:mr-2 file:rounded-[2px] file:border file:border-emerald-400/40 file:bg-emerald-500/15 file:px-2 file:py-1 file:font-mono file:text-[10px] file:font-bold file:text-emerald-300"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleReplaceFilesSubmit(exam)}
                              className="rounded-[2px] bg-[#F59E0B] px-2.5 py-1 font-mono text-[10px] font-bold text-[#111113] cursor-pointer"
                            >
                              Save Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReplacingId(null);
                                setReplaceQuestionFile(null);
                                setReplaceSolutionFile(null);
                              }}
                              className="rounded-[2px] border border-[#F4F4F5]/20 px-2.5 py-1 font-mono text-[10px] text-[#F4F4F5]/75 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditItem(exam)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplacingId(isReplacing ? null : exam.id);
                            setReplaceQuestionFile(null);
                            setReplaceSolutionFile(null);
                          }}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-[2px] border border-sky-400/40 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" aria-hidden="true" />
                          <span>Replace File</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(exam)}
                          aria-label={`Delete ${exam.board} ${exam.year}`}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-[2px] border border-red-500/35 bg-red-500/10 px-2.5 py-1 font-mono text-[10px] font-bold text-red-300 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredItems.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-xs text-[#F4F4F5]/60"
                  >
                    কোনো বোর্ড প্রশ্ন পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

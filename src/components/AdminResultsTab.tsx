import { useMemo, useState } from 'react';
import {
  Award,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { CHECK_RESULT_EXAM_NAMES } from '../constants/resultsData';
import type { StudentProfile } from '../constants/studentPortalData';
import { BATCH_OPTIONS } from '../types/admission';
import type {
  CheckResultExamName,
  PublishedExamResult,
  SubjectMarkEntry,
} from '../types/coaching';
import {
  adminDeletePublishedResult,
  adminImportResultsCsv,
  adminUpsertPublishedResult,
  formatBengaliDate,
  toAsciiDigits,
  type AppDatabase,
} from '../utils/appDb';

interface AdminResultsTabProps {
  students: StudentProfile[];
  publishedResults: PublishedExamResult[];
  onDbUpdated: (db: AppDatabase) => void;
  onStatus: (type: 'success' | 'error', text: string) => void;
}

function getDefaultSubjectsForClass(studentClass: string): SubjectMarkEntry[] {
  if (studentClass.startsWith('HSC')) {
    return [
      { subject: 'HSC English 1st Paper', obtainedMarks: 80, totalMarks: 100 },
      { subject: 'HSC English 2nd Paper', obtainedMarks: 82, totalMarks: 100 },
      { subject: 'HSC ICT (275)', obtainedMarks: 88, totalMarks: 100 },
    ];
  }
  return [
    { subject: 'English', obtainedMarks: 80, totalMarks: 100 },
    { subject: 'Mathematics', obtainedMarks: 85, totalMarks: 100 },
  ];
}

export default function AdminResultsTab({
  students,
  publishedResults,
  onDbUpdated,
  onStatus,
}: AdminResultsTabProps) {
  const [studentClass, setStudentClass] = useState<string>('HSC 2nd Year');
  const [examName, setExamName] = useState<CheckResultExamName>(
    'Monthly Model Test'
  );
  const [rollNo, setRollNo] = useState('');
  const [studentName, setStudentName] = useState('');
  const [examDate, setExamDate] = useState(() => formatBengaliDate(new Date()));
  const [teacherRemarks, setTeacherRemarks] = useState('');
  const [subjects, setSubjects] = useState<SubjectMarkEntry[]>(() =>
    getDefaultSubjectsForClass('HSC 2nd Year')
  );

  // CSV Upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploadingCsv, setUploadingCsv] = useState(false);

  // Filter published list
  const [listFilterClass, setListFilterClass] = useState<string>('all');
  const [listSearch, setListSearch] = useState('');

  const classStudents = useMemo(
    () => students.filter((s) => s.batch === studentClass),
    [students, studentClass]
  );

  const filteredPublished = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return publishedResults.filter((item) => {
      if (listFilterClass !== 'all' && item.studentClass !== listFilterClass) {
        return false;
      }
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        toAsciiDigits(item.rollNo).toLowerCase().includes(toAsciiDigits(q)) ||
        (item.studentId || '').toLowerCase().includes(q) ||
        item.examName.toLowerCase().includes(q)
      );
    });
  }, [publishedResults, listFilterClass, listSearch]);

  const handleClassChange = (nextClass: string) => {
    setStudentClass(nextClass);
    setSubjects(getDefaultSubjectsForClass(nextClass));
  };

  const handleSelectExistingStudent = (studentId: string) => {
    const matched = students.find((s) => s.id === studentId);
    if (!matched) return;
    setStudentClass(matched.batch);
    setRollNo(toAsciiDigits(matched.rollNo));
    setStudentName(matched.name);
    setSubjects(getDefaultSubjectsForClass(matched.batch));
  };

  const handleRollBlur = () => {
    const clean = toAsciiDigits(rollNo).trim().replace(/^0+/, '');
    if (!clean) return;
    const matched = classStudents.find((s) => {
      const sRoll = toAsciiDigits(s.rollNo).trim().replace(/^0+/, '');
      return sRoll === clean || s.id.toUpperCase() === rollNo.trim().toUpperCase();
    });
    if (matched && !studentName.trim()) {
      setStudentName(matched.name);
    }
  };

  const updateSubjectRow = (
    index: number,
    field: keyof SubjectMarkEntry,
    value: string
  ) => {
    setSubjects((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        if (field === 'subject') {
          return { ...row, subject: value };
        }
        if (field === 'obtainedMarks') {
          return { ...row, obtainedMarks: Number(value) || 0 };
        }
        if (field === 'totalMarks') {
          return { ...row, totalMarks: Math.max(1, Number(value) || 100) };
        }
        return row;
      })
    );
  };

  const addSubjectRow = () => {
    setSubjects((prev) => [
      ...prev,
      { subject: '', obtainedMarks: 0, totalMarks: 100 },
    ]);
  };

  const removeSubjectRow = (index: number) => {
    setSubjects((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const handleSaveSingleResult = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = adminUpsertPublishedResult({
      studentClass,
      examName,
      rollNo,
      studentName,
      examDate,
      subjects,
      teacherRemarks,
    });
    if (!res.ok) {
      onStatus('error', res.error);
      return;
    }
    onDbUpdated(res.db);
    onStatus(
      'success',
      `${res.result.studentName} (Roll: ${res.result.rollNo}) — ${res.result.studentClass} (${res.result.examName}) ফলাফল সংরক্ষণ ও প্রকাশিত হয়েছে।`
    );
  };

  const handleLoadIntoForm = (item: PublishedExamResult) => {
    setStudentClass(item.studentClass);
    setExamName(item.examName);
    setRollNo(toAsciiDigits(item.rollNo));
    setStudentName(item.studentName);
    setExamDate(item.examDate);
    setTeacherRemarks(item.teacherRemarks);
    setSubjects(
      item.subjects.map((s) => ({
        subject: s.subject,
        obtainedMarks: s.obtainedMarks,
        totalMarks: s.totalMarks,
      }))
    );
    onStatus(
      'success',
      `রোল ${item.rollNo} (${item.studentName})-এর নম্বর এডিটরের ফর্মে লোড করা হয়েছে।`
    );
  };

  const handleDeleteResult = (item: PublishedExamResult) => {
    const db = adminDeletePublishedResult(item.id);
    onDbUpdated(db);
    onStatus(
      'success',
      `রোল ${item.rollNo} (${item.examName})-এর প্রকাশিত ফলাফল মুছে ফেলা হয়েছে।`
    );
  };

  const handleCsvUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!csvFile) {
      onStatus('error', 'অনুগ্রহ করে একটি .csv ফাইল নির্বাচন করুন।');
      return;
    }
    setUploadingCsv(true);
    try {
      const csvText = await csvFile.text();
      const res = adminImportResultsCsv({
        csvText,
        studentClass,
        examName,
      });
      if (!res.ok) {
        onStatus('error', res.error);
        return;
      }
      onDbUpdated(res.db);
      setCsvFile(null);
      onStatus(
        'success',
        `${studentClass} (${examName})-এর ${res.importedCount} জন শিক্ষার্থীর ফলাফল CSV থেকে সফলভাবে আপলোড হয়েছে।`
      );
    } catch {
      onStatus('error', 'CSV ফাইল পড়া যায়নি। অনুগ্রহ করে সঠিক ফরম্যাট ব্যবহার করুন।');
    } finally {
      setUploadingCsv(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sample = [
      'Roll,StudentName,Subject,Obtained,Total,Remarks',
      '101,তাহমিদ হাসান,HSC English 1st Paper,88,100,অসাধারণ প্রস্তুতি ও নির্ভুল লেখা।',
      '101,তাহমিদ হাসান,HSC ICT (275),93,100,অসাধারণ প্রস্তুতি ও নির্ভুল লেখা।',
      '102,আরিফুর রহমান,HSC English 1st Paper,79,100,ভালো উন্নতি হয়েছে।',
      '102,আরিফুর রহমান,HSC ICT (275),85,100,ভালো উন্নতি হয়েছে।',
    ].join('\n');

    const blob = new Blob([`\uFEFF${sample}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'secc-results-sample-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Single Student Result Entry Form */}
        <form
          onSubmit={handleSaveSingleResult}
          className="space-y-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F5]/10 pb-3">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#F4F4F5]">
                পরীক্ষার নম্বর এন্ট্রি / আপডেট করুন (Admin Result Entry)
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
                Class / Level <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={studentClass}
                onChange={(e) => handleClassChange(e.target.value)}
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {BATCH_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
                Exam Name <span className="text-[#F59E0B]">*</span>
              </label>
              <select
                value={examName}
                onChange={(e) =>
                  setExamName(e.target.value as CheckResultExamName)
                }
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                {CHECK_RESULT_EXAM_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {classStudents.length > 0 && (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/70">
                নিবন্ধিত শিক্ষার্থী থেকে বেছে নিন (ঐচ্ছিক Auto-fill)
              </label>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) handleSelectExistingStudent(e.target.value);
                }}
                className="w-full rounded-[4px] border border-[#F59E0B]/30 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              >
                <option value="">
                  -- {studentClass} ব্যাচের তালিকা থেকে সিলেক্ট করুন --
                </option>
                {classStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    Roll {st.rollNo} · {st.name} ({st.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
                Student Roll No <span className="text-[#F59E0B]">*</span>
              </label>
              <input
                type="text"
                required
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                onBlur={handleRollBlur}
                placeholder="যেমন: 101"
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
                Student&apos;s Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="শিক্ষার্থীর নাম"
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
                Exam Date
              </label>
              <input
                type="text"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                placeholder="তারিখ"
                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          {/* Subject-wise Marks */}
          <div className="space-y-2 rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#F59E0B]">
                বিষয়ভিত্তিক নম্বর (Subject Marks)
              </span>
              <button
                type="button"
                onClick={addSubjectRow}
                className="inline-flex items-center gap-1 rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 cursor-pointer"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add Subject</span>
              </button>
            </div>

            <div className="space-y-2">
              {subjects.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2"
                >
                  <input
                    type="text"
                    required
                    value={row.subject}
                    onChange={(e) =>
                      updateSubjectRow(idx, 'subject', e.target.value)
                    }
                    placeholder="বিষয়ের নাম"
                    className="col-span-6 rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    max={row.totalMarks}
                    required
                    value={row.obtainedMarks}
                    onChange={(e) =>
                      updateSubjectRow(idx, 'obtainedMarks', e.target.value)
                    }
                    title="Obtained Marks"
                    placeholder="প্রাপ্ত"
                    className="col-span-2 rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2 py-1.5 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={row.totalMarks}
                    onChange={(e) =>
                      updateSubjectRow(idx, 'totalMarks', e.target.value)
                    }
                    title="Full Marks"
                    placeholder="মোট"
                    className="col-span-3 rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2 py-1.5 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeSubjectRow(idx)}
                    disabled={subjects.length <= 1}
                    aria-label="বিষয়টি সরান"
                    className="col-span-1 flex h-8 items-center justify-center rounded-[4px] border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 disabled:opacity-35 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/80">
              Teacher&apos;s Remarks (শিক্ষকের মন্তব্য)
            </label>
            <textarea
              rows={2}
              value={teacherRemarks}
              onChange={(e) => setTeacherRemarks(e.target.value)}
              placeholder="শিক্ষার্থীর পারফরম্যান্স সম্পর্কে সংক্ষিপ্ত মন্তব্য লিখুন..."
              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>ফলাফল সংরক্ষণ ও প্রকাশ করুন</span>
            </button>
          </div>
        </form>

        {/* Right 5 Cols: Bulk CSV Result Upload */}
        <form
          onSubmit={handleCsvUpload}
          className="flex flex-col justify-between space-y-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5 lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#F4F4F5]/10 pb-3">
              <Upload className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#F4F4F5]">
                CSV ফাইল দিয়ে একসাথে নম্বর আপলোড
              </h3>
            </div>

            <p className="text-xs leading-relaxed text-[#F4F4F5]/70">
              বামের ফর্মে নির্বাচিত <span className="font-bold text-[#F59E0B]">{studentClass}</span> ও{' '}
              <span className="font-bold text-[#F59E0B]">{examName}</span> পরীক্ষার জন্য নিচের কলাম অনুযায়ী CSV ফাইল আপলোড করুন:
            </p>

            <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113] p-3 font-mono text-[11px] text-[#F4F4F5]/80">
              Roll, StudentName, Subject, Obtained, Total, Remarks
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]">
                CSV ফাইল নির্বাচন করুন (.csv)
              </label>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
                className="block w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] p-2.5 text-xs text-[#F4F4F5]/75 file:mr-3 file:rounded-[2px] file:border file:border-[#F59E0B]/40 file:bg-[#F59E0B]/15 file:px-3 file:py-1.5 file:font-mono file:text-[11px] file:font-bold file:text-[#F59E0B]"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#F59E0B] underline-offset-4 hover:underline cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>নমুনা CSV টেমপ্লেট ডাউনলোড করুন</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={uploadingCsv}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[2px] border border-[#F59E0B]/60 bg-[#111113] px-4 py-2 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] disabled:opacity-50 cursor-pointer"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>
              {uploadingCsv ? 'আপলোড হচ্ছে...' : 'CSV থেকে ফলাফল ইমপোর্ট করুন'}
            </span>
          </button>
        </form>
      </div>

      {/* Published Results List */}
      <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-[#F4F4F5]">
            প্রকাশিত মার্কশিট তালিকা ({filteredPublished.length}টি)
          </h4>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#F59E0B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="রোল বা নাম খুঁজুন..."
                className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-1.5 pr-3 pl-8 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <select
              value={listFilterClass}
              onChange={(e) => setListFilterClass(e.target.value)}
              className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="all">সকল শ্রেণি (All)</option>
              {BATCH_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredPublished.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] px-4 py-3 text-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 font-bold text-[#F4F4F5]">
                  <span>{item.studentName}</span>
                  <span className="rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2 py-0.5 font-mono text-[10px] text-[#F59E0B]">
                    Roll {item.rollNo}
                  </span>
                  <span className="font-mono text-[11px] font-normal text-[#F4F4F5]/70">
                    {item.studentClass} · {item.examName}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#F4F4F5]/70">
                  <span>
                    Total:{' '}
                    <strong className="text-[#F4F4F5]">
                      {item.totalObtained}/{item.totalMaxMarks}
                    </strong>{' '}
                    ({item.percentage}%)
                  </span>
                  <span className="text-emerald-300">Grade: {item.grade}</span>
                  <span className="text-[#F4F4F5]/55">
                    {item.subjects.map((s) => `${s.subject}: ${s.obtainedMarks}/${s.totalMarks}`).join(' | ')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadIntoForm(item)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1.5 font-mono text-[11px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>এডিট</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteResult(item)}
                  aria-label={`Delete result for Roll ${item.rollNo}`}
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

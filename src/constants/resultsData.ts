import type {
  CheckResultExamName,
  PublishedExamResult,
  SubjectMarkEntry,
} from '../types/coaching';

export const CHECK_RESULT_EXAM_NAMES: CheckResultExamName[] = [
  'Weekly Test',
  'Monthly Model Test',
  'Final Exam',
];

export function calculateGradeFromPercentage(percent: number): string {
  if (percent >= 80) return 'A+';
  if (percent >= 70) return 'A';
  if (percent >= 60) return 'A-';
  if (percent >= 50) return 'B';
  if (percent >= 40) return 'C';
  if (percent >= 33) return 'D';
  return 'F';
}

export function buildComputedResult(params: {
  id: string;
  studentId?: string;
  rollNo: string;
  studentName: string;
  studentClass: string;
  examName: CheckResultExamName;
  examDate: string;
  subjects: SubjectMarkEntry[];
  teacherRemarks: string;
  updatedAtLabel: string;
}): PublishedExamResult {
  const normalizedSubjects = params.subjects.map((entry) => {
    const total = Math.max(1, Number(entry.totalMarks) || 100);
    const obtained = Math.max(0, Math.min(total, Number(entry.obtainedMarks) || 0));
    const pct = (obtained / total) * 100;
    return {
      subject: entry.subject.trim(),
      obtainedMarks: obtained,
      totalMarks: total,
      grade: entry.grade?.trim() || calculateGradeFromPercentage(pct),
    };
  });

  const totalObtained = normalizedSubjects.reduce(
    (sum, s) => sum + s.obtainedMarks,
    0
  );
  const totalMaxMarks = normalizedSubjects.reduce(
    (sum, s) => sum + s.totalMarks,
    0
  );
  const percentage =
    totalMaxMarks > 0
      ? Number(((totalObtained / totalMaxMarks) * 100).toFixed(1))
      : 0;

  return {
    id: params.id,
    studentId: params.studentId,
    rollNo: params.rollNo,
    studentName: params.studentName,
    studentClass: params.studentClass,
    examName: params.examName,
    examDate: params.examDate,
    subjects: normalizedSubjects,
    totalObtained,
    totalMaxMarks,
    percentage,
    grade: calculateGradeFromPercentage(percentage),
    teacherRemarks: params.teacherRemarks,
    updatedAtLabel: params.updatedAtLabel,
  };
}

export const DEFAULT_PUBLISHED_RESULTS: PublishedExamResult[] = [
  buildComputedResult({
    id: 'res-hsc2-101-monthly',
    studentId: 'SECC-2026-101',
    rollNo: '101',
    studentName: 'তাহমিদ হাসান',
    studentClass: 'HSC 2nd Year',
    examName: 'Monthly Model Test',
    examDate: '০৬ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'HSC English 1st Paper', obtainedMarks: 88, totalMarks: 100 },
      { subject: 'HSC English 2nd Paper', obtainedMarks: 85, totalMarks: 100 },
      { subject: 'HSC ICT (275)', obtainedMarks: 93, totalMarks: 100 },
    ],
    teacherRemarks:
      'অসাধারণ প্রস্তুতি! ICT প্রোগ্রামিং ও HTML অংশে সর্বোচ্চ দক্ষতা দেখিয়েছে। এভাবে অনুশীলন চালিয়ে গেলে বোর্ডে A+ নিশ্চিত।',
    updatedAtLabel: '০৮ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-hsc2-101-weekly',
    studentId: 'SECC-2026-101',
    rollNo: '101',
    studentName: 'তাহমিদ হাসান',
    studentClass: 'HSC 2nd Year',
    examName: 'Weekly Test',
    examDate: '১১ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'English Grammar (Modifiers & Connectors)', obtainedMarks: 45, totalMarks: 50 },
      { subject: 'ICT Chapter 3 (Logic Gates)', obtainedMarks: 46, totalMarks: 50 },
    ],
    teacherRemarks:
      'সাপ্তাহিক মূল্যায়নে খুবই সন্তোষজনক ফলাফল। নিয়মিত উপস্থিতি ও হোমওয়ার্ক প্রশংসনীয়।',
    updatedAtLabel: '১২ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-hsc2-101-final',
    studentId: 'SECC-2026-101',
    rollNo: '101',
    studentName: 'তাহমিদ হাসান',
    studentClass: 'HSC 2nd Year',
    examName: 'Final Exam',
    examDate: '১৫ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'HSC English 1st Paper', obtainedMarks: 89, totalMarks: 100 },
      { subject: 'HSC English 2nd Paper', obtainedMarks: 87, totalMarks: 100 },
      { subject: 'HSC ICT (275)', obtainedMarks: 94, totalMarks: 100 },
    ],
    teacherRemarks:
      'চূড়ান্ত বোর্ড-প্রস্তুতি পরীক্ষায় মেধা তালিকায় ১ম স্থান অর্জন করেছে। আন্তরিক অভিনন্দন!',
    updatedAtLabel: '১৫ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-c10-204-monthly',
    studentId: 'SECC-2026-204',
    rollNo: '204',
    studentName: 'নুসরাত জাহান মিম',
    studentClass: 'Class 10',
    examName: 'Monthly Model Test',
    examDate: '০৫ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'SSC English 1st Paper', obtainedMarks: 84, totalMarks: 100 },
      { subject: 'SSC English 2nd Paper', obtainedMarks: 86, totalMarks: 100 },
      { subject: 'General Mathematics', obtainedMarks: 91, totalMarks: 100 },
    ],
    teacherRemarks:
      'গণিতের জ্যামিতি ও ত্রিকোণমিতিতে অসাধারণ উন্নতি হয়েছে। English Freehand Writing আরও একটু ঝালাই করলে ভালো হবে।',
    updatedAtLabel: '০৭ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-c10-204-weekly',
    studentId: 'SECC-2026-204',
    rollNo: '204',
    studentName: 'নুসরাত জাহান মিম',
    studentClass: 'Class 10',
    examName: 'Weekly Test',
    examDate: '১০ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'English (Narration & Tag Question)', obtainedMarks: 44, totalMarks: 50 },
      { subject: 'General Math (Circle Theorems)', obtainedMarks: 47, totalMarks: 50 },
    ],
    teacherRemarks:
      'খাতা অত্যন্ত পরিচ্ছন্ন ও নির্ভুল। সাপ্তাহিক পরীক্ষায় শীর্ষস্থান ধরে রেখেছে।',
    updatedAtLabel: '১১ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-hsc1-112-monthly',
    studentId: 'SECC-2026-112',
    rollNo: '112',
    studentName: 'রাফসান করিম',
    studentClass: 'HSC 1st Year',
    examName: 'Monthly Model Test',
    examDate: '০৭ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'HSC English 1st Paper', obtainedMarks: 78, totalMarks: 100 },
      { subject: 'HSC English 2nd Paper', obtainedMarks: 75, totalMarks: 100 },
      { subject: 'HSC ICT (Chapter 1–3)', obtainedMarks: 84, totalMarks: 100 },
    ],
    teacherRemarks:
      'ভালো অগ্রগতি হয়েছে (+৯ নম্বর উন্নতি)। English Preposition ও Verbs নিয়মগুলো নিয়মিত অনুশীলন করলে সহজেই A+ পাবে।',
    updatedAtLabel: '০৯ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-c9-208-weekly',
    studentId: 'SECC-2026-208',
    rollNo: '208',
    studentName: 'রাকিবুল ইসলাম',
    studentClass: 'Class 9',
    examName: 'Weekly Test',
    examDate: '১১ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'English Grammar & Passage', obtainedMarks: 40, totalMarks: 50 },
      { subject: 'General Mathematics', obtainedMarks: 43, totalMarks: 50 },
    ],
    teacherRemarks:
      'নিয়মিত পড়াশোনায় মনোযোগী। গণিতে আরও ভালো করার যথেষ্ট সম্ভাবনা রয়েছে।',
    updatedAtLabel: '১২ ডিসেম্বর ২০২৬',
  }),
  buildComputedResult({
    id: 'res-c8-302-monthly',
    studentId: 'SECC-2026-302',
    rollNo: '302',
    studentName: 'মাহমুদুল হাসান সিয়াম',
    studentClass: 'Class 8',
    examName: 'Monthly Model Test',
    examDate: '০৮ ডিসেম্বর ২০২৬',
    subjects: [
      { subject: 'English', obtainedMarks: 82, totalMarks: 100 },
      { subject: 'Mathematics', obtainedMarks: 86, totalMarks: 100 },
      { subject: 'General Science & ICT', obtainedMarks: 80, totalMarks: 100 },
    ],
    teacherRemarks:
      'সব বিষয়েই সমান দক্ষতা ও ধারাবাহিক উন্নতি দেখা যাচ্ছে।',
    updatedAtLabel: '১০ ডিসেম্বর ২০২৬',
  }),
];

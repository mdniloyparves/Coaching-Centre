import type { StudyModeOption } from '../types/admission';

export const DEFAULT_BATCH_CAPACITY = 20;

export type AttendanceStatus = 'present' | 'absent' | 'excused';

export interface AttendanceRecord {
  id: string;
  date: string;
  day: string;
  subject: string;
  status: AttendanceStatus;
  statusLabel: string;
}

export interface AssignmentRecord {
  id: string;
  title: string;
  subject: string;
  submittedDate: string;
  score: number;
  total: number;
  grade: string;
  remark: string;
}

export interface ExamProgressRecord {
  id: string;
  examName: string;
  date: string;
  subject: string;
  obtained: number;
  total: number;
  highest: number;
  grade: string;
}

export type FeeStatus = 'Paid' | 'Due' | 'Partial';

export interface StudentPaymentRecord {
  id: string;
  month: string;
  amount: number;
  method: string;
  paidDate: string;
  status: FeeStatus;
  note?: string;
}

export interface StudentProfile {
  id: string;
  pin: string;
  name: string;
  batch: string;
  studyMode?: StudyModeOption;
  batchTime?: string;
  subjects: string;
  rollNo: string;
  guardianMobile: string;
  attendancePercent: number;
  classesAttended: number;
  totalClasses: number;
  assignmentAvgPercent: number;
  examAvgScore: number;
  examDelta: string;
  feeStatus?: FeeStatus;
  monthlyFeeAmount?: number;
  dueAmount?: number;
  lastPaymentMonth?: string;
  paymentHistory?: StudentPaymentRecord[];
  attendanceLog: AttendanceRecord[];
  assignments: AssignmentRecord[];
  exams: ExamProgressRecord[];
}

export const DEMO_STUDENTS: StudentProfile[] = [
  {
    id: 'SECC-2026-101',
    pin: '6697',
    name: 'তাহমিদ হাসান',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১০১',
    guardianMobile: '01712-345678',
    attendancePercent: 92,
    classesAttended: 23,
    totalClasses: 25,
    assignmentAvgPercent: 91,
    examAvgScore: 88,
    examDelta: '+৮ নম্বর উন্নতি',
    feeStatus: 'Paid',
    monthlyFeeAmount: 1000,
    dueAmount: 0,
    lastPaymentMonth: 'ডিসেম্বর ২০২৬',
    paymentHistory: [
      {
        id: 'pay-101-dec',
        month: 'ডিসেম্বর ২০২৬',
        amount: 1000,
        method: 'অফিস ক্যাশ রসিদ (#৪১২)',
        paidDate: '০৫ ডিসেম্বর ২০২৬',
        status: 'Paid',
        note: 'ICT ও English কম্বো ব্যাচ ফি পরিশোধিত',
      },
      {
        id: 'pay-101-nov',
        month: 'নভেম্বর ২০২৬',
        amount: 1000,
        method: 'bKash (01571236697)',
        paidDate: '০৪ নভেম্বর ২০২৬',
        status: 'Paid',
      },
    ],
    attendanceLog: [
      {
        id: 'att-1',
        date: '১২ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: 'ICT (অধ্যায় ৪: HTML টেবিল ও লিংক)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-2',
        date: '১০ ডিসেম্বর ২০২৬',
        day: 'বৃহস্পতিবার',
        subject: 'English 2nd Paper (Modifiers)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-3',
        date: '০৮ ডিসেম্বর ২০২৬',
        day: 'মঙ্গলবার',
        subject: 'ICT (অধ্যায় ৩: লজিক গেট)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-4',
        date: '০৫ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: 'English 1st Paper (Flowchart & Summary)',
        status: 'excused',
        statusLabel: 'ছুটি মঞ্জুর',
      },
      {
        id: 'att-5',
        date: '০৩ ডিসেম্বর ২০২৬',
        day: 'বৃহস্পতিবার',
        subject: 'ICT (সংখ্যা পদ্ধতি রূপান্তর)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'লেকচার শিট ০৪: HTML ফর্ম ও টেবিল ডিজাইন',
        subject: 'ICT',
        submittedDate: '১১ ডিসেম্বর ২০২৬',
        score: 19,
        total: 20,
        grade: 'A+',
        remark: 'কোডিং স্ট্রাকচার অত্যন্ত পরিচ্ছন্ন',
      },
      {
        id: 'asg-2',
        title: 'Grammar Practice: Connectors & Prepositions',
        subject: 'English',
        submittedDate: '০৮ ডিসেম্বর ২০২৬',
        score: 45,
        total: 50,
        grade: 'A+',
        remark: 'শূন্যস্থানের ব্যবহারে ভালো উন্নতি',
      },
      {
        id: 'asg-3',
        title: 'Digital Logic: Half Adder & Full Adder শিট',
        subject: 'ICT',
        submittedDate: '০২ ডিসেম্বর ২০২৬',
        score: 27,
        total: 30,
        grade: 'A+',
        remark: 'সত্যক সারণি নির্ভুল হয়েছে',
      },
      {
        id: 'asg-4',
        title: 'Paragraph & Formal Letter Writing',
        subject: 'English',
        submittedDate: '২৭ নভেম্বর ২০২৬',
        score: 21,
        total: 25,
        grade: 'A',
        remark: 'বানান ও বাক্যগঠন আরও চর্চা করুন',
      },
    ],
    exams: [
      {
        id: 'ex-1',
        examName: 'সাপ্তাহিক টেস্ট ০১',
        date: '১৫ নভেম্বর ২০২৬',
        subject: 'English Grammar',
        obtained: 78,
        total: 100,
        highest: 90,
        grade: 'A',
      },
      {
        id: 'ex-2',
        examName: 'সাপ্তাহিক টেস্ট ০২',
        date: '২২ নভেম্বর ২০২৬',
        subject: 'ICT (অধ্যায় ৩)',
        obtained: 84,
        total: 100,
        highest: 92,
        grade: 'A+',
      },
      {
        id: 'ex-3',
        examName: 'মডেল টেস্ট ০৩',
        date: '২৯ নভেম্বর ২০২৬',
        subject: 'English 1st Paper',
        obtained: 89,
        total: 100,
        highest: 94,
        grade: 'A+',
      },
      {
        id: 'ex-4',
        examName: 'মডেল টেস্ট ০৪',
        date: '০৬ ডিসেম্বর ২০২৬',
        subject: 'ICT (অধ্যায় ৩ ও ৪)',
        obtained: 93,
        total: 100,
        highest: 95,
        grade: 'A+',
      },
    ],
  },
  {
    id: 'SECC-2026-204',
    pin: '2026',
    name: 'নুসরাত জাহান মিম',
    batch: 'Class 10',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '২০৪',
    guardianMobile: '01819-654321',
    attendancePercent: 96,
    classesAttended: 24,
    totalClasses: 25,
    assignmentAvgPercent: 88,
    examAvgScore: 85,
    examDelta: '+১১ নম্বর উন্নতি',
    feeStatus: 'Paid',
    monthlyFeeAmount: 800,
    dueAmount: 0,
    lastPaymentMonth: 'ডিসেম্বর ২০২৬',
    paymentHistory: [
      {
        id: 'pay-204-dec',
        month: 'ডিসেম্বর ২০২৬',
        amount: 800,
        method: 'bKash (01571236697)',
        paidDate: '০৬ ডিসেম্বর ২০২৬',
        status: 'Paid',
        note: 'দশম শ্রেণি সাধারণ ব্যাচ মাসিক ফি',
      },
      {
        id: 'pay-204-nov',
        month: 'নভেম্বর ২০২৬',
        amount: 800,
        method: 'অফিস ক্যাশ রসিদ (#৩৮৭)',
        paidDate: '০৫ নভেম্বর ২০২৬',
        status: 'Paid',
      },
    ],
    attendanceLog: [
      {
        id: 'att-1',
        date: '১২ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: 'সাধারণ গণিত (বৃত্ত সংক্রান্ত উপপাদ্য)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-2',
        date: '১০ ডিসেম্বর ২০২৬',
        day: 'বৃহস্পতিবার',
        subject: 'English 2nd Paper (Narration)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-3',
        date: '০৯ ডিসেম্বর ২০২৬',
        day: 'বুধবার',
        subject: 'সাধারণ গণিত (ত্রিকোণমিতি ৯.১)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-4',
        date: '০৭ ডিসেম্বর ২০২৬',
        day: 'সোমবার',
        subject: 'English 1st Paper (Seen Comprehension)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-5',
        date: '০৪ ডিসেম্বর ২০২৬',
        day: 'শুক্রবার',
        subject: 'সাপ্তাহিক মডেল টেস্ট মূল্যায়ন',
        status: 'absent',
        statusLabel: 'অনুপস্থিত',
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'গণিত শিট: ত্রিকোণমিতি ও দূরত্ব-উচ্চতা',
        subject: 'গণিত',
        submittedDate: '১১ ডিসেম্বর ২০২৬',
        score: 27,
        total: 30,
        grade: 'A+',
        remark: 'চিত্র ও প্রমাণগুলো খুব সুন্দর হয়েছে',
      },
      {
        id: 'asg-2',
        title: 'Completing Sentence ও Tag Question',
        subject: 'English',
        submittedDate: '০৮ ডিসেম্বর ২০২৬',
        score: 18,
        total: 20,
        grade: 'A+',
        remark: 'চমৎকার ধারাবাহিকতা',
      },
      {
        id: 'asg-3',
        title: 'পরিমিতি ১৬.২ অনুশীলন খাতা',
        subject: 'গণিত',
        submittedDate: '০১ ডিসেম্বর ২০২৬',
        score: 21,
        total: 25,
        grade: 'A',
        remark: 'একক লিখতে সতর্ক থাকুন',
      },
    ],
    exams: [
      {
        id: 'ex-1',
        examName: 'রিভিশন টেস্ট ০১',
        date: '১৪ নভেম্বর ২০২৬',
        subject: 'সাধারণ গণিত',
        obtained: 74,
        total: 100,
        highest: 88,
        grade: 'A',
      },
      {
        id: 'ex-2',
        examName: 'রিভিশন টেস্ট ০২',
        date: '২১ নভেম্বর ২০২৬',
        subject: 'English 2nd Paper',
        obtained: 81,
        total: 100,
        highest: 91,
        grade: 'A+',
      },
      {
        id: 'ex-3',
        examName: 'মডেল টেস্ট ০৩',
        date: '২৮ নভেম্বর ২০২৬',
        subject: 'গণিত (জ্যামিতি)',
        obtained: 87,
        total: 100,
        highest: 93,
        grade: 'A+',
      },
      {
        id: 'ex-4',
        examName: 'মডেল টেস্ট ০৪',
        date: '০৫ ডিসেম্বর ২০২৬',
        subject: 'English & গণিত কম্বো',
        obtained: 90,
        total: 100,
        highest: 94,
        grade: 'A+',
      },
    ],
  },
  {
    id: 'SECC-2026-112',
    pin: '1122',
    name: 'রাফসান করিম',
    batch: 'HSC 1st Year',
    studyMode: 'Offline Campus',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১১২',
    guardianMobile: '01911-889900',
    attendancePercent: 88,
    classesAttended: 22,
    totalClasses: 25,
    assignmentAvgPercent: 84,
    examAvgScore: 81,
    examDelta: '+৯ নম্বর উন্নতি',
    feeStatus: 'Due',
    monthlyFeeAmount: 1000,
    dueAmount: 1000,
    lastPaymentMonth: 'নভেম্বর ২০২৬',
    paymentHistory: [
      {
        id: 'pay-112-dec',
        month: 'ডিসেম্বর ২০২৬',
        amount: 1000,
        method: 'বকেয়া (Due)',
        paidDate: 'বকেয়া রয়েছে',
        status: 'Due',
        note: 'ডিসেম্বর মাসের কম্বো ব্যাচ ফি পরিশোধ বাকি',
      },
      {
        id: 'pay-112-nov',
        month: 'নভেম্বর ২০২৬',
        amount: 1000,
        method: 'Nagad (01571236697)',
        paidDate: '০৭ নভেম্বর ২০২৬',
        status: 'Paid',
      },
    ],
    attendanceLog: [
      {
        id: 'att-1',
        date: '১২ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: 'English 2nd Paper (Right Form of Verbs)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-2',
        date: '০৯ ডিসেম্বর ২০২৬',
        day: 'বুধবার',
        subject: 'ICT (অধ্যায় ১ ও ২: কমিউনিকেশন সিস্টেম)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
      {
        id: 'att-3',
        date: '০৭ ডিসেম্বর ২০২৬',
        day: 'সোমবার',
        subject: 'English 1st Paper (Rearranging Sentences)',
        status: 'absent',
        statusLabel: 'অনুপস্থিত',
      },
      {
        id: 'att-4',
        date: '০৫ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: 'ICT (বাইনারি যোগ-বিয়োগ)',
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'ICT শিট ০২: ডেটা ট্রান্সমিশন ও অপটিক্যাল ফাইবার',
        subject: 'ICT',
        submittedDate: '১১ ডিসেম্বর ২০২৬',
        score: 17,
        total: 20,
        grade: 'A+',
        remark: 'চিত্রসহ ব্যাখ্যা ভালো হয়েছে',
      },
      {
        id: 'asg-2',
        title: 'English: Articles & Preposition Worksheet',
        subject: 'English',
        submittedDate: '০৬ ডিসেম্বর ২০২৬',
        score: 40,
        total: 50,
        grade: 'A',
        remark: 'ব্যতিক্রম নিয়মগুলো পুনরায় পড়ুন',
      },
    ],
    exams: [
      {
        id: 'ex-1',
        examName: 'বেসিক টেস্ট ০১',
        date: '১৬ নভেম্বর ২০২৬',
        subject: 'English Grammar',
        obtained: 72,
        total: 100,
        highest: 87,
        grade: 'A',
      },
      {
        id: 'ex-2',
        examName: 'সাপ্তাহিক টেস্ট ০২',
        date: '২৩ নভেম্বর ২০২৬',
        subject: 'ICT (অধ্যায় ২)',
        obtained: 79,
        total: 100,
        highest: 89,
        grade: 'A',
      },
      {
        id: 'ex-3',
        examName: 'মডেল টেস্ট ০৩',
        date: '৩০ নভেম্বর ২০২৬',
        subject: 'English 1st Paper',
        obtained: 84,
        total: 100,
        highest: 92,
        grade: 'A+',
      },
      {
        id: 'ex-4',
        examName: 'মডেল টেস্ট ০৪',
        date: '০৭ ডিসেম্বর ২০২৬',
        subject: 'ICT & English কম্বো',
        obtained: 88,
        total: 100,
        highest: 93,
        grade: 'A+',
      },
    ],
  },
];

function buildRosterSeedStudent(params: {
  id: string;
  pin: string;
  name: string;
  batch: string;
  studyMode: StudyModeOption;
  batchTime: string;
  subjects: string;
  rollNo: string;
  guardianMobile: string;
}): StudentProfile {
  const monthlyFee =
    params.studyMode === 'Online Course'
      ? 600
      : params.batch.startsWith('HSC')
        ? 1000
        : 800;

  return {
    ...params,
    attendancePercent: 90,
    classesAttended: 18,
    totalClasses: 20,
    assignmentAvgPercent: 86,
    examAvgScore: 84,
    examDelta: 'নিয়মিত অগ্রগতি',
    feeStatus: 'Paid',
    monthlyFeeAmount: monthlyFee,
    dueAmount: 0,
    lastPaymentMonth: 'ডিসেম্বর ২০২৬',
    paymentHistory: [
      {
        id: `pay-${params.id}-dec`,
        month: 'ডিসেম্বর ২০২৬',
        amount: monthlyFee,
        method:
          params.studyMode === 'Online Course'
            ? 'bKash (01571236697)'
            : 'অফিস ক্যাশ রসিদ',
        paidDate: '০৮ ডিসেম্বর ২০২৬',
        status: 'Paid',
      },
    ],
    attendanceLog: [
      {
        id: 'att-seed-1',
        date: '১২ ডিসেম্বর ২০২৬',
        day: 'শনিবার',
        subject: params.subjects,
        status: 'present',
        statusLabel: 'উপস্থিত',
      },
    ],
    assignments: [
      {
        id: 'asg-seed-1',
        title: 'সাপ্তাহিক অনুশীলন ও লেকচার শিট',
        subject: params.subjects,
        submittedDate: '১১ ডিসেম্বর ২০২৬',
        score: 18,
        total: 20,
        grade: 'A+',
        remark: 'সন্তোষজনক অংশগ্রহণ',
      },
    ],
    exams: [
      {
        id: 'ex-seed-1',
        examName: 'সাপ্তাহিক মডেল টেস্ট ০১',
        date: '০৬ ডিসেম্বর ২০২৬',
        subject: params.subjects,
        obtained: 84,
        total: 100,
        highest: 94,
        grade: 'A+',
      },
    ],
  };
}

export const INITIAL_STUDENTS: StudentProfile[] = [
  ...DEMO_STUDENTS,
  buildRosterSeedStudent({
    id: 'SECC-2026-115',
    pin: '4115',
    name: 'সাদিয়া আফরিন',
    batch: 'HSC 1st Year',
    studyMode: 'Offline Campus',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১১৫',
    guardianMobile: '01721-104115',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-118',
    pin: '4118',
    name: 'মেহেদী হাসান তানভীর',
    batch: 'HSC 1st Year',
    studyMode: 'Offline Campus',
    batchTime: 'সন্ধ্যার ব্যাচ (সন্ধ্যা ৬:০০ – ৮:০০)',
    subjects: 'English ও ICT',
    rollNo: '১১৮',
    guardianMobile: '01815-204118',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-121',
    pin: '4121',
    name: 'জান্নাতুল ফেরদৌস',
    batch: 'HSC 1st Year',
    studyMode: 'Offline Campus',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১২১',
    guardianMobile: '01912-304121',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-104',
    pin: '4104',
    name: 'আশরাফুল আলম',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১০৪',
    guardianMobile: '01714-404104',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-107',
    pin: '4107',
    name: 'ফারহানা ইয়াসমিন',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    subjects: 'English (1st & 2nd Paper)',
    rollNo: '১০৭',
    guardianMobile: '01817-504107',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-109',
    pin: '4109',
    name: 'তানজিদ আহমেদ',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'ICT ও English',
    rollNo: '১০৯',
    guardianMobile: '01919-604109',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-208',
    pin: '4208',
    name: 'রাকিবুল ইসলাম',
    batch: 'Class 9',
    studyMode: 'Offline Campus',
    batchTime: 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '২০৮',
    guardianMobile: '01731-704208',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-211',
    pin: '4211',
    name: 'সুমাইয়া আক্তার',
    batch: 'Class 9',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '২১১',
    guardianMobile: '01832-804211',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-214',
    pin: '4214',
    name: 'নাফিসা তাসনিম',
    batch: 'Class 10',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '২১৪',
    guardianMobile: '01933-904214',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-302',
    pin: '4302',
    name: 'মাহমুদুল হাসান সিয়াম',
    batch: 'Class 8',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '৩০২',
    guardianMobile: '01744-104302',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-306',
    pin: '4306',
    name: 'তাহিরা খাতুন',
    batch: 'Class 7',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '৩০৬',
    guardianMobile: '01845-204306',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-310',
    pin: '4310',
    name: 'আরিয়ান রহমান',
    batch: 'Class 6',
    studyMode: 'Offline Campus',
    batchTime: 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    rollNo: '৩১০',
    guardianMobile: '01946-304310',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-501',
    pin: '4501',
    name: 'ফাহিম শাহরিয়ার',
    batch: 'HSC 1st Year',
    studyMode: 'Online Course',
    batchTime: 'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)',
    subjects: 'ICT ও English (Online Live + Recorded)',
    rollNo: '৫০১',
    guardianMobile: '01755-404501',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-504',
    pin: '4504',
    name: 'মালিহা চৌধুরী',
    batch: 'HSC 2nd Year',
    studyMode: 'Online Course',
    batchTime: 'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)',
    subjects: 'English 2nd Paper & ICT (Online)',
    rollNo: '৫০৪',
    guardianMobile: '01856-504504',
  }),
  buildRosterSeedStudent({
    id: 'SECC-2026-508',
    pin: '4508',
    name: 'ইশতিয়াক আহমেদ',
    batch: 'Class 10',
    studyMode: 'Online Course',
    batchTime: 'সুবিধামতো রেকর্ডেড + সাপ্তাহিক লাইভ সলভ ক্লাস',
    subjects: 'SSC English & গণিত (Online)',
    rollNo: '৫০৮',
    guardianMobile: '01957-604508',
  }),
];

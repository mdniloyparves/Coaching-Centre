export type ScheduleBatchFilter =
  | 'all'
  | 'HSC 1st Year'
  | 'HSC 2nd Year'
  | 'Class 6–8'
  | 'Class 9–10';

export interface ClassRoutineItem {
  id: string;
  batch: Exclude<ScheduleBatchFilter, 'all'>;
  days: string;
  time: string;
  subjects: string;
  seatLimit: string;
}

export interface ModelTestItem {
  id: string;
  date: string;
  time: string;
  batch: Exclude<ScheduleBatchFilter, 'all'>;
  subjectAndTopic: string;
  marksAndFormat: string;
}

export const SCHEDULE_BATCH_FILTERS: { key: ScheduleBatchFilter; label: string }[] = [
  { key: 'all', label: 'সকল ব্যাচ' },
  { key: 'HSC 1st Year', label: 'HSC 1st Year' },
  { key: 'HSC 2nd Year', label: 'HSC 2nd Year' },
  { key: 'Class 6–8', label: 'Class 6–8' },
  { key: 'Class 9–10', label: 'Class 9–10' },
];

export const CLASS_ROUTINES: ClassRoutineItem[] = [
  {
    id: 'routine-hsc-1-morning',
    batch: 'HSC 1st Year',
    days: 'শনি · সোম · বুধ',
    time: 'সকাল ৮:০০ – ৯:৩০',
    subjects: 'English (1st & 2nd Paper) ও ICT',
    seatLimit: 'সর্বোচ্চ ২০ জন',
  },
  {
    id: 'routine-hsc-2-morning',
    batch: 'HSC 2nd Year',
    days: 'রবি · মঙ্গল · বৃহঃ',
    time: 'সকাল ৮:০০ – ৯:৩০',
    subjects: 'ICT (চূড়ান্ত বোর্ড প্রস্তুতি) ও English',
    seatLimit: 'সর্বোচ্চ ২০ জন',
  },
  {
    id: 'routine-class-6-8',
    batch: 'Class 6–8',
    days: 'রবি থেকে বৃহঃ (৫ দিন)',
    time: 'বিকেল ৩:০০ – ৪:৩০',
    subjects: 'সকল বিষয় (ইংরেজি ও গণিতে বিশেষ গুরুত্ব)',
    seatLimit: 'সর্বোচ্চ ২০ জন',
  },
  {
    id: 'routine-class-9-10',
    batch: 'Class 9–10',
    days: 'রবি থেকে বৃহঃ (৫ দিন)',
    time: 'বিকেল ৪:৪৫ – ৬:৩০',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
    seatLimit: 'সর্বোচ্চ ২০ জন',
  },
  {
    id: 'routine-hsc-afternoon',
    batch: 'HSC 1st Year',
    days: 'শনি · সোম · বুধ',
    time: 'বিকেল ৩:৩০ – ৫:০০',
    subjects: 'ICT (অধ্যায় ৩, ৪, ৫) ও English Grammar',
    seatLimit: 'সর্বোচ্চ ২০ জন',
  },
];

export const MODEL_TESTS: ModelTestItem[] = [
  {
    id: 'mt-hsc-ict-1',
    date: '১৮ ডিসেম্বর ২০২৬ (শুক্রবার)',
    time: 'সকাল ৯:০০ – ১০:৩০',
    batch: 'HSC 2nd Year',
    subjectAndTopic: 'ICT · অধ্যায় ৩ ও ৪ (সংখ্যা পদ্ধতি ও HTML)',
    marksAndFormat: '৫০ নম্বর (CQ + MCQ)',
  },
  {
    id: 'mt-school-6-8',
    date: '১৯ ডিসেম্বর ২০২৬ (শনিবার)',
    time: 'বিকেল ৩:০০ – ৪:১৫',
    batch: 'Class 6–8',
    subjectAndTopic: 'ইংরেজি Grammar (Tense & Voice) ও বীজগণিত',
    marksAndFormat: '৪০ নম্বর (লিখিত)',
  },
  {
    id: 'mt-school-9-10',
    date: '২০ ডিসেম্বর ২০২৬ (রবিবার)',
    time: 'বিকেল ৪:৪৫ – ৬:১৫',
    batch: 'Class 9–10',
    subjectAndTopic: 'SSC ইংরেজি ২য় পত্র ও সাধারণ গণিত রিভিশন',
    marksAndFormat: '৬০ নম্বর (বোর্ড প্যাটার্ন)',
  },
  {
    id: 'mt-hsc-eng-1',
    date: '২৫ ডিসেম্বর ২০২৬ (শুক্রবার)',
    time: 'সকাল ৯:০০ – ১০:৩০',
    batch: 'HSC 1st Year',
    subjectAndTopic: 'HSC English (Preposition, Modifiers & Passage)',
    marksAndFormat: '৫০ নম্বর (বোর্ড মান)',
  },
  {
    id: 'mt-january-diagnostic',
    date: '০২ জানুয়ারী ২০২৭ (শনিবার)',
    time: 'সকাল ৯:৩০ – ১০:৪৫',
    batch: 'HSC 1st Year',
    subjectAndTopic: 'নতুন ব্যাচ ওরিয়েন্টেশন ও বেসিক মূল্যায়ন পরীক্ষা',
    marksAndFormat: '৩০ নম্বর (বেসিক টেস্ট)',
  },
];

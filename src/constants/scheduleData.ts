export type ScheduleBatchFilter =
  | 'all'
  | 'HSC 1st Year'
  | 'HSC 2nd Year'
  | 'Class 6–8'
  | 'Class 9–10';

export interface ClassRoutineItem {
  id: string;
  batch: Exclude<ScheduleBatchFilter, 'all'>;
  seatLimit: string;
  days: string;
  time: string;
  subjects: string;
}

export interface ModelTestItem {
  id: string;
  date: string;
  time: string;
  batch: Exclude<ScheduleBatchFilter, 'all'>;
  subjectAndTopic: string;
  marksAndFormat: string;
}

export const SCHEDULE_BATCH_FILTERS: {
  key: ScheduleBatchFilter;
  label: string;
}[] = [
  { key: 'all', label: 'সকল ব্যাচ' },
  { key: 'HSC 1st Year', label: 'HSC 1st Year' },
  { key: 'HSC 2nd Year', label: 'HSC 2nd Year' },
  { key: 'Class 6–8', label: 'Class 6–8' },
  { key: 'Class 9–10', label: 'Class 9–10' },
];

export const CLASS_ROUTINES: ClassRoutineItem[] = [
  {
    id: 'rt-hsc-1st-morning',
    batch: 'HSC 1st Year',
    seatLimit: 'সর্বোচ্চ ২০ জন (সকালের ব্যাচ)',
    days: 'শনি · সোম · বুধ',
    time: 'সকাল ৭:৩০ – ৯:৩০',
    subjects: 'HSC English (1st & 2nd Paper) ও ICT',
  },
  {
    id: 'rt-hsc-1st-afternoon',
    batch: 'HSC 1st Year',
    seatLimit: 'সর্বোচ্চ ২০ জন (সন্ধ্যার ব্যাচ)',
    days: 'রবি · মঙ্গল · বৃহঃ',
    time: 'সন্ধ্যা ৬:০০ – ৮:০০',
    subjects: 'HSC English (1st & 2nd Paper) ও ICT',
  },
  {
    id: 'rt-hsc-2nd-morning',
    batch: 'HSC 2nd Year',
    seatLimit: 'সর্বোচ্চ ২০ জন (বোর্ড প্রস্তুতি ব্যাচ)',
    days: 'শনি · সোম · বুধ',
    time: 'বিকাল ৩:৩০ – ৫:৩০',
    subjects: 'HSC English 2nd Paper ও ICT (অধ্যায় ৩–৫)',
  },
  {
    id: 'rt-school-6-8',
    batch: 'Class 6–8',
    seatLimit: 'সর্বোচ্চ ২০ জন (স্কুল ফাউন্ডেশন)',
    days: 'শনি থেকে বুধ (সপ্তাহে ৫ দিন)',
    time: 'বিকাল ৩:৩০ – ৫:৩০',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি ও গণিত বিশেষ)',
  },
  {
    id: 'rt-school-9-10',
    batch: 'Class 9–10',
    seatLimit: 'সর্বোচ্চ ২০ জন (SSC প্রস্তুতি ব্যাচ)',
    days: 'রবি থেকে বৃহঃ (সপ্তাহে ৫ দিন)',
    time: 'সকাল ৭:৩০ – ৯:৩০ / বিকাল ৩:৩০ – ৫:৩০',
    subjects: 'সকল সাধারণ বিষয় (ইংরেজি Grammar ও গণিত)',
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

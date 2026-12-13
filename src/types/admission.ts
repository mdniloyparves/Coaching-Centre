export const BATCH_OPTIONS = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'HSC 1st Year',
  'HSC 2nd Year',
] as const;

export type BatchOption = (typeof BATCH_OPTIONS)[number];

export const BATCH_TIME_OPTIONS = [
  'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
  'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
  'সন্ধ্যার ব্যাচ (সন্ধ্যা ৬:০০ – ৮:০০)',
] as const;

export type BatchTimeOption = (typeof BATCH_TIME_OPTIONS)[number];

export const COURSE_OPTIONS = ['English', 'ICT', 'Combo'] as const;

export type CourseOption = (typeof COURSE_OPTIONS)[number];

export interface AdmissionSubmission {
  referenceId: string;
  studentName: string;
  batch: BatchOption;
  mobile: string;
  guardianMobile: string;
  batchTime: BatchTimeOption;
  courseOption: CourseOption;
  institution: string;
  submittedAt: string;
}

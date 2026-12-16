export const BATCH_OPTIONS = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'HSC 1st Year',
  'HSC 2nd Year',
] as const;

export const ADMISSION_BATCH_OPTIONS = [
  'HSC 1st Year',
  'HSC 2nd Year',
] as const;

export type AdmissionBatchOption = (typeof ADMISSION_BATCH_OPTIONS)[number];

export type BatchOption = (typeof BATCH_OPTIONS)[number];

export const STUDY_MODE_OPTIONS = ['Offline Campus', 'Online Course'] as const;

export type StudyModeOption = (typeof STUDY_MODE_OPTIONS)[number];

export const ONLINE_PAYMENT_METHODS = ['bKash', 'Nagad', 'Pay Later'] as const;

export type OnlinePaymentMethod = (typeof ONLINE_PAYMENT_METHODS)[number];

export const ONLINE_PAYMENT_NUMBER = '01571236697';

export const OFFLINE_BATCH_TIME_OPTIONS = [
  'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)',
  'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
  'সন্ধ্যার ব্যাচ (সন্ধ্যা ৬:০০ – ৮:০০)',
] as const;

export const ONLINE_BATCH_TIME_OPTIONS = [
  'অনলাইন লাইভ + রেকর্ডেড ব্যাচ (সন্ধ্যা ৭:৩০ – ৯:০০)',
  'সুবিধামতো রেকর্ডেড + সাপ্তাহিক লাইভ সলভ ক্লাস',
] as const;

export const BATCH_TIME_OPTIONS = [
  ...OFFLINE_BATCH_TIME_OPTIONS,
  ...ONLINE_BATCH_TIME_OPTIONS,
] as const;

export type BatchTimeOption = (typeof BATCH_TIME_OPTIONS)[number];

export const SUBJECT_BATCH_OPTIONS = [
  'All Subjects [Class 6-10]',
  'English Special',
  'Math Special',
  'HSC English',
  'HSC ICT',
] as const;

export type SubjectBatchOption = (typeof SUBJECT_BATCH_OPTIONS)[number];

export const COURSE_OPTIONS = ['English', 'ICT', 'Combo'] as const;

export type CourseOption = (typeof COURSE_OPTIONS)[number];

export interface AdmissionSubmission {
  referenceId: string;
  studentName: string;
  batch: BatchOption;
  selectedSubjects?: SubjectBatchOption[];
  studyMode?: StudyModeOption;
  paymentMethod?: OnlinePaymentMethod;
  transactionId?: string;
  mobile: string;
  guardianMobile: string;
  address?: string;
  batchTime: BatchTimeOption;
  courseOption: CourseOption;
  institution: string;
  submittedAt: string;
}


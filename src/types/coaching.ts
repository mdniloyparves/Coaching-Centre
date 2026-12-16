import type {
  BatchOption,
  BatchTimeOption,
  CourseOption,
  OnlinePaymentMethod,
  StudyModeOption,
  SubjectBatchOption,
} from './admission';
import type { LectureResource } from '../constants/resourcesData';
import type { ModelTestItem } from '../constants/scheduleData';
import type { StudentProfile } from '../constants/studentPortalData';

export type AdmissionStatus = 'Pending' | 'Approved' | 'Contacted';

export type SmsDeliveryMode = 'gateway' | 'preview';
export type SmsDeliveryStatus = 'Sent' | 'Preview Logged' | 'Failed';

export interface AdmissionSmsSummary {
  status: SmsDeliveryStatus;
  mode: SmsDeliveryMode;
  sentAtDisplay: string;
  recipients: string[];
  message: string;
}

export interface PersistedAdmission {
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
  createdAtIso: string;
  status: AdmissionStatus;
  lastSmsAlert?: AdmissionSmsSummary;
}

export type NoticeCategory = 'urgent' | 'exam' | 'holiday';

export interface NoticeItem {
  id: string;
  category: NoticeCategory;
  categoryLabel: string;
  date: string;
  audience: string;
  title: string;
  summary: string;
  schedule: string;
}

export interface FeeTier {
  id: string;
  category: 'school' | 'hsc';
  categoryLabel: string;
  title: string;
  batchType: string;
  monthlyFee: string;
  subjects: string;
  targetBatch: BatchOption;
  includes: string[];
  highlighted?: boolean;
  note?: string;
}

export interface WatermarkSettings {
  customText: string;
  opacity: number;
}

export const MAX_BATCH_CAPACITY = 20;

export interface PublicRosterEntry {
  id: string;
  rollNo: string;
  name: string;
  batch: string;
  studyMode: StudyModeOption;
  batchTime: string;
  subjects: string;
}

export type ExamLevel = 'SSC' | 'HSC';

export type EducationBoard =
  | 'Dhaka'
  | 'Rajshahi'
  | 'Cumilla'
  | 'Jashore'
  | 'Chattogram'
  | 'Barishal'
  | 'Sylhet'
  | 'Dinajpur'
  | 'Mymensingh';

export interface BoardPaperSubject {
  id: string;
  level: ExamLevel;
  name: string;
  bengaliName: string;
  subjectCode: string;
  tagline: string;
}

export interface BoardExamContentSection {
  heading: string;
  items: string[];
}

export interface BoardExamItem {
  id: string;
  level: ExamLevel;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  board: EducationBoard;
  year: number;
  examTitle?: string;
  marksAndTime?: string;
  questionPdfDataUrl?: string;
  questionPdfName?: string;
  questionText?: string;
  questionLink?: string;
  solutionPdfDataUrl?: string;
  solutionPdfName?: string;
  solutionText?: string;
  solutionLink?: string;
  questionSections?: BoardExamContentSection[];
  solutionSections?: BoardExamContentSection[];
  updatedAtLabel: string;
}

export type CheckResultExamName =
  | 'Weekly Test'
  | 'Monthly Model Test'
  | 'Final Exam';

export interface SubjectMarkEntry {
  subject: string;
  obtainedMarks: number;
  totalMarks: number;
  grade?: string;
}

export interface PublishedExamResult {
  id: string;
  studentId?: string;
  rollNo: string;
  studentName: string;
  studentClass: string;
  examName: CheckResultExamName;
  examDate: string;
  subjects: SubjectMarkEntry[];
  totalObtained: number;
  totalMaxMarks: number;
  percentage: number;
  grade: string;
  teacherRemarks: string;
  updatedAtLabel: string;
}

export type ModelTestLevel = 'SSC' | 'HSC';

export type ModelTestSubject =
  | 'English'
  | 'Math'
  | 'General Science'
  | 'ICT';

export interface OnlineModelTestQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface OnlineModelTestExam {
  id: string;
  title: string;
  level: ModelTestLevel;
  subject: ModelTestSubject;
  durationMinutes: number;
  questions: OnlineModelTestQuestion[];
  createdAtLabel: string;
}

export interface PublicSiteData {
  notices: NoticeItem[];
  modelTests: ModelTestItem[];
  resources: LectureResource[];
  tuitionFees: FeeTier[];
  watermarkSettings?: WatermarkSettings;
  publicRoster?: PublicRosterEntry[];
  batchCapacity?: number;
  boardExams?: BoardExamItem[];
  publishedResults?: PublishedExamResult[];
  onlineModelTests?: OnlineModelTestExam[];
}

export type StudentSummary = Pick<StudentProfile, 'id' | 'name' | 'batch' | 'pin'>;

export interface SmsSettings {
  enabledOnApproval: boolean;
  sendToGuardian: boolean;
  messageTemplate: string;
}

export interface SmsGatewayStatus {
  configured: boolean;
  providerLabel: string;
}

export interface SmsAlertLog {
  id: string;
  referenceId: string;
  studentName: string;
  batch: string;
  recipients: string[];
  message: string;
  mode: SmsDeliveryMode;
  status: SmsDeliveryStatus;
  providerLabel: string;
  errorDetail?: string;
  sentAtDisplay: string;
  createdAtIso: string;
}

export interface SecureWatermarkStamp {
  studentId: string;
  studentName: string;
  rollNo: string;
  batch: string;
  resourceId: string;
  issuedAtDisplay: string;
  verificationCode: string;
  customText: string;
  opacity: number;
}




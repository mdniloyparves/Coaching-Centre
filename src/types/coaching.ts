import type {
  BatchOption,
  BatchTimeOption,
  CourseOption,
  OnlinePaymentMethod,
  StudyModeOption,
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
  studyMode?: StudyModeOption;
  paymentMethod?: OnlinePaymentMethod;
  transactionId?: string;
  mobile: string;
  guardianMobile: string;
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

export interface PublicSiteData {
  notices: NoticeItem[];
  modelTests: ModelTestItem[];
  resources: LectureResource[];
  tuitionFees: FeeTier[];
  watermarkSettings?: WatermarkSettings;
  publicRoster?: PublicRosterEntry[];
  batchCapacity?: number;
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




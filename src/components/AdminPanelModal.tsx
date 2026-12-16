import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Banknote,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { LectureResource, ResourceCategory } from '../constants/resourcesData';
import type { ModelTestItem, ScheduleBatchFilter } from '../constants/scheduleData';
import type {
  ExamProgressRecord,
  FeeStatus,
  StudentPaymentRecord,
  StudentProfile,
} from '../constants/studentPortalData';
import {
  BATCH_TIME_OPTIONS,
  STUDY_MODE_OPTIONS,
  type StudyModeOption,
} from '../types/admission';
import type {
  AdmissionStatus,
  BoardExamItem,
  FeeTier,
  NoticeCategory,
  NoticeItem,
  OnlineModelTestExam,
  PersistedAdmission,
  PublicRosterEntry,
  PublicSiteData,
  PublishedExamResult,
  SmsAlertLog,
  SmsGatewayStatus,
  SmsSettings,
  WatermarkSettings,
} from '../types/coaching';
import AdminBoardQuestionsTab from './AdminBoardQuestionsTab';
import AdminModelTestTab from './AdminModelTestTab';
import AdminResultsTab from './AdminResultsTab';
import {
  adminAddResource,
  adminDeleteAdmission,
  adminDeleteExam,
  adminDeleteNotice,
  adminDeleteResource,
  adminDeleteStudent,
  adminSaveExam,
  adminSaveFeeTier,
  adminSaveNotice,
  adminSaveSmsSettings,
  adminSaveStudent,
  adminSaveWatermarkSettings,
  adminSendManualSms,
  adminUpdateAdmissionStatus,
  buildPublicRosterFromDb,
  formatBengaliDate,
  getAdminAuthStatus,
  getData,
  setupAdminPasswordLocally,
  subscribeAppDb,
  toPublicSiteData,
  verifyAdminPasswordLocally,
  type AppDatabase,
} from '../utils/appDb';

export type AdminTab =
  | 'admissions'
  | 'notices'
  | 'students'
  | 'resources'
  | 'boardQuestions'
  | 'results'
  | 'onlineModelTests';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSiteDataChange: (nextData: PublicSiteData) => void;
  onAuthChange?: (authenticated: boolean) => void;
  initialTab?: AdminTab;
}

interface AdminDashboardPayload {
  admissions: PersistedAdmission[];
  notices: NoticeItem[];
  modelTests: ModelTestItem[];
  students: StudentProfile[];
  publicRoster?: PublicRosterEntry[];
  resources: LectureResource[];
  tuitionFees: FeeTier[];
  boardExams: BoardExamItem[];
  publishedResults: PublishedExamResult[];
  onlineModelTests: OnlineModelTestExam[];
  watermarkSettings?: WatermarkSettings;
  smsSettings?: SmsSettings;
  smsLogs?: SmsAlertLog[];
  smsGatewayStatus?: SmsGatewayStatus;
}

const DEFAULT_SMS_TEMPLATE =
  'অভিনন্দন {studentName}! Special English Coaching Centre-এ আপনার {batch} ({courseOption}) ভর্তি আবেদন ({referenceId}) অনুমোদিত হয়েছে। সময়: {batchTime}। যোগাযোগ: 01571236697';

const ADMISSION_STATUS_STYLE: Record<
  AdmissionStatus,
  { badge: string; label: string }
> = {
  Pending: {
    badge: 'border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#F59E0B]',
    label: 'Pending',
  },
  Contacted: {
    badge: 'border-sky-400/45 bg-sky-500/15 text-sky-300',
    label: 'Contacted',
  },
  Approved: {
    badge: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300',
    label: 'Approved',
  },
};

const EXAM_BATCH_OPTIONS: Exclude<ScheduleBatchFilter, 'all'>[] = [
  'HSC 1st Year',
  'HSC 2nd Year',
  'Class 6–8',
  'Class 9–10',
];

const STUDENT_BATCH_OPTIONS = [
  'HSC 1st Year',
  'HSC 2nd Year',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
];

const RESOURCE_CATEGORIES: { value: ResourceCategory; label: string }[] = [
  { value: 'hsc-english', label: 'HSC English' },
  { value: 'hsc-ict', label: 'HSC ICT' },
  { value: 'school-english', label: 'School English' },
  { value: 'school-math', label: 'School Math' },
];

function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function AdminPanelModal({
  isOpen,
  onClose,
  onSiteDataChange,
  onAuthChange,
  initialTab,
}: AdminPanelModalProps) {
  // Token kept strictly in React memory (never persisted to browser storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [usingEnvPassword, setUsingEnvPassword] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);

  // Login / Setup fields
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('admissions');
  const [dashboard, setDashboard] = useState<AdminDashboardPayload | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Tab 1: Admissions filter/search & Automated SMS
  const [admissionSearch, setAdmissionSearch] = useState('');
  const [admissionStatusFilter, setAdmissionStatusFilter] = useState<
    'all' | AdmissionStatus
  >('all');
  const [admissionBatchFilter, setAdmissionBatchFilter] = useState('all');
  const [smsPanelOpen, setSmsPanelOpen] = useState(false);
  const [smsDraft, setSmsDraft] = useState<SmsSettings>({
    enabledOnApproval: true,
    sendToGuardian: false,
    messageTemplate: DEFAULT_SMS_TEMPLATE,
  });

  // Tab 2: Notice Board & Exam Schedule editor state
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeForm, setNoticeForm] = useState<{
    category: NoticeCategory;
    date: string;
    audience: string;
    title: string;
    summary: string;
    schedule: string;
  }>({
    category: 'urgent',
    date: '',
    audience: 'সকল ব্যাচ',
    title: '',
    summary: '',
    schedule: '',
  });

  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examForm, setExamForm] = useState<{
    date: string;
    time: string;
    batch: Exclude<ScheduleBatchFilter, 'all'>;
    subjectAndTopic: string;
    marksAndFormat: string;
  }>({
    date: '',
    time: 'সকাল ৯:০০ – ১০:৩০',
    batch: 'HSC 2nd Year',
    subjectAndTopic: '',
    marksAndFormat: '৫০ নম্বর (CQ + MCQ)',
  });

  // Tab 3: Student Portal CRUD editor state
  const [studentSearch, setStudentSearch] = useState('');
  const [editingStudentOrigId, setEditingStudentOrigId] = useState<string | null>(
    null
  );
  const [studentForm, setStudentForm] = useState<{
    id: string;
    pin: string;
    name: string;
    batch: string;
    studyMode: StudyModeOption;
    batchTime: string;
    rollNo: string;
    subjects: string;
    guardianMobile: string;
    attendancePercent: string;
    classesAttended: string;
    totalClasses: string;
    assignmentAvgPercent: string;
    examDelta: string;
    feeStatus: FeeStatus;
    monthlyFeeAmount: string;
    dueAmount: string;
    lastPaymentMonth: string;
    paymentHistory: StudentPaymentRecord[];
    exams: ExamProgressRecord[];
  }>({
    id: '',
    pin: '',
    name: '',
    batch: 'HSC 2nd Year',
    studyMode: 'Offline Campus',
    batchTime: BATCH_TIME_OPTIONS[1],
    rollNo: '',
    subjects: 'ICT ও English',
    guardianMobile: '',
    attendancePercent: '90',
    classesAttended: '18',
    totalClasses: '20',
    assignmentAvgPercent: '88',
    examDelta: '+৫ নম্বর উন্নতি',
    feeStatus: 'Paid',
    monthlyFeeAmount: '1000',
    dueAmount: '0',
    lastPaymentMonth: 'ডিসেম্বর ২০২৬',
    paymentHistory: [],
    exams: [],
  });

  // Tab 4: Lecture Sheets & Tuition Fees editor state
  const [sheetForm, setSheetForm] = useState<{
    category: ResourceCategory;
    title: string;
    subtitle: string;
    classLevel: string;
    chapterTag: string;
    pagesLabel: string;
    summary: string;
    pointsText: string;
    examTip: string;
  }>({
    category: 'hsc-english',
    title: '',
    subtitle: '',
    classLevel: 'HSC 1st & 2nd Year',
    chapterTag: 'Special Lecture Sheet',
    pagesLabel: '১২ পৃষ্ঠা',
    summary: '',
    pointsText: '',
    examTip: '',
  });
  const [feeDrafts, setFeeDrafts] = useState<Record<string, FeeTier>>({});
  const [watermarkDraft, setWatermarkDraft] = useState<WatermarkSettings>({
    customText: 'SPECIAL ENGLISH COACHING CENTRE',
    opacity: 0.11,
  });

  const [busyAction, setBusyAction] = useState(false);

  const showStatus = (type: 'success' | 'error', text: string) => {
    setBannerMessage({ type, text });
  };

  const syncPublicData = (next: AdminDashboardPayload) => {
    onSiteDataChange({
      notices: next.notices,
      modelTests: next.modelTests,
      resources: next.resources,
      tuitionFees: next.tuitionFees,
      watermarkSettings: next.watermarkSettings,
      publicRoster: next.publicRoster,
      boardExams: next.boardExams,
      publishedResults: next.publishedResults,
      onlineModelTests: next.onlineModelTests,
    });
  };

  const initFeeDrafts = (fees: FeeTier[]) => {
    const map: Record<string, FeeTier> = {};
    for (const f of fees) {
      map[f.id] = { ...f, includes: [...f.includes] };
    }
    setFeeDrafts(map);
  };

  const buildPayloadFromDb = (db: AppDatabase): AdminDashboardPayload => ({
    admissions: db.admissions,
    notices: db.notices,
    modelTests: db.modelTests,
    students: db.students,
    publicRoster: buildPublicRosterFromDb(db),
    resources: db.resources,
    tuitionFees: db.tuitionFees,
    boardExams: db.boardExams,
    publishedResults: db.publishedResults,
    onlineModelTests: db.onlineModelTests,
    watermarkSettings: db.watermarkSettings,
    smsSettings: db.smsSettings,
    smsLogs: db.smsLogs,
    smsGatewayStatus: {
      configured: false,
      providerLabel: 'Local Browser SMS Preview (SMS App Ready)',
    },
  });

  const applyDbToDashboard = (db: AppDatabase, syncFees = true) => {
    const payload = buildPayloadFromDb(db);
    setDashboard(payload);
    if (syncFees) {
      initFeeDrafts(payload.tuitionFees);
    }
    if (payload.watermarkSettings) {
      setWatermarkDraft({
        customText:
          payload.watermarkSettings.customText ||
          'SPECIAL ENGLISH COACHING CENTRE',
        opacity: payload.watermarkSettings.opacity ?? 0.11,
      });
    }
    if (payload.smsSettings) {
      setSmsDraft({
        enabledOnApproval: payload.smsSettings.enabledOnApproval,
        sendToGuardian: payload.smsSettings.sendToGuardian,
        messageTemplate:
          payload.smsSettings.messageTemplate || DEFAULT_SMS_TEMPLATE,
      });
    }
    onSiteDataChange(toPublicSiteData(db));
    return payload;
  };

  const fetchDashboard = (_token: string) => {
    setLoadingDashboard(true);
    try {
      applyDbToDashboard(getData());
    } finally {
      setLoadingDashboard(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);

    if (adminToken) {
      fetchDashboard(adminToken);
    } else {
      setCheckingAuth(true);
      setAuthError('');
      const status = getAdminAuthStatus();
      setNeedsSetup(Boolean(status.needsSetup));
      setUsingEnvPassword(Boolean(status.usingEnvPassword));
      setCheckingAuth(false);
    }

    const unsubscribe = subscribeAppDb((updatedDb) => {
      if (adminToken) {
        applyDbToDashboard(updatedDb, false);
      }
    });

    return () => {
      window.removeEventListener('keydown', handleEsc);
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, adminToken]);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    onAuthChange?.(Boolean(adminToken));
  }, [adminToken, onAuthChange]);

  const handleAuthSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (authSubmitting) return;

    if (!passwordInput.trim()) {
      setAuthError('অনুগ্রহ করে পাসওয়ার্ড লিখুন।');
      return;
    }

    if (needsSetup) {
      if (passwordInput.length < 6) {
        setAuthError('অ্যাডমিন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('দুটি পাসওয়ার্ড মিলছে না। সঠিকভাবে লিখুন।');
        return;
      }
    }

    setAuthSubmitting(true);
    setAuthError('');

    try {
      const result = needsSetup
        ? await setupAdminPasswordLocally(passwordInput)
        : await verifyAdminPasswordLocally(passwordInput);

      if (!result.ok) {
        setAuthError(result.error);
        return;
      }

      setAdminToken(result.token);
      setNeedsSetup(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
      fetchDashboard(result.token);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setDashboard(null);
    setBannerMessage(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
  };

  // =========================================================================
  // TAB 1: ADMISSIONS HANDLERS
  // =========================================================================

  const uniqueAdmissionBatches = useMemo(() => {
    if (!dashboard) return [];
    return Array.from(new Set(dashboard.admissions.map((a) => a.batch)));
  }, [dashboard]);

  const filteredAdmissions = useMemo(() => {
    if (!dashboard) return [];
    const q = admissionSearch.trim().toLowerCase();
    return dashboard.admissions.filter((a) => {
      const matchesStatus =
        admissionStatusFilter === 'all' || a.status === admissionStatusFilter;
      const matchesBatch =
        admissionBatchFilter === 'all' || a.batch === admissionBatchFilter;
      const matchesSearch =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.referenceId.toLowerCase().includes(q) ||
        a.mobile.includes(q) ||
        a.guardianMobile.includes(q) ||
        a.institution.toLowerCase().includes(q) ||
        (a.address ? a.address.toLowerCase().includes(q) : false) ||
        (a.selectedSubjects
          ? a.selectedSubjects.join(' ').toLowerCase().includes(q)
          : false);
      return matchesStatus && matchesBatch && matchesSearch;
    });
  }, [dashboard, admissionSearch, admissionStatusFilter, admissionBatchFilter]);

  const admissionCounts = useMemo(() => {
    const list = dashboard?.admissions || [];
    return {
      total: list.length,
      pending: list.filter((a) => a.status === 'Pending').length,
      contacted: list.filter((a) => a.status === 'Contacted').length,
      approved: list.filter((a) => a.status === 'Approved').length,
    };
  }, [dashboard]);

  const handleAdmissionStatusChange = (
    referenceId: string,
    status: AdmissionStatus
  ) => {
    setBusyAction(true);
    const res = adminUpdateAdmissionStatus(referenceId, status);
    applyDbToDashboard(res.db, false);
    setBusyAction(false);

    if (res.smsAlertLog) {
      const recipientsStr = res.smsAlertLog.recipients.join(', ');
      showStatus(
        'success',
        `${referenceId} Approved হয়েছে, শিক্ষার্থী তালিকা আপডেট হয়েছে এবং SMS প্রিভিউ লগ হয়েছে (${recipientsStr})।`
      );
    } else if (status === 'Approved') {
      showStatus(
        'success',
        `${referenceId} Approved হয়েছে এবং সক্রিয় শিক্ষার্থী তালিকায় যুক্ত হয়েছে।`
      );
    } else {
      showStatus('success', `${referenceId}-এর স্ট্যাটাস "${status}" হিসেবে সংরক্ষিত হয়েছে।`);
    }
  };

  const handleSendManualSms = (referenceId: string) => {
    setBusyAction(true);
    const res = adminSendManualSms(referenceId);
    applyDbToDashboard(res.db, false);
    setBusyAction(false);

    if (res.smsAlertLog) {
      showStatus(
        'success',
        `${referenceId}-এর SMS প্রিভিউ লগে যুক্ত হয়েছে (${res.smsAlertLog.recipients.join(', ')})।`
      );
    } else {
      showStatus('error', 'আবেদনটি খুঁজে পাওয়া যায়নি।');
    }
  };

  const handleSaveSmsSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusyAction(true);
    const db = adminSaveSmsSettings(smsDraft);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    showStatus('success', 'স্বয়ংক্রিয় SMS অ্যালার্ট সেটিংস সংরক্ষিত হয়েছে।');
  };

  const buildNativeSmsHref = (phone: string, body: string): string => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      return '#';
    }
    return `sms:+88${cleanPhone}?body=${encodeURIComponent(body)}`;
  };

  const sampleSmsPreview = useMemo(() => {
    const sample = dashboard?.admissions[0];
    const template = smsDraft.messageTemplate || DEFAULT_SMS_TEMPLATE;
    return template
      .replaceAll('{studentName}', sample?.studentName || 'সাজ্জাদ হোসেন')
      .replaceAll('{referenceId}', sample?.referenceId || 'SECC-2026-4812')
      .replaceAll('{batch}', sample?.batch || 'HSC 1st Year')
      .replaceAll('{courseOption}', sample?.courseOption || 'Combo')
      .replaceAll(
        '{batchTime}',
        sample?.batchTime || 'সকালের ব্যাচ (সকাল ৭:৩০ – ৯:৩০)'
      )
      .replaceAll(
        '{studyMode}',
        sample?.studyMode === 'Online Course'
          ? 'Online Course (Live + Recorded)'
          : 'Offline Campus Batch'
      )
      .replaceAll(
        '{institution}',
        sample?.institution || 'শালিখা সরকারি মহাবিদ্যালয়'
      );
  }, [smsDraft.messageTemplate, dashboard?.admissions]);

  const handleDeleteAdmission = (referenceId: string) => {
    setBusyAction(true);
    const db = adminDeleteAdmission(referenceId);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    showStatus('success', `${referenceId} আবেদনটি মুছে ফেলা হয়েছে।`);
  };

  const handleExportAdmissionsCsv = () => {
    const headers = [
      'Reference ID',
      'Student Name',
      'Study Mode',
      'Class / Batch',
      'Subjects / Batch',
      'Batch Time',
      'Payment Method',
      'Transaction ID',
      'Student Mobile',
      'Guardian Mobile',
      'Institution',
      'Address',
      'Submitted Date',
      'Status',
    ];
    const rows = filteredAdmissions.map((a) =>
      [
        a.referenceId,
        a.studentName,
        a.studyMode || 'Offline Campus',
        a.batch,
        a.selectedSubjects?.join('; ') || a.courseOption,
        a.batchTime,
        a.paymentMethod || (a.studyMode === 'Online Course' ? 'Pay Later' : 'Campus'),
        a.transactionId || '',
        a.mobile,
        a.guardianMobile,
        a.institution,
        a.address || '',
        a.submittedAt,
        a.status,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );

    const csvContent = `\uFEFF${[headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SECC_Admissions_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showStatus('success', `${filteredAdmissions.length}টি আবেদন CSV/Excel ফাইলে এক্সপোর্ট হয়েছে।`);
  };

  // =========================================================================
  // TAB 2: NOTICES & EXAMS HANDLERS
  // =========================================================================

  const resetNoticeForm = () => {
    setEditingNoticeId(null);
    setNoticeForm({
      category: 'urgent',
      date: '',
      audience: 'সকল ব্যাচ',
      title: '',
      summary: '',
      schedule: '',
    });
  };

  const handleSaveNotice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusyAction(true);
    const db = adminSaveNotice(noticeForm, editingNoticeId);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    const wasEditing = Boolean(editingNoticeId);
    resetNoticeForm();
    showStatus(
      'success',
      wasEditing ? 'নোটিশ সফলভাবে আপডেট হয়েছে।' : 'নতুন নোটিশ প্রকাশ করা হয়েছে।'
    );
  };

  const handleDeleteNotice = (id: string) => {
    setBusyAction(true);
    const db = adminDeleteNotice(id);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    if (editingNoticeId === id) resetNoticeForm();
    showStatus('success', 'নোটিশটি মুছে ফেলা হয়েছে।');
  };

  const resetExamForm = () => {
    setEditingExamId(null);
    setExamForm({
      date: '',
      time: 'সকাল ৯:০০ – ১০:৩০',
      batch: 'HSC 2nd Year',
      subjectAndTopic: '',
      marksAndFormat: '৫০ নম্বর (CQ + MCQ)',
    });
  };

  const handleSaveExam = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusyAction(true);
    const db = adminSaveExam(examForm, editingExamId);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    const wasEditing = Boolean(editingExamId);
    resetExamForm();
    showStatus(
      'success',
      wasEditing
        ? 'পরীক্ষার সময়সূচি আপডেট হয়েছে।'
        : 'নতুন মডেল টেস্ট সূচি যুক্ত হয়েছে।'
    );
  };

  const handleDeleteExam = (id: string) => {
    setBusyAction(true);
    const db = adminDeleteExam(id);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    if (editingExamId === id) resetExamForm();
    showStatus('success', 'পরীক্ষার সূচি মুছে ফেলা হয়েছে।');
  };

  // =========================================================================
  // TAB 3: STUDENT PORTAL CRUD HANDLERS
  // =========================================================================

  const resetStudentForm = () => {
    setEditingStudentOrigId(null);
    setStudentForm({
      id: `SECC-${new Date().getFullYear()}-`,
      pin: '',
      name: '',
      batch: 'HSC 2nd Year',
      studyMode: 'Offline Campus',
      batchTime: BATCH_TIME_OPTIONS[1],
      rollNo: '',
      subjects: 'ICT ও English',
      guardianMobile: '',
      attendancePercent: '90',
      classesAttended: '18',
      totalClasses: '20',
      assignmentAvgPercent: '88',
      examDelta: '+৫ নম্বর উন্নতি',
      feeStatus: 'Paid',
      monthlyFeeAmount: '1000',
      dueAmount: '0',
      lastPaymentMonth: 'ডিসেম্বর ২০২৬',
      paymentHistory: [],
      exams: [
        {
          id: `ex-${Date.now()}`,
          examName: 'মডেল টেস্ট ০১',
          date: 'সম্প্রতি',
          subject: 'English & ICT',
          obtained: 85,
          total: 100,
          highest: 94,
          grade: 'A+',
        },
      ],
    });
  };

  const loadStudentForEdit = (student: StudentProfile) => {
    setEditingStudentOrigId(student.id);
    setStudentForm({
      id: student.id,
      pin: student.pin,
      name: student.name,
      batch: student.batch,
      studyMode:
        student.studyMode === 'Online Course'
          ? 'Online Course'
          : 'Offline Campus',
      batchTime:
        student.batchTime ||
        (student.studyMode === 'Online Course'
          ? BATCH_TIME_OPTIONS[3]
          : BATCH_TIME_OPTIONS[1]),
      rollNo: student.rollNo,
      subjects: student.subjects,
      guardianMobile: student.guardianMobile,
      attendancePercent: String(student.attendancePercent),
      classesAttended: String(student.classesAttended),
      totalClasses: String(student.totalClasses),
      assignmentAvgPercent: String(student.assignmentAvgPercent),
      examDelta: student.examDelta,
      feeStatus: student.feeStatus ?? 'Paid',
      monthlyFeeAmount: String(student.monthlyFeeAmount ?? 1000),
      dueAmount: String(student.dueAmount ?? 0),
      lastPaymentMonth: student.lastPaymentMonth ?? 'ডিসেম্বর ২০২৬',
      paymentHistory: (student.paymentHistory ?? []).map((p) => ({ ...p })),
      exams: student.exams.map((ex) => ({ ...ex })),
    });
  };

  const handleAddPaymentRow = () => {
    const amount = Number(studentForm.monthlyFeeAmount) || 1000;
    const todayLabel = formatBengaliDate(new Date());
    setStudentForm((prev) => ({
      ...prev,
      feeStatus: 'Paid',
      dueAmount: '0',
      lastPaymentMonth: todayLabel,
      paymentHistory: [
        {
          id: `pay-${Date.now()}`,
          month: prev.lastPaymentMonth.trim() || 'বর্তমান মাস',
          amount,
          method: 'অফিস ক্যাশ রসিদ',
          paidDate: todayLabel,
          status: 'Paid',
          note: 'মাসিক টিউশন ফি পরিশোধিত',
        },
        ...prev.paymentHistory,
      ],
    }));
  };

  const handleAddExamRow = () => {
    setStudentForm((prev) => ({
      ...prev,
      exams: [
        ...prev.exams,
        {
          id: `ex-${Date.now()}-${prev.exams.length + 1}`,
          examName: `মডেল টেস্ট ০${prev.exams.length + 1}`,
          date: 'ডিসেম্বর ২০২৬',
          subject: prev.subjects || 'English & ICT',
          obtained: 80,
          total: 100,
          highest: 92,
          grade: 'A+',
        },
      ],
    }));
  };

  const handleUpdateExamRow = (
    idx: number,
    patch: Partial<ExamProgressRecord>
  ) => {
    setStudentForm((prev) => {
      const nextExams = [...prev.exams];
      nextExams[idx] = { ...nextExams[idx], ...patch };
      return { ...prev, exams: nextExams };
    });
  };

  const handleRemoveExamRow = (idx: number) => {
    setStudentForm((prev) => ({
      ...prev,
      exams: prev.exams.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveStudent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusyAction(true);

    const payload = {
      id: studentForm.id.trim().toUpperCase(),
      pin: studentForm.pin.trim(),
      name: studentForm.name.trim(),
      batch: studentForm.batch,
      studyMode: studentForm.studyMode,
      batchTime: studentForm.batchTime.trim(),
      rollNo: studentForm.rollNo.trim(),
      subjects: studentForm.subjects.trim(),
      guardianMobile: studentForm.guardianMobile.trim(),
      attendancePercent: Number(studentForm.attendancePercent) || 0,
      classesAttended: Number(studentForm.classesAttended) || 0,
      totalClasses: Number(studentForm.totalClasses) || 20,
      assignmentAvgPercent: Number(studentForm.assignmentAvgPercent) || 0,
      examDelta: studentForm.examDelta.trim(),
      feeStatus: studentForm.feeStatus,
      monthlyFeeAmount: Number(studentForm.monthlyFeeAmount) || 0,
      dueAmount: studentForm.feeStatus === 'Paid' ? 0 : Number(studentForm.dueAmount) || 0,
      lastPaymentMonth: studentForm.lastPaymentMonth.trim(),
      paymentHistory: studentForm.paymentHistory,
      exams: studentForm.exams,
    };

    const res = adminSaveStudent(payload, editingStudentOrigId);
    setBusyAction(false);

    if (!res.ok) {
      showStatus('error', res.error);
      return;
    }

    applyDbToDashboard(res.db, false);
    showStatus(
      'success',
      editingStudentOrigId
        ? `${payload.name} (${payload.id})-এর তথ্য আপডেট হয়েছে।`
        : `নতুন শিক্ষার্থী ${payload.name} (${payload.id}) পোর্টালে যুক্ত হয়েছে।`
    );
    resetStudentForm();
  };

  const handleDeleteStudent = (studentId: string) => {
    setBusyAction(true);
    const db = adminDeleteStudent(studentId);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    if (editingStudentOrigId === studentId) resetStudentForm();
    showStatus('success', `${studentId} শিক্ষার্থী প্রোফাইল মুছে ফেলা হয়েছে।`);
  };

  const filteredStudents = useMemo(() => {
    if (!dashboard) return [];
    const q = studentSearch.trim().toLowerCase();
    if (!q) return dashboard.students;
    return dashboard.students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.batch.toLowerCase().includes(q)
    );
  }, [dashboard, studentSearch]);

  // =========================================================================
  // TAB 4: LECTURE SHEETS & TUITION FEES HANDLERS
  // =========================================================================

  const handleAddResource = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const points = sheetForm.pointsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setBusyAction(true);
    const db = adminAddResource({
      category: sheetForm.category,
      title: sheetForm.title,
      subtitle: sheetForm.subtitle,
      classLevel: sheetForm.classLevel,
      chapterTag: sheetForm.chapterTag,
      pagesLabel: sheetForm.pagesLabel,
      summary: sheetForm.summary,
      points,
      examTip: sheetForm.examTip,
    });
    applyDbToDashboard(db, false);
    setBusyAction(false);

    setSheetForm({
      category: 'hsc-english',
      title: '',
      subtitle: '',
      classLevel: 'HSC 1st & 2nd Year',
      chapterTag: 'Special Lecture Sheet',
      pagesLabel: '১২ পৃষ্ঠা',
      summary: '',
      pointsText: '',
      examTip: '',
    });
    showStatus('success', 'নতুন লেকচার শিট শিট লাইব্রেরিতে যুক্ত হয়েছে।');
  };

  const handleDeleteResource = (id: string) => {
    setBusyAction(true);
    const db = adminDeleteResource(id);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    showStatus('success', 'লেকচার শিটটি লাইব্রেরি থেকে সরানো হয়েছে।');
  };

  const handleSaveFeeTier = (feeId: string) => {
    const draft = feeDrafts[feeId];
    if (!draft) return;

    setBusyAction(true);
    const db = adminSaveFeeTier(feeId, draft);
    applyDbToDashboard(db, true);
    setBusyAction(false);
    showStatus('success', `"${draft.title}" টিউশন ফি আপডেট হয়েছে।`);
  };

  const handleSaveWatermarkSettings = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusyAction(true);
    const db = adminSaveWatermarkSettings(watermarkDraft);
    applyDbToDashboard(db, false);
    setBusyAction(false);
    showStatus(
      'success',
      'PDF ওয়াটারমার্ক টেক্সট ও স্বচ্ছতা (Opacity) সফলভাবে সংরক্ষিত হয়েছে।'
    );
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-5"
    >
      <div className="flex h-[94vh] w-full max-w-[1260px] flex-col overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#111113] shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 bg-[#18181B] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#F59E0B]">
                SECC Control Center · Admin Portal
              </p>
              <h2
                id="admin-panel-title"
                className="text-base font-bold text-[#F4F4F5] sm:text-lg"
              >
                কোচিং ম্যানেজমেন্ট ও অ্যাডমিন ড্যাশবোর্ড
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <>
                <button
                  type="button"
                  onClick={() => fetchDashboard(adminToken)}
                  disabled={loadingDashboard}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-xs font-semibold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingDashboard ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>রিফ্রেশ</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-red-500/35 bg-red-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>লগআউট</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="অ্যাডমিন প্যানেল বন্ধ করুন"
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Auth Gate OR Authenticated Tabs */}
        {!adminToken ? (
          <div className="flex flex-1 items-center justify-center overflow-y-auto p-5 sm:p-10">
            <div className="w-full max-w-[440px] rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-[#F4F4F5]/12 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#F59E0B]/15 text-[#F59E0B]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#F4F4F5]">
                    {needsSetup ? 'প্রথমবার অ্যাডমিন পাসওয়ার্ড সেটআপ' : 'অ্যাডমিন লগইন'}
                  </h3>
                  <p className="text-xs text-[#F4F4F5]/65">
                    {needsSetup
                      ? 'প্রথম ব্যবহারের জন্য একটি নিরাপদ অ্যাডমিন পাসওয়ার্ড নির্ধারণ করুন।'
                      : 'ভর্তি আবেদন, নোটিশ, শিক্ষার্থী ও ফি নিয়ন্ত্রণের জন্য পাসওয়ার্ড দিন।'}
                  </p>
                </div>
              </div>

              {checkingAuth ? (
                <p className="py-8 text-center font-mono text-xs text-[#F4F4F5]/70">
                  সার্ভার নিরাপত্তা যাচাই করা হচ্ছে...
                </p>
              ) : (
                <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="admin-password-input"
                      className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
                    >
                      {needsSetup ? 'নতুন অ্যাডমিন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' : 'অ্যাডমিন পাসওয়ার্ড'}
                    </label>
                    <div className="relative">
                      <KeyRound
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      <input
                        id="admin-password-input"
                        type="password"
                        autoFocus
                        value={passwordInput}
                        onChange={(e) => {
                          setPasswordInput(e.target.value);
                          if (authError) setAuthError('');
                        }}
                        placeholder="পাসওয়ার্ড লিখুন"
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-3 pr-4 pl-10 font-mono text-sm text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {needsSetup && (
                    <div>
                      <label
                        htmlFor="admin-password-confirm"
                        className="mb-1.5 block text-xs font-semibold text-[#F4F4F5]"
                      >
                        পাসওয়ার্ডটি পুনরায় লিখুন
                      </label>
                      <div className="relative">
                        <KeyRound
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                          aria-hidden="true"
                        />
                        <input
                          id="admin-password-confirm"
                          type="password"
                          value={confirmPasswordInput}
                          onChange={(e) => {
                            setConfirmPasswordInput(e.target.value);
                            if (authError) setAuthError('');
                          }}
                          placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                          className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-3 pr-4 pl-10 font-mono text-sm text-[#F4F4F5] placeholder:text-[#F4F4F5]/35 focus:border-[#F59E0B] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {authError && (
                    <p className="flex items-start gap-2 rounded-[4px] border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-300">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{authError}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  >
                    {authSubmitting
                      ? 'যাচাই হচ্ছে...'
                      : needsSetup
                        ? 'পাসওয়ার্ড সেট করুন ও প্রবেশ করুন'
                        : 'অ্যাডমিন প্যানেলে প্রবেশ করুন'}
                  </button>

                  <p className="text-[11px] leading-relaxed text-[#F4F4F5]/55">
                    টিপস: আপনার অ্যাডমিন পাসওয়ার্ড ও সকল রেকর্ড এই ব্রাউজারে নিরাপদভাবে সংরক্ষিত থাকবে এবং স্টুডেন্ট পোর্টাল ও নোটিশ বোর্ডে তাৎক্ষণিক প্রতিফলিত হবে।
                  </p>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Admin Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 bg-[#141417] px-5 py-3 sm:px-6">
              <div
                role="tablist"
                aria-label="অ্যাডমিন প্যানেল বিভাগসমূহ"
                className="flex flex-wrap gap-1.5"
              >
                {[
                  {
                    key: 'admissions' as AdminTab,
                    label: 'ভর্তি আবেদন',
                    icon: Users,
                    count: dashboard?.admissions.length ?? 0,
                  },
                  {
                    key: 'notices' as AdminTab,
                    label: 'নোটিশ ও পরীক্ষার সূচি',
                    icon: Bell,
                    count:
                      (dashboard?.notices.length ?? 0) +
                      (dashboard?.modelTests.length ?? 0),
                  },
                  {
                    key: 'students' as AdminTab,
                    label: 'স্টুডেন্ট পোর্টাল রেকর্ড',
                    icon: GraduationCap,
                    count: dashboard?.students.length ?? 0,
                  },
                  {
                    key: 'resources' as AdminTab,
                    label: 'PDF শিট ও টিউশন ফি',
                    icon: FileText,
                    count: dashboard?.resources.length ?? 0,
                  },
                  {
                    key: 'boardQuestions' as AdminTab,
                    label: 'বোর্ড প্রশ্ন ও সমাধান',
                    icon: BookOpen,
                    count: dashboard?.boardExams.length ?? 0,
                  },
                  {
                    key: 'results' as AdminTab,
                    label: 'ফলাফল এন্ট্রি (Results)',
                    icon: Award,
                    count: dashboard?.publishedResults.length ?? 0,
                  },
                  {
                    key: 'onlineModelTests' as AdminTab,
                    label: 'মডেল টেস্ট (MCQ)',
                    icon: HelpCircle,
                    count: dashboard?.onlineModelTests.length ?? 0,
                  },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveTab(tab.key);
                        setBannerMessage(null);
                      }}
                      className={`inline-flex min-h-[38px] items-center gap-2 rounded-[4px] border px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B] text-[#111113]'
                          : 'border-[#F4F4F5]/12 bg-[#18181B] text-[#F4F4F5]/75 hover:border-[#F59E0B]/50 hover:text-[#F4F4F5]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                          active
                            ? 'bg-[#111113]/15 text-[#111113]'
                            : 'bg-[#111113] text-[#F59E0B]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Banner Alert */}
            {bannerMessage && (
              <div
                role="status"
                className={`flex items-center justify-between gap-3 border-b px-5 py-2.5 text-xs font-semibold sm:px-6 ${
                  bannerMessage.type === 'success'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-red-500/30 bg-red-500/10 text-red-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {bannerMessage.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{bannerMessage.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBannerMessage(null)}
                  className="text-current opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {!dashboard ? (
                <div className="py-16 text-center font-mono text-xs text-[#F4F4F5]/65">
                  তথ্য লোড হচ্ছে...
                </div>
              ) : (
                <>
                  {/* ======================================================= */}
                  {/* TAB 1: ADMISSIONS MANAGEMENT                            */}
                  {/* ======================================================= */}
                  {activeTab === 'admissions' && (
                    <div className="space-y-6">
                      {/* Summary Cards */}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4">
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4F4F5]/60">
                            মোট আবেদন
                          </div>
                          <div className="mt-1 font-display text-2xl font-bold text-[#F4F4F5] tabular-nums">
                            {admissionCounts.total}
                          </div>
                        </div>
                        <div className="rounded-[6px] border border-[#F59E0B]/30 bg-[#18181B] p-4">
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F59E0B]">
                            Pending
                          </div>
                          <div className="mt-1 font-display text-2xl font-bold text-[#F59E0B] tabular-nums">
                            {admissionCounts.pending}
                          </div>
                        </div>
                        <div className="rounded-[6px] border border-sky-400/30 bg-[#18181B] p-4">
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-sky-300">
                            Contacted
                          </div>
                          <div className="mt-1 font-display text-2xl font-bold text-sky-300 tabular-nums">
                            {admissionCounts.contacted}
                          </div>
                        </div>
                        <div className="rounded-[6px] border border-emerald-400/30 bg-[#18181B] p-4">
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-300">
                            Approved
                          </div>
                          <div className="mt-1 font-display text-2xl font-bold text-emerald-300 tabular-nums">
                            {admissionCounts.approved}
                          </div>
                        </div>
                      </div>

                      {/* Search / Filter / CSV Export */}
                      <div className="flex flex-col gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                          <div className="relative">
                            <Search
                              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                              aria-hidden="true"
                            />
                            <input
                              type="search"
                              value={admissionSearch}
                              onChange={(e) => setAdmissionSearch(e.target.value)}
                              placeholder="নাম, রেফারেন্স, মোবাইল বা স্কুল..."
                              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-2 pr-3 pl-9 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/40 focus:border-[#F59E0B] focus:outline-none"
                            />
                          </div>

                          <select
                            aria-label="স্ট্যাটাস ফিল্টার"
                            value={admissionStatusFilter}
                            onChange={(e) =>
                              setAdmissionStatusFilter(
                                e.target.value as 'all' | AdmissionStatus
                              )
                            }
                            className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                          >
                            <option value="all">সকল স্ট্যাটাস</option>
                            <option value="Pending">Pending</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Approved">Approved</option>
                          </select>

                          <select
                            aria-label="ব্যাচ ফিল্টার"
                            value={admissionBatchFilter}
                            onChange={(e) => setAdmissionBatchFilter(e.target.value)}
                            className="rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                          >
                            <option value="all">সকল শ্রেণি / ব্যাচ</option>
                            {uniqueAdmissionBatches.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSmsPanelOpen((prev) => !prev)}
                            className={`inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[2px] border px-3.5 py-2 font-mono text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                              smsPanelOpen
                                ? 'border-emerald-400 bg-emerald-400/15 text-emerald-300'
                                : 'border-[#F4F4F5]/15 bg-[#111113] text-[#F4F4F5] hover:border-[#F59E0B] hover:text-[#F59E0B]'
                            }`}
                          >
                            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              SMS অ্যালার্ট ({dashboard.smsLogs?.length ?? 0})
                            </span>
                            <span
                              className={`rounded-[2px] px-1.5 py-0.5 text-[10px] ${
                                smsDraft.enabledOnApproval
                                  ? 'bg-emerald-400/20 text-emerald-300'
                                  : 'bg-[#F4F4F5]/10 text-[#F4F4F5]/60'
                              }`}
                            >
                              {smsDraft.enabledOnApproval ? 'AUTO ON' : 'OFF'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={handleExportAdmissionsCsv}
                            disabled={filteredAdmissions.length === 0}
                            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>CSV / Excel ডাউনলোড ({filteredAdmissions.length})</span>
                          </button>
                        </div>
                      </div>

                      {/* Automated SMS Settings & History Drawer */}
                      {smsPanelOpen && (
                        <div className="grid grid-cols-1 gap-6 rounded-[6px] border border-emerald-400/30 bg-[#18181B] p-5 xl:grid-cols-12">
                          {/* Left: Settings & Template */}
                          <form
                            onSubmit={handleSaveSmsSettings}
                            className="space-y-4 xl:col-span-6"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/10 pb-3">
                              <div>
                                <h3 className="flex items-center gap-2 text-sm font-bold text-[#F4F4F5]">
                                  <MessageSquareText
                                    className="h-4 w-4 text-emerald-400"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    স্বয়ংক্রিয় SMS অ্যালার্ট কনফিগারেশন (Approval Alerts)
                                  </span>
                                </h3>
                                <p className="mt-0.5 text-[11px] text-[#F4F4F5]/60">
                                  কোনো আবেদন Approved করা হলে স্বয়ংক্রিয়ভাবে শিক্ষার্থীর মোবাইলে SMS যাবে।
                                </p>
                              </div>
                              <span
                                className={`rounded-[2px] border px-2 py-1 font-mono text-[10px] font-bold ${
                                  dashboard.smsGatewayStatus?.configured
                                    ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                                    : 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]'
                                }`}
                              >
                                {dashboard.smsGatewayStatus?.configured
                                  ? dashboard.smsGatewayStatus.providerLabel
                                  : 'Preview Mode'}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <label className="flex items-center gap-2.5 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-3 text-xs text-[#F4F4F5] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={smsDraft.enabledOnApproval}
                                  onChange={(e) =>
                                    setSmsDraft({
                                      ...smsDraft,
                                      enabledOnApproval: e.target.checked,
                                    })
                                  }
                                  className="h-4 w-4 accent-emerald-400"
                                />
                                <span>Approved হলে স্বয়ংক্রিয় SMS পাঠান</span>
                              </label>

                              <label className="flex items-center gap-2.5 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-3 text-xs text-[#F4F4F5] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={smsDraft.sendToGuardian}
                                  onChange={(e) =>
                                    setSmsDraft({
                                      ...smsDraft,
                                      sendToGuardian: e.target.checked,
                                    })
                                  }
                                  className="h-4 w-4 accent-emerald-400"
                                />
                                <span>অভিভাবকের নম্বরেও SMS কপি পাঠান</span>
                              </label>
                            </div>

                            <div>
                              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                <label
                                  htmlFor="admin-sms-template"
                                  className="text-[11px] font-semibold text-[#F4F4F5]/80"
                                >
                                  SMS বার্তা টেমপ্লেট *
                                </label>
                                <span className="font-mono text-[10px] text-[#F4F4F5]/50 tabular-nums">
                                  {smsDraft.messageTemplate.length} / 420 অক্ষর
                                </span>
                              </div>
                              <textarea
                                id="admin-sms-template"
                                rows={3}
                                maxLength={420}
                                required
                                value={smsDraft.messageTemplate}
                                onChange={(e) =>
                                  setSmsDraft({
                                    ...smsDraft,
                                    messageTemplate: e.target.value,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs leading-relaxed text-[#F4F4F5] focus:border-emerald-400 focus:outline-none"
                              />
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {[
                                  '{studentName}',
                                  '{referenceId}',
                                  '{batch}',
                                  '{courseOption}',
                                  '{batchTime}',
                                ].map((tag) => (
                                  <button
                                    key={tag}
                                    type="button"
                                    onClick={() =>
                                      setSmsDraft((prev) => ({
                                        ...prev,
                                        messageTemplate:
                                          prev.messageTemplate.length + tag.length + 1 <=
                                          420
                                            ? `${prev.messageTemplate} ${tag}`.trim()
                                            : prev.messageTemplate,
                                      }))
                                    }
                                    className="rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-2 py-0.5 font-mono text-[10px] text-[#F59E0B] hover:border-[#F59E0B] cursor-pointer"
                                  >
                                    + {tag}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113] p-3">
                              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-300">
                                Live SMS Preview
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#F4F4F5]/80">
                                {sampleSmsPreview}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="submit"
                                disabled={busyAction}
                                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>SMS সেটিংস সংরক্ষণ করুন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSmsDraft((prev) => ({
                                    ...prev,
                                    messageTemplate: DEFAULT_SMS_TEMPLATE,
                                  }))
                                }
                                className="inline-flex min-h-[38px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 px-3 py-2 font-mono text-xs font-semibold text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                              >
                                ডিফল্ট টেমপ্লেট
                              </button>
                            </div>

                            {!dashboard.smsGatewayStatus?.configured && (
                              <p className="text-[11px] leading-relaxed text-[#F4F4F5]/55">
                                নোট: লাইভ মোবাইল ক্যারিয়ার SMS পাঠাতে Settings &gt; Secrets-এ{' '}
                                <span className="font-mono text-[#F59E0B]">SMS_PROVIDER</span>{' '}
                                (bulksmsbd / greenweb / twilio),{' '}
                                <span className="font-mono text-[#F59E0B]">SMS_API_KEY</span> এবং{' '}
                                <span className="font-mono text-[#F59E0B]">SMS_SENDER_ID</span> যোগ করুন। এর আগ পর্যন্ত সব অ্যালার্ট প্রিভিউ লগে সংরক্ষিত হবে।
                              </p>
                            )}
                          </form>

                          {/* Right: SMS Alert Dispatch History */}
                          <div className="flex flex-col space-y-3 xl:col-span-6">
                            <div className="flex items-center justify-between border-b border-[#F4F4F5]/10 pb-2">
                              <h4 className="text-sm font-bold text-[#F4F4F5]">
                                সাম্প্রতিক SMS অ্যালার্ট লগ ({dashboard.smsLogs?.length ?? 0})
                              </h4>
                              <span className="font-mono text-[10px] text-[#F4F4F5]/55">
                                সর্বশেষ ১০০টি রেকর্ড
                              </span>
                            </div>

                            <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                              {!dashboard.smsLogs || dashboard.smsLogs.length === 0 ? (
                                <div className="rounded-[4px] border border-[#F4F4F5]/10 bg-[#111113] px-4 py-8 text-center text-xs text-[#F4F4F5]/55">
                                  এখনো কোনো স্বয়ংক্রিয় SMS অ্যালার্ট পাঠানো হয়নি। কোনো আবেদন{' '}
                                  <strong className="text-emerald-300">Approved</strong> করলে
                                  এখানে লগ দেখতে পাবেন।
                                </div>
                              ) : (
                                dashboard.smsLogs.map((log) => (
                                  <div
                                    key={log.id}
                                    className="rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-3 text-xs"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono font-bold text-[#F59E0B]">
                                          {log.referenceId}
                                        </span>
                                        <span className="font-semibold text-[#F4F4F5]">
                                          {log.studentName}
                                        </span>
                                      </div>
                                      <span
                                        className={`rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                          log.status === 'Sent'
                                            ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                                            : log.status === 'Preview Logged'
                                              ? 'border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]'
                                              : 'border-red-500/40 bg-red-500/15 text-red-300'
                                        }`}
                                      >
                                        {log.status}
                                      </span>
                                    </div>

                                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#F4F4F5]/60 tabular-nums">
                                      <span>প্রাপক: {log.recipients.join(', ')}</span>
                                      <span>{log.sentAtDisplay}</span>
                                    </div>

                                    <p className="mt-2 rounded-[3px] bg-[#18181B] px-2.5 py-2 text-[11px] leading-relaxed text-[#F4F4F5]/80">
                                      {log.message}
                                    </p>

                                    {log.errorDetail && (
                                      <p className="mt-1.5 text-[11px] text-red-400">
                                        ত্রুটি: {log.errorDetail}
                                      </p>
                                    )}

                                    {log.recipients[0] &&
                                      buildNativeSmsHref(log.recipients[0], log.message) !==
                                        '#' && (
                                        <div className="mt-2 flex justify-end">
                                          <a
                                            href={buildNativeSmsHref(
                                              log.recipients[0],
                                              log.message
                                            )}
                                            className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-300 hover:underline"
                                          >
                                            <Send className="h-3 w-3" aria-hidden="true" />
                                            <span>ডিভাইস SMS অ্যাপে খুলুন</span>
                                          </a>
                                        </div>
                                      )}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Admissions Table */}
                      <div className="overflow-x-auto rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B]">
                        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#F4F4F5]/12 bg-[#111113] font-mono text-[11px] uppercase tracking-[0.08em] text-[#F59E0B]">
                              <th className="px-4 py-3">রেফারেন্স ও তারিখ</th>
                              <th className="px-4 py-3">শিক্ষার্থী ও প্রতিষ্ঠান</th>
                              <th className="px-4 py-3">ব্যাচ, কোর্স ও সময়</th>
                              <th className="px-4 py-3">মোবাইল নম্বর</th>
                              <th className="px-4 py-3">স্ট্যাটাস আপডেট</th>
                              <th className="px-4 py-3 text-right">মুছুন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F4F4F5]/10">
                            {filteredAdmissions.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={6}
                                  className="px-4 py-10 text-center text-sm text-[#F4F4F5]/55"
                                >
                                  কোনো ভর্তি আবেদন খুঁজে পাওয়া যায়নি।
                                </td>
                              </tr>
                            ) : (
                              filteredAdmissions.map((item) => (
                                <tr key={item.referenceId} className="hover:bg-[#111113]/50">
                                  <td className="px-4 py-3.5 align-top tabular-nums">
                                    <div className="font-mono font-bold text-[#F59E0B]">
                                      {item.referenceId}
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-[#F4F4F5]/55">
                                      {item.submittedAt}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5 align-top">
                                    <div className="font-semibold text-sm text-[#F4F4F5]">
                                      {item.studentName}
                                    </div>
                                    <div className="mt-0.5 text-[#F4F4F5]/65">
                                      {item.institution}
                                    </div>
                                    {item.address && (
                                      <div className="mt-0.5 text-[11px] text-[#F4F4F5]/55">
                                        ঠিকানা: {item.address}
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-4 py-3.5 align-top">
                                    <div className="flex flex-wrap items-center gap-1.5 font-semibold text-[#F4F4F5]">
                                      <span>{item.batch}</span>
                                      <span>·</span>
                                      <span className="text-[#F59E0B]">
                                        {item.selectedSubjects &&
                                        item.selectedSubjects.length > 0
                                          ? item.selectedSubjects.join(', ')
                                          : item.courseOption}
                                      </span>
                                      {item.studyMode === 'Online Course' && (
                                        <span className="rounded-[2px] border border-emerald-400/40 bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                          Online
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-0.5 text-[#F4F4F5]/65">
                                      {item.batchTime}
                                    </div>
                                    {item.studyMode === 'Online Course' && (
                                      <div className="mt-1 font-mono text-[11px] text-emerald-300/90">
                                        {item.paymentMethod || 'Pay Later'}
                                        {item.transactionId ? ` · TrxID: ${item.transactionId}` : ''}
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-4 py-3.5 align-top font-mono tabular-nums">
                                    <div className="text-[#F4F4F5]">
                                      শিক্ষার্থী: {item.mobile}
                                    </div>
                                    <div className="mt-0.5 text-[#F4F4F5]/65">
                                      অভিভাবক: {item.guardianMobile}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5 align-top">
                                    <select
                                      aria-label={`${item.studentName}-এর স্ট্যাটাস`}
                                      disabled={busyAction}
                                      value={item.status}
                                      onChange={(e) =>
                                        handleAdmissionStatusChange(
                                          item.referenceId,
                                          e.target.value as AdmissionStatus
                                        )
                                      }
                                      className={`rounded-[4px] border px-2.5 py-1.5 font-mono text-xs font-bold focus:outline-none ${ADMISSION_STATUS_STYLE[item.status].badge}`}
                                    >
                                      <option
                                        value="Pending"
                                        className="bg-[#18181B] text-[#F59E0B]"
                                      >
                                        Pending
                                      </option>
                                      <option
                                        value="Contacted"
                                        className="bg-[#18181B] text-sky-300"
                                      >
                                        Contacted
                                      </option>
                                      <option
                                        value="Approved"
                                        className="bg-[#18181B] text-emerald-300"
                                      >
                                        Approved
                                      </option>
                                    </select>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                      {item.lastSmsAlert && (
                                        <span
                                          title={item.lastSmsAlert.message}
                                          className={`inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                            item.lastSmsAlert.status === 'Sent'
                                              ? 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
                                              : item.lastSmsAlert.status === 'Preview Logged'
                                                ? 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]'
                                                : 'border-red-500/35 bg-red-500/10 text-red-300'
                                          }`}
                                        >
                                          <MessageSquareText
                                            className="h-2.5 w-2.5"
                                            aria-hidden="true"
                                          />
                                          <span>
                                            {item.lastSmsAlert.status === 'Sent'
                                              ? 'SMS Sent'
                                              : item.lastSmsAlert.status === 'Preview Logged'
                                                ? 'SMS Logged'
                                                : 'SMS Failed'}
                                          </span>
                                        </span>
                                      )}

                                      {(item.status === 'Approved' ||
                                        Boolean(item.lastSmsAlert)) && (
                                        <button
                                          type="button"
                                          disabled={busyAction}
                                          onClick={() =>
                                            handleSendManualSms(item.referenceId)
                                          }
                                          title="SMS অ্যালার্ট পাঠান / পুনরায় পাঠান"
                                          className="inline-flex items-center gap-1 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F4F4F5]/80 transition-colors hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
                                        >
                                          <Send className="h-2.5 w-2.5" aria-hidden="true" />
                                          <span>
                                            {item.lastSmsAlert ? 'পুনরায় SMS' : 'SMS পাঠান'}
                                          </span>
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5 text-right align-top">
                                    <button
                                      type="button"
                                      disabled={busyAction}
                                      onClick={() =>
                                        handleDeleteAdmission(item.referenceId)
                                      }
                                      aria-label={`${item.referenceId} মুছুন`}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-red-500/25 text-red-400 transition-colors hover:bg-red-500/15 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* ======================================================= */}
                  {/* TAB 2: NOTICE BOARD & EXAM SCHEDULES                    */}
                  {/* ======================================================= */}
                  {activeTab === 'notices' && (
                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                      {/* Notice Board CRUD */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="flex items-center gap-2 text-base font-bold text-[#F4F4F5]">
                            <Bell className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                            <span>নোটিশ বোর্ড ম্যানেজমেন্ট</span>
                          </h3>
                          {editingNoticeId && (
                            <button
                              type="button"
                              onClick={resetNoticeForm}
                              className="font-mono text-xs text-[#F59E0B] hover:underline cursor-pointer"
                            >
                              + নতুন নোটিশ যোগ করুন
                            </button>
                          )}
                        </div>

                        <form
                          onSubmit={handleSaveNotice}
                          className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                ধরন *
                              </label>
                              <select
                                value={noticeForm.category}
                                onChange={(e) =>
                                  setNoticeForm({
                                    ...noticeForm,
                                    category: e.target.value as NoticeCategory,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              >
                                <option value="urgent">জরুরি আপডেট</option>
                                <option value="exam">পরীক্ষার রুটিন</option>
                                <option value="holiday">ছুটির বিজ্ঞপ্তি</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                প্রকাশের তারিখ
                              </label>
                              <input
                                type="text"
                                value={noticeForm.date}
                                onChange={(e) =>
                                  setNoticeForm({ ...noticeForm, date: e.target.value })
                                }
                                placeholder="যেমন: ১৫ ডিসেম্বর ২০২৬"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                কাদের জন্য
                              </label>
                              <input
                                type="text"
                                value={noticeForm.audience}
                                onChange={(e) =>
                                  setNoticeForm({
                                    ...noticeForm,
                                    audience: e.target.value,
                                  })
                                }
                                placeholder="সকল ব্যাচ"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                              শিরোনাম *
                            </label>
                            <input
                              type="text"
                              required
                              value={noticeForm.title}
                              onChange={(e) =>
                                setNoticeForm({ ...noticeForm, title: e.target.value })
                              }
                              placeholder="নোটিশের মূল শিরোনাম..."
                              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                              বিস্তারিত বিবরণ *
                            </label>
                            <textarea
                              rows={2}
                              required
                              value={noticeForm.summary}
                              onChange={(e) =>
                                setNoticeForm({ ...noticeForm, summary: e.target.value })
                              }
                              placeholder="নোটিশের সংক্ষিপ্ত বিবরণ লিখুন..."
                              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="flex-1">
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                সময়সূচি / কার্যকরী তারিখ
                              </label>
                              <input
                                type="text"
                                value={noticeForm.schedule}
                                onChange={(e) =>
                                  setNoticeForm({
                                    ...noticeForm,
                                    schedule: e.target.value,
                                  })
                                }
                                placeholder="যেমন: ১লা জানুয়ারী থেকে কার্যকর"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={busyAction}
                              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {editingNoticeId ? 'নোটিশ আপডেট করুন' : 'নোটিশ যোগ করুন'}
                              </span>
                            </button>
                          </div>
                        </form>

                        <div className="space-y-2.5">
                          {dashboard.notices.map((notice) => (
                            <div
                              key={notice.id}
                              className="flex items-start justify-between gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#F59E0B]">
                                  <span>{notice.categoryLabel}</span>
                                  <span className="text-[#F4F4F5]/40">·</span>
                                  <span className="text-[#F4F4F5]/65">{notice.date}</span>
                                  <span className="text-[#F4F4F5]/40">·</span>
                                  <span className="text-[#F4F4F5]/65">
                                    {notice.audience}
                                  </span>
                                </div>
                                <h4 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                                  {notice.title}
                                </h4>
                                <p className="mt-1 text-xs leading-relaxed text-[#F4F4F5]/70">
                                  {notice.summary}
                                </p>
                              </div>
                              <div className="flex shrink-0 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingNoticeId(notice.id);
                                    setNoticeForm({
                                      category: notice.category,
                                      date: notice.date,
                                      audience: notice.audience,
                                      title: notice.title,
                                      summary: notice.summary,
                                      schedule: notice.schedule,
                                    });
                                  }}
                                  aria-label="নোটিশ সম্পাদনা করুন"
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleDeleteNotice(notice.id)}
                                  aria-label="নোটিশ মুছুন"
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-red-500/25 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Model Test Exam Schedule CRUD */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="flex items-center gap-2 text-base font-bold text-[#F4F4F5]">
                            <CalendarClock
                              className="h-4 w-4 text-[#F59E0B]"
                              aria-hidden="true"
                            />
                            <span>মডেল টেস্ট ও পরীক্ষার সূচি</span>
                          </h3>
                          {editingExamId && (
                            <button
                              type="button"
                              onClick={resetExamForm}
                              className="font-mono text-xs text-[#F59E0B] hover:underline cursor-pointer"
                            >
                              + নতুন পরীক্ষা যোগ করুন
                            </button>
                          )}
                        </div>

                        <form
                          onSubmit={handleSaveExam}
                          className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4"
                        >
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                ব্যাচ *
                              </label>
                              <select
                                value={examForm.batch}
                                onChange={(e) =>
                                  setExamForm({
                                    ...examForm,
                                    batch: e.target.value as Exclude<
                                      ScheduleBatchFilter,
                                      'all'
                                    >,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              >
                                {EXAM_BATCH_OPTIONS.map((b) => (
                                  <option key={b} value={b}>
                                    {b}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                পরীক্ষার তারিখ *
                              </label>
                              <input
                                type="text"
                                required
                                value={examForm.date}
                                onChange={(e) =>
                                  setExamForm({ ...examForm, date: e.target.value })
                                }
                                placeholder="যেমন: ২৭ ডিসেম্বর ২০২৬ (রবিবার)"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                সময় *
                              </label>
                              <input
                                type="text"
                                required
                                value={examForm.time}
                                onChange={(e) =>
                                  setExamForm({ ...examForm, time: e.target.value })
                                }
                                placeholder="সকাল ৯:০০ – ১০:৩০"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                              বিষয় ও অধ্যায় / টপিক *
                            </label>
                            <input
                              type="text"
                              required
                              value={examForm.subjectAndTopic}
                              onChange={(e) =>
                                setExamForm({
                                  ...examForm,
                                  subjectAndTopic: e.target.value,
                                })
                              }
                              placeholder="যেমন: ICT · অধ্যায় ৩ (লজিক গেট ও ২-এর পরিপূরক)"
                              className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="flex-1">
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                নম্বর ও প্রশ্নের ধরন
                              </label>
                              <input
                                type="text"
                                value={examForm.marksAndFormat}
                                onChange={(e) =>
                                  setExamForm({
                                    ...examForm,
                                    marksAndFormat: e.target.value,
                                  })
                                }
                                placeholder="৫০ নম্বর (CQ + MCQ)"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={busyAction}
                              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>
                                {editingExamId ? 'সূচি আপডেট করুন' : 'পরীক্ষা যোগ করুন'}
                              </span>
                            </button>
                          </div>
                        </form>

                        <div className="space-y-2.5">
                          {dashboard.modelTests.map((test) => (
                            <div
                              key={test.id}
                              className="flex items-start justify-between gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#F59E0B]">
                                  <span>{test.batch}</span>
                                  <span className="text-[#F4F4F5]/40">·</span>
                                  <span className="text-[#F4F4F5]/75">{test.date}</span>
                                  <span className="text-[#F4F4F5]/40">·</span>
                                  <span className="text-[#F4F4F5]/65">{test.time}</span>
                                </div>
                                <h4 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                                  {test.subjectAndTopic}
                                </h4>
                                <p className="mt-1 font-mono text-xs text-emerald-400">
                                  {test.marksAndFormat}
                                </p>
                              </div>
                              <div className="flex shrink-0 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingExamId(test.id);
                                    setExamForm({
                                      date: test.date,
                                      time: test.time,
                                      batch: test.batch,
                                      subjectAndTopic: test.subjectAndTopic,
                                      marksAndFormat: test.marksAndFormat,
                                    });
                                  }}
                                  aria-label="পরীক্ষা সম্পাদনা করুন"
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleDeleteExam(test.id)}
                                  aria-label="পরীক্ষা মুছুন"
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-red-500/25 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ======================================================= */}
                  {/* TAB 3: STUDENT PORTAL RECORDS                           */}
                  {/* ======================================================= */}
                  {activeTab === 'students' && (
                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
                      {/* Left: Student List */}
                      <div className="space-y-4 xl:col-span-5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[#F4F4F5]">
                            নিবন্ধিত শিক্ষার্থীবৃন্দ ({dashboard.students.length})
                          </h3>
                          <button
                            type="button"
                            onClick={resetStudentForm}
                            className="inline-flex items-center gap-1 rounded-[2px] border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-2.5 py-1 font-mono text-[11px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/25 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>নতুন শিক্ষার্থী</span>
                          </button>
                        </div>

                        <div className="relative">
                          <Search
                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={studentSearch}
                            onChange={(e) => setStudentSearch(e.target.value)}
                            placeholder="আইডি, নাম বা ব্যাচ দিয়ে খুঁজুন..."
                            className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] py-2 pr-3 pl-9 text-xs text-[#F4F4F5] placeholder:text-[#F4F4F5]/40 focus:border-[#F59E0B] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-2.5">
                          {filteredStudents.map((student) => (
                            <div
                              key={student.id}
                              className={`flex items-start justify-between gap-3 rounded-[6px] border p-4 transition-colors ${
                                editingStudentOrigId === student.id
                                  ? 'border-[#F59E0B] bg-[#18181B]'
                                  : 'border-[#F4F4F5]/12 bg-[#18181B]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#F59E0B] tabular-nums">
                                  <span className="font-bold">{student.id}</span>
                                  <span className="text-[#F4F4F5]/35">·</span>
                                  <span>PIN: {student.pin}</span>
                                  <span className="text-[#F4F4F5]/35">·</span>
                                  <span>{student.batch}</span>
                                </div>
                                <h4 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                                  {student.name}
                                </h4>
                                <p className="mt-1 font-mono text-[11px] text-[#F4F4F5]/65 tabular-nums">
                                  উপস্থিতি: {student.attendancePercent}% · পরীক্ষা গড়:{' '}
                                  {student.examAvgScore}/100 · ফি:{' '}
                                  <span
                                    className={
                                      (student.feeStatus ?? 'Paid') === 'Paid'
                                        ? 'font-bold text-emerald-400'
                                        : 'font-bold text-[#F59E0B]'
                                    }
                                  >
                                    {student.feeStatus ?? 'Paid'}
                                    {student.dueAmount ? ` (${student.dueAmount}৳ বকেয়া)` : ''}
                                  </span>
                                </p>
                              </div>
                              <div className="flex shrink-0 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => loadStudentForEdit(student)}
                                  aria-label={`${student.name} সম্পাদনা করুন`}
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleDeleteStudent(student.id)}
                                  aria-label={`${student.name} মুছুন`}
                                  className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-red-500/25 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right: Add / Edit Student Form + Model Test Editor */}
                      <div className="xl:col-span-7">
                        <form
                          onSubmit={handleSaveStudent}
                          className="space-y-4 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5"
                        >
                          <div className="flex items-center justify-between border-b border-[#F4F4F5]/12 pb-3">
                            <h4 className="text-sm font-bold text-[#F4F4F5]">
                              {editingStudentOrigId
                                ? `শিক্ষার্থী সম্পাদনা: ${editingStudentOrigId}`
                                : 'নতুন শিক্ষার্থী পোর্টালে যুক্ত করুন'}
                            </h4>
                            {editingStudentOrigId && (
                              <button
                                type="button"
                                onClick={resetStudentForm}
                                className="font-mono text-xs text-[#F59E0B] hover:underline cursor-pointer"
                              >
                                বাতিল করে নতুন করুন
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                Student ID *
                              </label>
                              <input
                                type="text"
                                required
                                value={studentForm.id}
                                onChange={(e) =>
                                  setStudentForm({ ...studentForm, id: e.target.value })
                                }
                                placeholder="SECC-2026-305"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                ৪+ ডিজিটের PIN *
                              </label>
                              <input
                                type="text"
                                required
                                value={studentForm.pin}
                                onChange={(e) =>
                                  setStudentForm({ ...studentForm, pin: e.target.value })
                                }
                                placeholder="4567"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                শ্রেণি / ব্যাচ *
                              </label>
                              <select
                                value={studentForm.batch}
                                onChange={(e) =>
                                  setStudentForm({ ...studentForm, batch: e.target.value })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              >
                                {STUDENT_BATCH_OPTIONS.map((b) => (
                                  <option key={b} value={b}>
                                    {b}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="sm:col-span-2">
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                শিক্ষার্থীর পূর্ণ নাম *
                              </label>
                              <input
                                type="text"
                                required
                                value={studentForm.name}
                                onChange={(e) =>
                                  setStudentForm({ ...studentForm, name: e.target.value })
                                }
                                placeholder="যেমন: মেহেদী হাসান"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                রোল নম্বর
                              </label>
                              <input
                                type="text"
                                value={studentForm.rollNo}
                                onChange={(e) =>
                                  setStudentForm({ ...studentForm, rollNo: e.target.value })
                                }
                                placeholder="৩০৫"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                শিক্ষার ধরন (Study Mode)
                              </label>
                              <select
                                value={studentForm.studyMode}
                                onChange={(e) => {
                                  const nextMode = e.target.value as StudyModeOption;
                                  setStudentForm({
                                    ...studentForm,
                                    studyMode: nextMode,
                                    batchTime:
                                      nextMode === 'Online Course'
                                        ? BATCH_TIME_OPTIONS[3]
                                        : BATCH_TIME_OPTIONS[1],
                                  });
                                }}
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              >
                                {STUDY_MODE_OPTIONS.map((mode) => (
                                  <option key={mode} value={mode}>
                                    {mode}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                ব্যাচের সময়সূচি / স্লট
                              </label>
                              <select
                                value={studentForm.batchTime}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    batchTime: e.target.value,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              >
                                {BATCH_TIME_OPTIONS.map((slot) => (
                                  <option key={slot} value={slot}>
                                    {slot}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                বিষয়সমূহ
                              </label>
                              <input
                                type="text"
                                value={studentForm.subjects}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    subjects: e.target.value,
                                  })
                                }
                                placeholder="ICT ও English"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                অভিভাবকের মোবাইল
                              </label>
                              <input
                                type="text"
                                value={studentForm.guardianMobile}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    guardianMobile: e.target.value,
                                  })
                                }
                                placeholder="017XXXXXXXX"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                উপস্থিতি (%)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={studentForm.attendancePercent}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    attendancePercent: e.target.value,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                উপস্থিত দিন / মোট
                              </label>
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min={0}
                                  value={studentForm.classesAttended}
                                  onChange={(e) =>
                                    setStudentForm({
                                      ...studentForm,
                                      classesAttended: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                                <span className="text-[#F4F4F5]/50">/</span>
                                <input
                                  type="number"
                                  min={1}
                                  value={studentForm.totalClasses}
                                  onChange={(e) =>
                                    setStudentForm({
                                      ...studentForm,
                                      totalClasses: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                অ্যাসাইনমেন্ট গড় (%)
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={studentForm.assignmentAvgPercent}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    assignmentAvgPercent: e.target.value,
                                  })
                                }
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                উন্নতির মন্তব্য
                              </label>
                              <input
                                type="text"
                                value={studentForm.examDelta}
                                onChange={(e) =>
                                  setStudentForm({
                                    ...studentForm,
                                    examDelta: e.target.value,
                                  })
                                }
                                placeholder="+৮ নম্বর উন্নতি"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>
                          </div>

                          {/* Tuition Fee & Payment Status Control */}
                          <div className="space-y-3 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                                মাসিক ফি ও পেমেন্ট স্ট্যাটাস
                              </span>
                              <button
                                type="button"
                                onClick={handleAddPaymentRow}
                                className="inline-flex items-center gap-1 rounded-[2px] border border-emerald-400/40 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
                              >
                                <Banknote className="h-3 w-3" aria-hidden="true" />
                                <span>+ পেমেন্ট পরিশোধ রেকর্ড করুন</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  ফি স্ট্যাটাস
                                </label>
                                <select
                                  value={studentForm.feeStatus}
                                  onChange={(e) => {
                                    const nextFeeStatus = e.target.value as FeeStatus;
                                    setStudentForm({
                                      ...studentForm,
                                      feeStatus: nextFeeStatus,
                                      dueAmount:
                                        nextFeeStatus === 'Paid'
                                          ? '0'
                                          : studentForm.dueAmount === '0'
                                            ? studentForm.monthlyFeeAmount
                                            : studentForm.dueAmount,
                                    });
                                  }}
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-2.5 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                >
                                  <option value="Paid">Paid (পরিশোধিত)</option>
                                  <option value="Due">Due (বকেয়া)</option>
                                  <option value="Partial">Partial (আংশিক)</option>
                                </select>
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  মাসিক ফি (৳)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={studentForm.monthlyFeeAmount}
                                  onChange={(e) =>
                                    setStudentForm({
                                      ...studentForm,
                                      monthlyFeeAmount: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  বকেয়া পরিমাণ (৳)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  value={studentForm.dueAmount}
                                  onChange={(e) =>
                                    setStudentForm({
                                      ...studentForm,
                                      dueAmount: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  সর্বশেষ মাস
                                </label>
                                <input
                                  type="text"
                                  value={studentForm.lastPaymentMonth}
                                  onChange={(e) =>
                                    setStudentForm({
                                      ...studentForm,
                                      lastPaymentMonth: e.target.value,
                                    })
                                  }
                                  placeholder="ডিসেম্বর ২০২৬"
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Model Test Results List */}
                          <div className="space-y-2.5 rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] p-3.5">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                                মডেল টেস্ট ফলাফলসমূহ ({studentForm.exams.length})
                              </span>
                              <button
                                type="button"
                                onClick={handleAddExamRow}
                                className="inline-flex items-center gap-1 rounded-[2px] border border-[#F59E0B]/40 px-2.5 py-1 font-mono text-[11px] font-bold text-[#F59E0B] hover:bg-[#F59E0B]/15 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                <span>টেস্ট যোগ করুন</span>
                              </button>
                            </div>

                            {studentForm.exams.length === 0 ? (
                              <p className="py-2 text-xs text-[#F4F4F5]/50">
                                এখনো কোনো মডেল টেস্ট যুক্ত করা হয়নি।
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {studentForm.exams.map((ex, idx) => (
                                  <div
                                    key={ex.id}
                                    className="grid grid-cols-2 gap-2 rounded-[4px] border border-[#F4F4F5]/10 bg-[#18181B] p-2.5 sm:grid-cols-12"
                                  >
                                    <input
                                      type="text"
                                      value={ex.examName}
                                      onChange={(e) =>
                                        handleUpdateExamRow(idx, {
                                          examName: e.target.value,
                                        })
                                      }
                                      placeholder="পরীক্ষার নাম"
                                      className="col-span-2 rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-2 py-1.5 text-[11px] text-[#F4F4F5] sm:col-span-3"
                                    />
                                    <input
                                      type="text"
                                      value={ex.subject}
                                      onChange={(e) =>
                                        handleUpdateExamRow(idx, {
                                          subject: e.target.value,
                                        })
                                      }
                                      placeholder="বিষয়"
                                      className="rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-2 py-1.5 text-[11px] text-[#F4F4F5] sm:col-span-3"
                                    />
                                    <input
                                      type="number"
                                      min={0}
                                      value={ex.obtained}
                                      onChange={(e) =>
                                        handleUpdateExamRow(idx, {
                                          obtained: Number(e.target.value) || 0,
                                        })
                                      }
                                      title="প্রাপ্ত নম্বর"
                                      placeholder="প্রাপ্ত"
                                      className="rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-2 py-1.5 font-mono text-[11px] text-[#F59E0B] sm:col-span-2"
                                    />
                                    <input
                                      type="number"
                                      min={1}
                                      value={ex.total}
                                      onChange={(e) =>
                                        handleUpdateExamRow(idx, {
                                          total: Number(e.target.value) || 100,
                                        })
                                      }
                                      title="পূর্ণমান"
                                      placeholder="মোট"
                                      className="rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-2 py-1.5 font-mono text-[11px] text-[#F4F4F5] sm:col-span-2"
                                    />
                                    <input
                                      type="text"
                                      value={ex.grade}
                                      onChange={(e) =>
                                        handleUpdateExamRow(idx, { grade: e.target.value })
                                      }
                                      placeholder="A+"
                                      className="rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-2 py-1.5 font-mono text-[11px] text-emerald-400 sm:col-span-1"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveExamRow(idx)}
                                      aria-label="টেস্ট সারি মুছুন"
                                      className="flex items-center justify-center rounded-[2px] border border-red-500/25 text-red-400 hover:bg-red-500/15 sm:col-span-1 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            type="submit"
                            disabled={busyAction}
                            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {editingStudentOrigId
                                ? 'শিক্ষার্থী রেকর্ড আপডেট করুন'
                                : 'নতুন শিক্ষার্থী সংরক্ষণ করুন'}
                            </span>
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* ======================================================= */}
                  {/* TAB 4: LECTURE SHEETS & TUITION FEES                    */}
                  {/* ======================================================= */}
                  {activeTab === 'resources' && (
                    <div className="space-y-10">
                      {/* Section 0: PDF Watermark Settings */}
                      <div className="grid grid-cols-1 gap-6 rounded-[6px] border border-[#F59E0B]/30 bg-[#18181B] p-5 lg:grid-cols-12">
                        <form
                          onSubmit={handleSaveWatermarkSettings}
                          className="space-y-4 lg:col-span-7"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F5]/10 pb-3">
                            <div>
                              <h3 className="flex items-center gap-2 text-base font-bold text-[#F4F4F5]">
                                <ShieldCheck
                                  className="h-4 w-4 text-[#F59E0B]"
                                  aria-hidden="true"
                                />
                                <span>PDF ওয়াটারমার্ক টেক্সট ও স্বচ্ছতা (Watermark Settings)</span>
                              </h3>
                              <p className="mt-0.5 text-xs text-[#F4F4F5]/60">
                                ডাউনলোডযোগ্য প্রতিটি লেকচার শিটের পাতায় শিক্ষার্থীর নাম ও রোল নম্বরের পাশাপাশি নিচের ওয়াটারমার্ক টেক্সট ও স্বচ্ছতা প্রদর্শিত হবে।
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                            <div className="sm:col-span-7">
                              <label
                                htmlFor="admin-watermark-text"
                                className="mb-1.5 block text-[11px] font-semibold text-[#F4F4F5]/80"
                              >
                                ওয়াটারমার্ক টেক্সট (Watermark Text) *
                              </label>
                              <input
                                id="admin-watermark-text"
                                type="text"
                                required
                                maxLength={100}
                                value={watermarkDraft.customText}
                                onChange={(e) =>
                                  setWatermarkDraft({
                                    ...watermarkDraft,
                                    customText: e.target.value,
                                  })
                                }
                                placeholder="SPECIAL ENGLISH COACHING CENTRE"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2.5 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>

                            <div className="sm:col-span-5">
                              <div className="mb-1.5 flex items-center justify-between">
                                <label
                                  htmlFor="admin-watermark-opacity"
                                  className="text-[11px] font-semibold text-[#F4F4F5]/80"
                                >
                                  স্বচ্ছতা (Opacity)
                                </label>
                                <span className="font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                                  {Math.round(watermarkDraft.opacity * 100)}%
                                </span>
                              </div>
                              <input
                                id="admin-watermark-opacity"
                                type="range"
                                min={0.03}
                                max={0.4}
                                step={0.01}
                                value={watermarkDraft.opacity}
                                onChange={(e) =>
                                  setWatermarkDraft({
                                    ...watermarkDraft,
                                    opacity: Number(e.target.value),
                                  })
                                }
                                className="mt-2 h-2 w-full cursor-pointer accent-[#F59E0B]"
                              />
                              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#F4F4F5]/45">
                                <span>হালকা (৩%)</span>
                                <span>গাঢ় (৪০%)</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="submit"
                              disabled={busyAction}
                              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>ওয়াটারমার্ক সেটিংস সংরক্ষণ করুন</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setWatermarkDraft({
                                  customText: 'SPECIAL ENGLISH COACHING CENTRE',
                                  opacity: 0.11,
                                })
                              }
                              className="inline-flex min-h-[38px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 px-3 py-2 font-mono text-xs font-semibold text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                            >
                              ডিফল্ট রিসেট
                            </button>
                          </div>
                        </form>

                        {/* Live Mini Watermark Preview */}
                        <div className="flex flex-col justify-between rounded-[6px] border border-[#F4F4F5]/15 bg-white p-4 text-[#0F172A] lg:col-span-5">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                              Live A4 Watermark Preview
                            </span>
                            <span className="font-mono text-[10px] font-bold text-amber-700 tabular-nums">
                              Opacity: {Math.round(watermarkDraft.opacity * 100)}%
                            </span>
                          </div>

                          <div className="relative my-3 flex h-28 items-center justify-center overflow-hidden rounded-[4px] border border-slate-200 bg-slate-50">
                            <div className="pointer-events-none select-none px-4 text-[11px] leading-relaxed text-slate-400">
                              Rule 1: It is high time + Subject থাকলে পরবর্তী Verb সর্বদা Past Indefinite (V2) হয়...
                            </div>
                            <div
                              aria-hidden="true"
                              style={{
                                opacity: watermarkDraft.opacity,
                                transform: 'rotate(-16deg)',
                              }}
                              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center select-none"
                            >
                              <div className="font-['Oswald',sans-serif] text-sm font-bold tracking-wider text-amber-800">
                                {watermarkDraft.customText ||
                                  'SPECIAL ENGLISH COACHING CENTRE'}
                              </div>
                              <div className="font-sans text-[11px] font-bold text-slate-900">
                                তাহমিদ হাসান · রোল: ১০১ · SECC-2026-101
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-500">
                            প্রতিটি PDF-এর ওপর শিক্ষার্থী নাম, রোল নম্বর ও ভেরিফিকেশন কোড স্বয়ংক্রিয়ভাবে যুক্ত থাকবে।
                          </p>
                        </div>
                      </div>

                      {/* Section A: Lecture Sheets */}
                      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                        <div className="xl:col-span-5">
                          <form
                            onSubmit={handleAddResource}
                            className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5"
                          >
                            <h3 className="flex items-center gap-2 text-base font-bold text-[#F4F4F5]">
                              <FileText
                                className="h-4 w-4 text-[#F59E0B]"
                                aria-hidden="true"
                              />
                              <span>নতুন PDF লেকচার শিট যোগ করুন</span>
                            </h3>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  বিভাগ *
                                </label>
                                <select
                                  value={sheetForm.category}
                                  onChange={(e) =>
                                    setSheetForm({
                                      ...sheetForm,
                                      category: e.target.value as ResourceCategory,
                                    })
                                  }
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                >
                                  {RESOURCE_CATEGORIES.map((c) => (
                                    <option key={c.value} value={c.value}>
                                      {c.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  শ্রেণি ও পৃষ্ঠা
                                </label>
                                <input
                                  type="text"
                                  value={sheetForm.classLevel}
                                  onChange={(e) =>
                                    setSheetForm({
                                      ...sheetForm,
                                      classLevel: e.target.value,
                                    })
                                  }
                                  placeholder="HSC 1st & 2nd Year"
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-2.5 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                শিটের শিরোনাম *
                              </label>
                              <input
                                type="text"
                                required
                                value={sheetForm.title}
                                onChange={(e) =>
                                  setSheetForm({ ...sheetForm, title: e.target.value })
                                }
                                placeholder="যেমন: Modifiers & Connectors Master Sheet"
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  অধ্যায় ট্যাগ
                                </label>
                                <input
                                  type="text"
                                  value={sheetForm.chapterTag}
                                  onChange={(e) =>
                                    setSheetForm({
                                      ...sheetForm,
                                      chapterTag: e.target.value,
                                    })
                                  }
                                  placeholder="Grammar Sheet 03"
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  পৃষ্ঠা সংখ্যা
                                </label>
                                <input
                                  type="text"
                                  value={sheetForm.pagesLabel}
                                  onChange={(e) =>
                                    setSheetForm({
                                      ...sheetForm,
                                      pagesLabel: e.target.value,
                                    })
                                  }
                                  placeholder="১২ পৃষ্ঠা"
                                  className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                শিটের সারসংক্ষেপ *
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={sheetForm.summary}
                                onChange={(e) =>
                                  setSheetForm({ ...sheetForm, summary: e.target.value })
                                }
                                placeholder="এই লেকচার শিটে কী কী থাকছে..."
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>

                            <div>
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <label className="block text-[11px] font-semibold text-[#F4F4F5]/75">
                                  অধ্যায়ভিত্তিক নিয়মাবলি (প্রতি লাইনে ১টি নিয়ম)
                                </label>
                                <span className="font-mono text-[10px] font-bold text-[#F59E0B] tabular-nums">
                                  {
                                    sheetForm.pointsText
                                      .split('\n')
                                      .map((s) => s.trim())
                                      .filter(Boolean).length
                                  }{' '}
                                  / কমপক্ষে ১০টি নিয়ম
                                </span>
                              </div>
                              <textarea
                                rows={4}
                                value={sheetForm.pointsText}
                                onChange={(e) =>
                                  setSheetForm({
                                    ...sheetForm,
                                    pointsText: e.target.value,
                                  })
                                }
                                placeholder={'নিয়ম ১: ...\nনিয়ম ২: ...\n(১০টির কম হলে অধ্যায় অনুযায়ী আদর্শ নিয়ম স্বয়ংক্রিয়ভাবে যুক্ত হবে)'}
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                পরীক্ষার টিপস
                              </label>
                              <input
                                type="text"
                                value={sheetForm.examTip}
                                onChange={(e) =>
                                  setSheetForm({ ...sheetForm, examTip: e.target.value })
                                }
                                placeholder="বোর্ড পরীক্ষায় ভালো করার বিশেষ পরামর্শ..."
                                className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={busyAction}
                              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              <span>PDF লেকচার শিট যোগ করুন</span>
                            </button>
                          </form>
                        </div>

                        <div className="space-y-3 xl:col-span-7">
                          <h3 className="text-base font-bold text-[#F4F4F5]">
                            প্রকাশিত লেকচার শিটসমূহ ({dashboard.resources.length})
                          </h3>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {dashboard.resources.map((sheet) => {
                              const ruleCount = sheet.sections.reduce(
                                (sum, s) => sum + s.points.length,
                                0
                              );
                              return (
                              <div
                                key={sheet.id}
                                className="flex items-start justify-between gap-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-4"
                              >
                                <div className="min-w-0">
                                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                                    {sheet.categoryLabel} · {ruleCount}টি নিয়ম · {sheet.pagesLabel}
                                  </div>
                                  <h4 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                                    {sheet.title}
                                  </h4>
                                  <p className="mt-1 line-clamp-2 text-xs text-[#F4F4F5]/65">
                                    {sheet.summary}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={busyAction}
                                  onClick={() => handleDeleteResource(sheet.id)}
                                  aria-label={`${sheet.title} মুছুন`}
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-red-500/25 text-red-400 hover:bg-red-500/15 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Section B: Tuition Fees Management */}
                      <div className="border-t border-[#F4F4F5]/12 pt-8">
                        <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#F4F4F5]">
                          <Banknote className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                          <span>মাসিক টিউশন ফি ও প্যাকেজ আপডেট</span>
                        </h3>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {dashboard.tuitionFees.map((tier) => {
                            const draft = feeDrafts[tier.id] || tier;
                            return (
                              <div
                                key={tier.id}
                                className="space-y-3 rounded-[6px] border border-[#F4F4F5]/12 bg-[#18181B] p-5"
                              >
                                <div className="flex items-center justify-between border-b border-[#F4F4F5]/10 pb-2">
                                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                                    {tier.categoryLabel}
                                  </span>
                                  <label className="inline-flex items-center gap-2 text-xs text-[#F4F4F5]/75 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(draft.highlighted)}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: {
                                            ...draft,
                                            highlighted: e.target.checked,
                                          },
                                        })
                                      }
                                      className="accent-[#F59E0B]"
                                    />
                                    <span>জনপ্রিয় ব্যাজ</span>
                                  </label>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                      শিরোনাম
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.title}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: { ...draft, title: e.target.value },
                                        })
                                      }
                                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                      মাসিক ফি (যেমন: ৮০০ ৳)
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.monthlyFee}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: {
                                            ...draft,
                                            monthlyFee: e.target.value,
                                          },
                                        })
                                      }
                                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 font-mono text-xs font-bold text-[#F59E0B] focus:border-[#F59E0B] focus:outline-none"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                      ব্যাচের বিবরণ
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.batchType}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: {
                                            ...draft,
                                            batchType: e.target.value,
                                          },
                                        })
                                      }
                                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                      বিষয়সমূহ
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.subjects}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: {
                                            ...draft,
                                            subjects: e.target.value,
                                          },
                                        })
                                      }
                                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                    সুবিধাসমূহ (প্রতি লাইনে ১টি)
                                  </label>
                                  <textarea
                                    rows={3}
                                    value={draft.includes.join('\n')}
                                    onChange={(e) =>
                                      setFeeDrafts({
                                        ...feeDrafts,
                                        [tier.id]: {
                                          ...draft,
                                          includes: e.target.value
                                            .split('\n')
                                            .map((s) => s.trim())
                                            .filter(Boolean),
                                        },
                                      })
                                    }
                                    className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                  />
                                </div>

                                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                                  <div className="flex-1">
                                    <label className="mb-1 block text-[11px] font-semibold text-[#F4F4F5]/75">
                                      অতিরিক্ত নোট (ঐচ্ছিক)
                                    </label>
                                    <input
                                      type="text"
                                      value={draft.note || ''}
                                      onChange={(e) =>
                                        setFeeDrafts({
                                          ...feeDrafts,
                                          [tier.id]: { ...draft, note: e.target.value },
                                        })
                                      }
                                      placeholder="যেমন: ২টি বিষয় একসাথে নিলে সাশ্রয়ী"
                                      className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-2 text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleSaveFeeTier(tier.id)}
                                    className="inline-flex min-h-[36px] items-center justify-center rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
                                  >
                                    ফি সংরক্ষণ করুন
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ======================================================= */}
                  {/* TAB 5: BOARD QUESTIONS & SOLUTIONS MANAGEMENT           */}
                  {/* ======================================================= */}
                  {activeTab === 'boardQuestions' && (
                    <AdminBoardQuestionsTab
                      boardExams={dashboard.boardExams}
                      onDbUpdated={(nextDb) => applyDbToDashboard(nextDb, false)}
                      onStatus={showStatus}
                    />
                  )}

                  {/* TAB 6: CHECK RESULT / EXAM MARKS ENTRY */}
                  {activeTab === 'results' && (
                    <AdminResultsTab
                      students={dashboard.students}
                      publishedResults={dashboard.publishedResults}
                      onDbUpdated={(nextDb) => applyDbToDashboard(nextDb, false)}
                      onStatus={showStatus}
                    />
                  )}

                  {/* TAB 7: ONLINE MODEL TEST MCQ BUILDER */}
                  {activeTab === 'onlineModelTests' && (
                    <AdminModelTestTab
                      onlineModelTests={dashboard.onlineModelTests}
                      onDbUpdated={(nextDb) => applyDbToDashboard(nextDb, false)}
                      onStatus={showStatus}
                    />
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

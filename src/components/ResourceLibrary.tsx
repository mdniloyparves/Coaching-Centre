import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  KeyRound,
  LogOut,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  countResourceRules,
  ensureMinimumTenRules,
  LECTURE_RESOURCES,
  RESOURCE_CATEGORY_TABS,
  type LectureResource,
  type ResourceCategory,
} from '../constants/resourcesData';
import { DEMO_STUDENTS, type StudentProfile } from '../constants/studentPortalData';
import type { SecureWatermarkStamp } from '../types/coaching';
import { downloadResourcePdf } from '../utils/generateResourcePdf';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliNumber(value: number): string {
  return String(value)
    .split('')
    .map((ch) => BENGALI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export interface ResourceFocusRequest {
  category: 'all' | ResourceCategory;
  resourceId?: string;
  nonce: number;
}

interface ResourceLibraryProps {
  focusedRequest?: ResourceFocusRequest | null;
  resources?: LectureResource[];
  activeStudent?: StudentProfile | null;
  studentToken?: string | null;
  onStudentSessionChange?: (
    student: StudentProfile | null,
    token: string | null
  ) => void;
}

export default function ResourceLibrary({
  focusedRequest = null,
  resources = LECTURE_RESOURCES,
  activeStudent = null,
  studentToken = null,
  onStudentSessionChange,
}: ResourceLibraryProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ResourceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [previewResource, setPreviewResource] = useState<LectureResource | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedInfo, setDownloadedInfo] = useState<{
    id: string;
    code: string;
    studentName: string;
    rollNo: string;
  } | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // Student verification modal state for secure PDF watermarking
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [pendingDownloadResource, setPendingDownloadResource] =
    useState<LectureResource | null>(null);
  const [verifyStudentId, setVerifyStudentId] = useState('SECC-2026-101');
  const [verifyPin, setVerifyPin] = useState('6697');
  const [verifyError, setVerifyError] = useState('');
  const [verifyingStudent, setVerifyingStudent] = useState(false);

  useEffect(() => {
    if (!focusedRequest) {
      return;
    }
    setActiveCategory(focusedRequest.category);
    setSearchQuery('');
    setHighlightedId(focusedRequest.resourceId ?? null);
  }, [focusedRequest]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.classLevel.toLowerCase().includes(q) ||
        item.chapterTag.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, resources, searchQuery]);

  useEffect(() => {
    if (!previewResource && !verifyModalOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (verifyModalOpen) {
          setVerifyModalOpen(false);
          setPendingDownloadResource(null);
        } else {
          setPreviewResource(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewResource, verifyModalOpen]);

  const executeWatermarkedDownload = async (
    resource: LectureResource,
    token: string
  ) => {
    setDownloadError(null);
    setDownloadingId(resource.id);
    try {
      const stampRes = await fetch('/api/resources/watermark-stamp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resourceId: resource.id }),
      });

      const stampData = (await stampRes.json()) as {
        stamp?: SecureWatermarkStamp;
        error?: string;
      };

      if (stampRes.status === 401) {
        onStudentSessionChange?.(null, null);
        setPendingDownloadResource(resource);
        setVerifyModalOpen(true);
        setVerifyError(
          stampData.error ||
            'শিক্ষার্থী যাচাই সেশন মেয়াদোত্তীর্ণ হয়েছে। অনুগ্রহ করে পুনরায় আইডি ও পিন দিন।'
        );
        return;
      }

      if (!stampRes.ok || !stampData.stamp) {
        setDownloadError(
          stampData.error || 'সুরক্ষিত ওয়াটারমার্ক তৈরি করতে সমস্যা হয়েছে।'
        );
        return;
      }

      await downloadResourcePdf(resource, stampData.stamp);
      setDownloadedInfo({
        id: resource.id,
        code: stampData.stamp.verificationCode,
        studentName: stampData.stamp.studentName,
        rollNo: stampData.stamp.rollNo,
      });

      window.setTimeout(() => {
        setDownloadedInfo((current) =>
          current?.id === resource.id ? null : current
        );
      }, 4500);
    } catch {
      setDownloadError('PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownload = async (resource: LectureResource) => {
    if (downloadingId === resource.id) {
      return;
    }

    if (!activeStudent || !studentToken) {
      setPendingDownloadResource(resource);
      setVerifyError('');
      setVerifyModalOpen(true);
      return;
    }

    await executeWatermarkedDownload(resource, studentToken);
  };

  const handleVerifyStudent = async (
    studentIdToVerify: string,
    pinToVerify: string
  ) => {
    if (verifyingStudent) return;
    const cleanedId = studentIdToVerify.trim().toUpperCase();
    const cleanedPin = pinToVerify.trim();

    if (!cleanedId || !cleanedPin) {
      setVerifyError('অনুগ্রহ করে স্টুডেন্ট আইডি ও পিন নম্বর লিখুন।');
      return;
    }

    setVerifyingStudent(true);
    setVerifyError('');

    try {
      const response = await fetch('/api/student-portal/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: cleanedId, pin: cleanedPin }),
      });

      const data = (await response.json()) as {
        student?: StudentProfile;
        studentToken?: string;
        error?: string;
      };

      if (!response.ok || !data.student || !data.studentToken) {
        setVerifyError(
          data.error ||
            'সঠিক স্টুডেন্ট আইডি ও পিন দিন অথবা নিচের ডেমো প্রোফাইল নির্বাচন করুন।'
        );
        return;
      }

      onStudentSessionChange?.(data.student, data.studentToken);
      setVerifyModalOpen(false);

      const targetResource = pendingDownloadResource;
      setPendingDownloadResource(null);
      if (targetResource) {
        await executeWatermarkedDownload(targetResource, data.studentToken);
      }
    } catch {
      setVerifyError('সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setVerifyingStudent(false);
    }
  };

  const previewSections = useMemo(() => {
    if (!previewResource) return [];
    return ensureMinimumTenRules(
      previewResource.sections,
      previewResource.category
    );
  }, [previewResource]);

  return (
    <section id="resources" aria-labelledby="resources-heading">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Study Material · স্পেশাল লেকচার শিট
          </p>
          <h2
            id="resources-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            ডাউনলোডযোগ্য নোটস ও লেকচার শিট লাইব্রেরি
          </h2>
          <p className="mt-2 max-w-[680px] text-base text-[#F4F4F5]/70">
            HSC English ও ICT এবং ৬ষ্ঠ–১০ম শ্রেণির প্রতিটি অধ্যায়ের কমপক্ষে ১০টি অপরিহার্য নিয়ম ও
            বোর্ড পরীক্ষার টিপস—শিক্ষার্থীর নাম ও রোল নম্বরযুক্ত সুরক্ষিত ওয়াটারমার্কসহ PDF ডাউনলোড করুন।
          </p>
        </div>

        {/* Result Count Summary */}
        <p className="font-mono text-xs text-[#F4F4F5]/65 tabular-nums whitespace-nowrap shrink-0">
          মোট {toBengaliNumber(filteredResources.length)}টি শিট প্রদর্শিত হচ্ছে
        </p>
      </div>

      {/* Automated Secure Student Watermark Status Bar */}
      <div className="mt-6 flex flex-col justify-between gap-3 rounded-[6px] border border-[#F59E0B]/30 bg-gradient-to-r from-[#18181B] via-[#18181B] to-[#043628]/35 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B]/15 text-[#F59E0B]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          {activeStudent && studentToken ? (
            <div className="text-xs sm:text-sm">
              <span className="font-bold text-emerald-400">
                অটোমেটেড সুরক্ষিত ওয়াটারমার্ক সক্রিয়:
              </span>{' '}
              <span className="font-semibold text-[#F4F4F5]">
                {activeStudent.name}
              </span>{' '}
              <span className="font-mono text-xs text-[#F59E0B] tabular-nums">
                · রোল: {activeStudent.rollNo} · আইডি: {activeStudent.id}
              </span>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-[#F4F4F5]/80 sm:text-sm">
              প্রতিটি ডাউনলোডযোগ্য PDF শিটে শিক্ষার্থীর{' '}
              <span className="font-semibold text-[#F59E0B]">
                নাম, রোল নম্বর ও ভেরিফিকেশন কোড
              </span>{' '}
              স্বয়ংক্রিয়ভাবে ওয়াটারমার্ক হিসেবে যুক্ত হবে।
            </p>
          )}
        </div>

        {activeStudent && studentToken ? (
          <button
            type="button"
            onClick={() => onStudentSessionChange?.(null, null)}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 self-start rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3 py-1.5 font-mono text-xs font-semibold text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>শিক্ষার্থী পরিবর্তন</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPendingDownloadResource(null);
              setVerifyError('');
              setVerifyModalOpen(true);
            }}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 self-start rounded-[2px] bg-[#F59E0B] px-3.5 py-1.5 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 sm:self-auto whitespace-nowrap cursor-pointer"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>শিক্ষার্থী যাচাই করুন</span>
          </button>
        )}
      </div>

      {/* Category Filter & Search Controls */}
      <div className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label="বিষয় অনুযায়ী লেকচার শিট ফিল্টার করুন"
          className="flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
        >
          {RESOURCE_CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                aria-pressed={isActive}
                className={`min-h-[38px] rounded-[2px] px-3.5 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Search Input */}
        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F4F5]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="বিষয় বা অধ্যায় দিয়ে খুঁজুন..."
            aria-label="নোটস ও লেকচার শিট খুঁজুন"
            className="min-h-[44px] w-full rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] py-2 pr-9 pl-10 text-sm text-[#F4F4F5] placeholder-[#F4F4F5]/40 transition-colors focus:border-[#F59E0B] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="সার্চ মুছুন"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#F4F4F5]/60 hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {downloadedInfo && (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[4px] border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 sm:text-sm"
        >
          <span className="flex items-center gap-2 font-semibold">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              সুরক্ষিত ওয়াটারমার্কসহ PDF ডাউনলোড হয়েছে ({downloadedInfo.studentName} · রোল:{' '}
              {downloadedInfo.rollNo})
            </span>
          </span>
          <span className="font-mono text-xs text-[#F59E0B]">
            Verify Code: {downloadedInfo.code}
          </span>
        </div>
      )}

      {downloadError && (
        <div
          role="alert"
          className="mt-4 rounded-[4px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {downloadError}
        </div>
      )}

      {/* Lecture Sheets Grid */}
      {filteredResources.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredResources.map((item) => {
            const isDownloading = downloadingId === item.id;
            const isDownloaded = downloadedInfo?.id === item.id;
            const isHighlighted = highlightedId === item.id;
            const ruleCount = Math.max(10, countResourceRules(item));

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-[8px] border bg-[#18181B] p-6 transition-colors duration-150 sm:p-7 ${
                  isHighlighted
                    ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]/50'
                    : 'border-[#F4F4F5]/12 hover:border-[#F59E0B]/40'
                }`}
              >
                <div>
                  {/* Clean Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F59E0B]">
                    <span className="font-bold">{item.categoryLabel}</span>
                    <span aria-hidden="true" className="text-[#F4F4F5]/30">
                      ·
                    </span>
                    <span className="text-[#F4F4F5]/75">{item.classLevel}</span>
                    <span aria-hidden="true" className="text-[#F4F4F5]/30">
                      ·
                    </span>
                    <span className="text-emerald-400 tabular-nums">
                      {toBengaliNumber(ruleCount)}টি নিয়ম
                    </span>
                    {isHighlighted && (
                      <>
                        <span aria-hidden="true" className="text-[#F4F4F5]/30">
                          ·
                        </span>
                        <span className="font-bold text-emerald-400">
                          কুইজ থেকে প্রস্তাবিত
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 text-xl font-bold leading-snug text-[#F4F4F5]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#F59E0B]/90">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#F4F4F5]/75">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#F4F4F5]/10 pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#F4F4F5]/55">
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.chapterTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>Watermarked A4 PDF</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewResource(item)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3.5 py-2 font-mono text-xs font-bold text-[#F4F4F5] transition-colors duration-150 hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap shrink-0 sm:flex-initial cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>প্রিভিউ</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownload(item)}
                      className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] px-4 py-2 font-mono text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 sm:flex-initial ${
                        isDownloaded
                          ? 'bg-emerald-500 text-[#111113]'
                          : 'bg-[#F59E0B] text-[#111113] hover:opacity-90'
                      } ${isDownloading ? 'cursor-wait opacity-75' : 'cursor-pointer'}`}
                    >
                      {isDownloaded ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>ডাউনলোড সম্পন্ন</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isDownloading ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] px-6 py-12 text-center">
          <BookOpen
            className="mx-auto h-8 w-8 text-[#F59E0B]/70"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-lg font-bold text-[#F4F4F5]">
            কোনো লেকচার শিট পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-sm text-[#F4F4F5]/65">
            অন্য কোনো বিষয় নির্বাচন করুন অথবা সার্চ শব্দ পরিবর্তন করে দেখুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            সকল শিট দেখুন
          </button>
        </div>
      )}

      {/* Lecture Sheet Preview Modal */}
      {previewResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewResource(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F59E0B]">
                  <span className="font-bold">{previewResource.categoryLabel}</span>
                  <span aria-hidden="true" className="text-[#F4F4F5]/30">
                    ·
                  </span>
                  <span className="text-[#F4F4F5]/75">{previewResource.classLevel}</span>
                  <span aria-hidden="true" className="text-[#F4F4F5]/30">
                    ·
                  </span>
                  <span className="text-emerald-400">
                    {toBengaliNumber(
                      previewSections.reduce((sum, s) => sum + s.points.length, 0)
                    )}
                    টি অধ্যায়ভিত্তিক নিয়ম
                  </span>
                </div>
                <h3
                  id="resource-preview-title"
                  className="mt-2 text-xl font-bold text-[#F4F4F5]"
                >
                  {previewResource.title}
                </h3>
                <p className="mt-1 text-sm text-[#F4F4F5]/70">
                  {previewResource.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="প্রিভিউ বন্ধ করুন"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <p className="text-sm leading-relaxed text-[#F4F4F5]/80">
                {previewResource.summary}
              </p>

              {(() => {
                let ruleCounter = 0;
                return previewSections.map((section) => (
                  <div key={section.heading} className="space-y-3">
                    <h4 className="border-b border-[#F4F4F5]/10 pb-2 text-sm font-bold text-[#F59E0B]">
                      {section.heading}
                    </h4>
                    <ul className="space-y-2.5 text-sm leading-relaxed text-[#F4F4F5]/85">
                      {section.points.map((point) => {
                        ruleCounter += 1;
                        return (
                          <li key={point} className="flex items-start gap-2.5">
                            <span className="shrink-0 font-mono text-xs font-bold text-[#F59E0B] tabular-nums">
                              Rule {ruleCounter}:
                            </span>
                            <span>{point}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ));
              })()}

              <div className="rounded-[6px] border border-[#F59E0B]/35 bg-[#111113] p-4">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                  Teacher Exam Tip
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F4F5]/85">
                  {previewResource.examTip}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse justify-between gap-3 border-t border-[#F4F4F5]/12 bg-[#111113] px-6 py-4 sm:flex-row sm:items-center">
              <span className="font-mono text-[11px] text-[#F4F4F5]/60">
                {activeStudent
                  ? `ওয়াটারমার্ক: ${activeStudent.name} (রোল: ${activeStudent.rollNo})`
                  : 'ডাউনলোডে শিক্ষার্থী নাম ও রোল নম্বর যুক্ত হবে'}
              </span>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 px-4 py-2 font-mono text-xs font-bold text-[#F4F4F5]/80 transition-colors hover:border-[#F4F4F5]/40 hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
                >
                  বন্ধ করুন
                </button>
                <button
                  type="button"
                  disabled={downloadingId === previewResource.id}
                  onClick={() => handleDownload(previewResource)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {downloadingId === previewResource.id
                      ? 'PDF তৈরি হচ্ছে...'
                      : 'ওয়াটারমার্কসহ PDF ডাউনলোড'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Verification Modal for Automated Secure PDF Watermark */}
      {verifyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="watermark-verify-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => {
            setVerifyModalOpen(false);
            setPendingDownloadResource(null);
          }}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    Secure PDF Watermark
                  </p>
                  <h3
                    id="watermark-verify-title"
                    className="text-base font-bold text-[#F4F4F5]"
                  >
                    শিক্ষার্থীর নাম ও রোল নম্বর যাচাই করুন
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifyModalOpen(false);
                  setPendingDownloadResource(null);
                }}
                aria-label="বন্ধ করুন"
                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <p className="text-xs leading-relaxed text-[#F4F4F5]/75">
                {pendingDownloadResource ? (
                  <>
                    <span className="font-semibold text-[#F59E0B]">
                      {pendingDownloadResource.title}
                    </span>{' '}
                    শিটটিতে আপনার নাম ও রোল নম্বরযুক্ত সুরক্ষিত ওয়াটারমার্ক যুক্ত করতে নিচে আপনার
                    স্টুডেন্ট আইডি ও পিন দিন।
                  </>
                ) : (
                  'একবার শিক্ষার্থী যাচাই করলে লাইব্রেরির সকল PDF শিটে স্বয়ংক্রিয়ভাবে আপনার নাম ও রোল নম্বরের সুরক্ষিত ওয়াটারমার্ক যুক্ত হবে।'
                )}
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleVerifyStudent(verifyStudentId, verifyPin);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="wm-student-id"
                      className="mb-1 block text-xs font-semibold text-[#F4F4F5]"
                    >
                      স্টুডেন্ট আইডি (Student ID)
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      <input
                        id="wm-student-id"
                        type="text"
                        value={verifyStudentId}
                        onChange={(e) => {
                          setVerifyStudentId(e.target.value);
                          if (verifyError) setVerifyError('');
                        }}
                        placeholder="SECC-2026-101"
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-2.5 pr-3 pl-9 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="wm-student-pin"
                      className="mb-1 block text-xs font-semibold text-[#F4F4F5]"
                    >
                      পিন নম্বর (PIN)
                    </label>
                    <div className="relative">
                      <KeyRound
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      <input
                        id="wm-student-pin"
                        type="password"
                        inputMode="numeric"
                        value={verifyPin}
                        onChange={(e) => {
                          setVerifyPin(e.target.value);
                          if (verifyError) setVerifyError('');
                        }}
                        placeholder="৪ ডিজিটের পিন"
                        className="w-full rounded-[4px] border border-[#F4F4F5]/15 bg-[#111113] py-2.5 pr-3 pl-9 font-mono text-xs text-[#F4F4F5] focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {verifyError && (
                  <p className="flex items-start gap-2 rounded-[4px] border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{verifyError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={verifyingStudent}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {verifyingStudent
                      ? 'যাচাই হচ্ছে...'
                      : pendingDownloadResource
                        ? 'যাচাই করে ওয়াটারমার্কসহ PDF ডাউনলোড করুন'
                        : 'শিক্ষার্থী প্রোফাইল সক্রিয় করুন'}
                  </span>
                </button>
              </form>

              <div className="border-t border-[#F4F4F5]/10 pt-4">
                <p className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#F59E0B]">
                  অথবা এক ক্লিকে নমুনা শিক্ষার্থী দিয়ে পরীক্ষা করুন:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {DEMO_STUDENTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      disabled={verifyingStudent}
                      onClick={() => {
                        setVerifyStudentId(s.id);
                        setVerifyPin(s.pin);
                        handleVerifyStudent(s.id, s.pin);
                      }}
                      className="rounded-[4px] border border-[#F4F4F5]/12 bg-[#111113] px-3 py-2 text-left transition-colors hover:border-[#F59E0B] cursor-pointer"
                    >
                      <div className="truncate text-xs font-bold text-[#F4F4F5]">
                        {s.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#F59E0B] tabular-nums">
                        রোল: {s.rollNo} · {s.id}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

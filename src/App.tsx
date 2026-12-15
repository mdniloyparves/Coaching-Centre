import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import NoticeBoard from './components/NoticeBoard';
import Courses from './components/Courses';
import TuitionFees from './components/TuitionFees';
import Features from './components/Features';
import AchievementBanner from './components/AchievementBanner';
import BatchRosterSection from './components/BatchRosterSection';
import Testimonials from './components/Testimonials';
import PhotoGallery from './components/PhotoGallery';
import PracticeQuiz from './components/PracticeQuiz';
import ResourceLibrary, {
  type ResourceFocusRequest,
} from './components/ResourceLibrary';
import FaqSection from './components/FaqSection';
import AdmissionForm from './components/AdmissionForm';
import StudentPortal from './components/StudentPortal';
import Footer from './components/Footer';
import FloatingContact from './components/FloatingContact';
import LiveChatWidget from './components/LiveChatWidget';
import ScheduleModal, { type ScheduleTab } from './components/ScheduleModal';
import AdminPanelModal from './components/AdminPanelModal';
import { DEFAULT_TUITION_FEES } from './constants/feesData';
import { DEFAULT_NOTICES } from './constants/noticesData';
import { LECTURE_RESOURCES, type ResourceCategory } from './constants/resourcesData';
import { MODEL_TESTS } from './constants/scheduleData';
import {
  DEFAULT_BATCH_CAPACITY,
  INITIAL_STUDENTS,
  type StudentProfile,
} from './constants/studentPortalData';
import type { BatchOption, StudyModeOption } from './types/admission';
import type { PublicRosterEntry, PublicSiteData } from './types/coaching';
import {
  isValidNeonTheme,
  NEON_THEME_STORAGE_KEY,
  type NeonThemeId,
} from './types/theme';

function getInitialNeonTheme(): NeonThemeId {
  if (typeof window === 'undefined') return 'amber';
  try {
    const saved = window.localStorage.getItem(NEON_THEME_STORAGE_KEY);
    return isValidNeonTheme(saved) ? saved : 'amber';
  } catch {
    return 'amber';
  }
}

const DEFAULT_PUBLIC_ROSTER: PublicRosterEntry[] = INITIAL_STUDENTS.map((s) => ({
  id: s.id,
  rollNo: s.rollNo,
  name: s.name,
  batch: s.batch,
  studyMode: s.studyMode === 'Online Course' ? 'Online Course' : 'Offline Campus',
  batchTime: s.batchTime || 'বিকেলের ব্যাচ (বিকাল ৩:৩০ – ৫:৩০)',
  subjects: s.subjects,
}));

export default function App() {
  const [neonTheme, setNeonTheme] = useState<NeonThemeId>(getInitialNeonTheme);
  const [preselectedBatch, setPreselectedBatch] = useState<BatchOption | ''>('');
  const [preselectedStudyMode, setPreselectedStudyMode] =
    useState<StudyModeOption>('Offline Campus');
  const [selectionNonce, setSelectionNonce] = useState(0);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleTab, setScheduleTab] = useState<ScheduleTab>('routine');
  const [adminOpen, setAdminOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(null);
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [resourceFocusRequest, setResourceFocusRequest] =
    useState<ResourceFocusRequest | null>(null);
  const [siteData, setSiteData] = useState<PublicSiteData>({
    notices: DEFAULT_NOTICES,
    modelTests: MODEL_TESTS,
    resources: LECTURE_RESOURCES,
    tuitionFees: DEFAULT_TUITION_FEES,
    watermarkSettings: {
      customText: 'SPECIAL ENGLISH COACHING CENTRE',
      opacity: 0.11,
    },
    publicRoster: DEFAULT_PUBLIC_ROSTER,
    batchCapacity: DEFAULT_BATCH_CAPACITY,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/site-data')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicSiteData | null) => {
        if (!active || !data) return;
        setSiteData({
          notices: Array.isArray(data.notices) ? data.notices : DEFAULT_NOTICES,
          modelTests: Array.isArray(data.modelTests)
            ? data.modelTests
            : MODEL_TESTS,
          resources: Array.isArray(data.resources)
            ? data.resources
            : LECTURE_RESOURCES,
          tuitionFees: Array.isArray(data.tuitionFees)
            ? data.tuitionFees
            : DEFAULT_TUITION_FEES,
          watermarkSettings: data.watermarkSettings ?? {
            customText: 'SPECIAL ENGLISH COACHING CENTRE',
            opacity: 0.11,
          },
          publicRoster: Array.isArray(data.publicRoster)
            ? data.publicRoster
            : DEFAULT_PUBLIC_ROSTER,
          batchCapacity:
            typeof data.batchCapacity === 'number'
              ? data.batchCapacity
              : DEFAULT_BATCH_CAPACITY,
        });
      })
      .catch(() => {
        // Keep seeded defaults when offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent-theme', neonTheme);
    try {
      window.localStorage.setItem(NEON_THEME_STORAGE_KEY, neonTheme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [neonTheme]);

  const scrollToAdmission = (batch?: BatchOption, studyMode?: StudyModeOption) => {
    if (batch) {
      setPreselectedBatch(batch);
    }
    if (studyMode) {
      setPreselectedStudyMode(studyMode);
      setSelectionNonce((prev) => prev + 1);
    }
    const admissionEl = document.getElementById('admission');
    if (admissionEl) {
      admissionEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openScheduleModal = (tab: ScheduleTab) => {
    setScheduleTab(tab);
    setScheduleOpen(true);
  };

  const scrollToPortal = () => {
    const portalEl = document.getElementById('portal');
    if (portalEl) {
      portalEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToResources = (
    category: 'all' | ResourceCategory = 'all',
    resourceId?: string
  ) => {
    setResourceFocusRequest({
      category,
      resourceId,
      nonce: Date.now(),
    });
    const resourcesEl = document.getElementById('resources');
    if (resourcesEl) {
      resourcesEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#111113] text-[#F4F4F5]">
      {/* Fixed Ambient Neon Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute -top-36 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full blur-[120px] transition-colors duration-500"
          style={{
            background:
              'radial-gradient(circle, var(--neon-hero-wash) 0%, transparent 72%)',
          }}
        />
        <div
          className="absolute -bottom-44 right-[-10%] h-[420px] w-[540px] rounded-full blur-[130px] transition-colors duration-500"
          style={{
            background:
              'radial-gradient(circle, var(--neon-secondary-wash) 0%, transparent 72%)',
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col justify-between">
      <Navbar
        onEnrollClick={() => scrollToAdmission()}
        onPortalClick={scrollToPortal}
        neonTheme={neonTheme}
        onChangeNeonTheme={setNeonTheme}
      />

      <div className="motion-fade-in relative mx-auto mt-6 w-[calc(100%-2rem)] max-w-[1336px] overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-gradient-to-b from-[#18181B] to-[#111113] px-4 py-7 text-center shadow-lg sm:mt-8 sm:w-[calc(100%-4rem)] sm:px-8 sm:py-8">
        {/* Ambient Radial Backglow & Glowing Particle Field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="motion-glow absolute -top-16 left-1/2 h-56 w-[420px] -translate-x-1/2 rounded-full blur-2xl transition-colors duration-500"
            style={{
              background:
                'radial-gradient(circle, var(--neon-hero-wash) 0%, var(--neon-secondary-wash) 48%, transparent 75%)',
            }}
          />
          {[
            { top: '14%', left: '8%', size: 'h-1.5 w-1.5', tone: 'primary', cls: 'motion-particle-a', delay: '0s' },
            { top: '72%', left: '13%', size: 'h-1 w-1', tone: 'soft', cls: 'motion-particle-b', delay: '0.8s' },
            { top: '26%', left: '22%', size: 'h-1 w-1', tone: 'emerald', cls: 'motion-particle-a', delay: '1.6s' },
            { top: '80%', left: '29%', size: 'h-1.5 w-1.5', tone: 'primary', cls: 'motion-particle-b', delay: '0.4s' },
            { top: '16%', left: '38%', size: 'h-1 w-1', tone: 'soft', cls: 'motion-particle-a', delay: '2.1s' },
            { top: '12%', left: '58%', size: 'h-1.5 w-1.5', tone: 'primary', cls: 'motion-particle-b', delay: '1.1s' },
            { top: '78%', left: '66%', size: 'h-1 w-1', tone: 'emerald', cls: 'motion-particle-a', delay: '0.6s' },
            { top: '22%', left: '76%', size: 'h-1.5 w-1.5', tone: 'soft', cls: 'motion-particle-b', delay: '1.9s' },
            { top: '68%', left: '84%', size: 'h-1 w-1', tone: 'primary', cls: 'motion-particle-a', delay: '0.3s' },
            { top: '34%', left: '92%', size: 'h-1.5 w-1.5', tone: 'primary', cls: 'motion-particle-b', delay: '2.4s' },
            { top: '52%', left: '5%', size: 'h-1 w-1', tone: 'primary', cls: 'motion-particle-b', delay: '1.4s' },
            { top: '48%', left: '95%', size: 'h-1 w-1', tone: 'emerald', cls: 'motion-particle-a', delay: '2.7s' },
          ].map((p, idx) => (
            <span
              key={idx}
              style={{
                top: p.top,
                left: p.left,
                animationDelay: p.delay,
                backgroundColor:
                  p.tone === 'emerald'
                    ? '#34D399'
                    : p.tone === 'soft'
                      ? 'var(--neon-accent-soft)'
                      : 'var(--neon-accent)',
                boxShadow:
                  p.tone === 'emerald'
                    ? '0 0 10px 2px rgba(52, 211, 153, 0.7)'
                    : '0 0 12px 3px rgba(var(--neon-rgb), 0.72)',
              }}
              className={`absolute rounded-full ${p.size} ${p.cls}`}
            />
          ))}
        </div>

        <div className="relative flex flex-col items-center">
          <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
            {/* Left Side of Logo: Motion Graphics 100% Pass Guarantee Plaque */}
            <div
              style={{ animationDelay: '120ms' }}
              className="motion-fade-in justify-self-end"
            >
              <div className="motion-float relative overflow-hidden rounded-[6px] border border-[#F59E0B]/55 bg-gradient-to-br from-[#043628]/90 via-[#043628]/70 to-[#18181B] px-2.5 py-2 text-right shadow-lg sm:px-5 sm:py-3">
                {/* Sweeping Light Sheen */}
                <span
                  aria-hidden="true"
                  className="motion-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#F59E0B]/30 to-transparent"
                />
                <div className="relative flex flex-row-reverse items-center gap-2 sm:gap-3">
                  {/* Animated SVG Seal Ring */}
                  <div className="relative flex h-7 w-7 shrink-0 items-center justify-center sm:h-10 sm:w-10">
                    <svg
                      viewBox="0 0 40 40"
                      className="motion-orbit h-full w-full"
                      aria-hidden="true"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="17"
                        fill="none"
                        stroke="var(--neon-accent)"
                        strokeWidth="2"
                        strokeDasharray="16 6 8 6"
                        strokeLinecap="round"
                      />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="absolute h-3.5 w-3.5 text-[#F59E0B] sm:h-5 sm:w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>

                  <div>
                    <p className="font-sans text-xs font-extrabold leading-tight tracking-wide text-[#F59E0B] sm:text-lg">
                      ১০০% পাশের নিশ্চয়তা
                    </p>
                    <p className="hidden font-mono text-[11px] uppercase tracking-[0.1em] text-[#F4F4F5]/75 sm:block">
                      Guaranteed Board Success
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Center: Official Logo with Orbital Motion Graphic */}
            <div
              style={{ animationDelay: '60ms' }}
              className="motion-fade-in relative flex items-center justify-center justify-self-center p-1.5 sm:p-2"
            >
              <div
                aria-hidden="true"
                className="motion-glow pointer-events-none absolute inset-0 rounded-full bg-[#F59E0B]/25 blur-md"
              />
              <svg
                viewBox="0 0 132 132"
                className="motion-orbit pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="66"
                  cy="66"
                  r="63"
                  fill="none"
                  stroke="var(--neon-accent)"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="18 10 6 10"
                  strokeLinecap="round"
                />
              </svg>
              <img
                src="/assets/aistudio/Coaching.jpg_1_017033cf.jpeg"
                alt="Special English Coaching Centre Official Logo"
                className="relative h-16 w-16 shrink-0 rounded-2xl bg-[#043628] object-contain p-1 shadow-lg ring-2 ring-[#F59E0B]/70 sm:h-28 sm:w-28"
              />
            </div>

            {/* Right Side of Logo: Scholarship & Discount Plaque */}
            <div
              style={{ animationDelay: '180ms' }}
              className="motion-fade-in justify-self-start rounded-[6px] border border-[#F59E0B]/35 bg-[#043628]/70 px-2.5 py-2 text-left shadow-md sm:px-5 sm:py-3"
            >
              <p className="font-sans text-[11px] font-bold leading-snug text-[#F4F4F5] sm:text-base">
                গরিব ও মেধাবী শিক্ষার্থীরা পাবে বিশেষ ছাড়
              </p>
            </div>
          </div>

          <h2
            style={{ animationDelay: '240ms' }}
            className="motion-fade-in mt-4 inline-block rounded-[4px] border border-[#F59E0B]/40 bg-[#043628]/75 px-5 py-2 font-['Oswald'] text-2xl font-bold tracking-[0.05em] text-[#F4F4F5] shadow-sm sm:px-7 sm:text-3xl"
          >
            Special English Coaching Centre
          </h2>
          <p
            style={{ animationDelay: '320ms' }}
            className="motion-fade-in mt-2.5 font-sans text-lg font-bold tracking-wide text-[#F59E0B] sm:text-xl"
          >
            শিক্ষা, প্রগতি ও সাফল্য
          </p>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-16 px-4 pt-6 pb-12 sm:gap-24 sm:px-8 sm:pt-8 sm:pb-16">
        <Hero onApplyOnlineClick={() => scrollToAdmission()} />
        <NoticeBoard
          notices={siteData.notices}
          onOpenSchedule={openScheduleModal}
        />
        <Courses
          onSelectCourse={(batch, studyMode) => scrollToAdmission(batch, studyMode)}
          onOpenSchedule={openScheduleModal}
        />
        <AchievementBanner />
        <BatchRosterSection
          roster={siteData.publicRoster}
          batchCapacity={siteData.batchCapacity}
          onReserveSeat={(batch, studyMode) => scrollToAdmission(batch, studyMode)}
        />
        <TuitionFees
          feeTiers={siteData.tuitionFees}
          onInquiryClick={(batch) => scrollToAdmission(batch)}
        />
        <Features />
        <Testimonials />
        <PhotoGallery />
        <PracticeQuiz
          onEnrollClick={() => scrollToAdmission()}
          onOpenRecommendedSheet={scrollToResources}
        />
        <ResourceLibrary
          resources={siteData.resources}
          focusedRequest={resourceFocusRequest}
          activeStudent={activeStudent}
          studentToken={studentToken}
          onStudentSessionChange={(student, token) => {
            setActiveStudent(student);
            setStudentToken(token);
          }}
        />
        <FaqSection onEnrollClick={() => scrollToAdmission()} />
        <AdmissionForm
          preselectedBatch={preselectedBatch}
          preselectedStudyMode={preselectedStudyMode}
          selectionNonce={selectionNonce}
        />
        <StudentPortal
          activeStudent={activeStudent}
          onStudentSessionChange={(student, token) => {
            setActiveStudent(student);
            setStudentToken(token);
          }}
        />
      </main>

      <Footer onAdminClick={() => setAdminOpen(true)} />
      <LiveChatWidget
        onGoToAdmission={() => scrollToAdmission()}
        onOpenRoutine={() => openScheduleModal('routine')}
      />
      <FloatingContact />
      <ScheduleModal
        isOpen={scheduleOpen}
        initialTab={scheduleTab}
        modelTests={siteData.modelTests}
        onClose={() => setScheduleOpen(false)}
        onEnrollFromSchedule={(batch) => scrollToAdmission(batch)}
      />
      <AdminPanelModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        onSiteDataChange={(next) =>
          setSiteData((prev) => ({
            ...prev,
            ...next,
            publicRoster: next.publicRoster ?? prev.publicRoster,
            batchCapacity: next.batchCapacity ?? prev.batchCapacity,
          }))
        }
      />
      </div>
    </div>
  );
}

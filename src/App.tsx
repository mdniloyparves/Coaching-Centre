import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import NoticeBoard from './components/NoticeBoard';
import Courses from './components/Courses';
import TuitionFees from './components/TuitionFees';
import Features from './components/Features';
import AchievementBanner from './components/AchievementBanner';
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
import ScheduleModal, { type ScheduleTab } from './components/ScheduleModal';
import type { ResourceCategory } from './data/resourcesData';
import type { BatchOption } from './types/admission';

export default function App() {
  const [preselectedBatch, setPreselectedBatch] = useState<BatchOption | ''>('');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleTab, setScheduleTab] = useState<ScheduleTab>('routine');
  const [resourceFocusRequest, setResourceFocusRequest] =
    useState<ResourceFocusRequest | null>(null);

  const scrollToAdmission = (batch?: BatchOption) => {
    if (batch) {
      setPreselectedBatch(batch);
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
    <div className="flex min-h-screen flex-col justify-between bg-[#111113] text-[#F4F4F5]">
      <Navbar
        onEnrollClick={() => scrollToAdmission()}
        onPortalClick={scrollToPortal}
      />

      <div className="motion-fade-in relative mx-auto mt-6 w-[calc(100%-2rem)] max-w-[1336px] overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-gradient-to-b from-[#18181B] to-[#111113] px-4 py-7 text-center shadow-lg sm:mt-8 sm:w-[calc(100%-4rem)] sm:px-8 sm:py-8">
        {/* Ambient Radial Backglow & Glowing Particle Field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="motion-glow absolute -top-16 left-1/2 h-56 w-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18)_0%,rgba(4,54,40,0.22)_48%,transparent_75%)] blur-2xl" />
          {[
            { top: '14%', left: '8%', size: 'h-1.5 w-1.5', color: 'bg-[#F59E0B] shadow-[0_0_12px_3px_rgba(245,158,11,0.75)]', cls: 'motion-particle-a', delay: '0s' },
            { top: '72%', left: '13%', size: 'h-1 w-1', color: 'bg-[#FDE68A] shadow-[0_0_10px_2px_rgba(253,230,138,0.75)]', cls: 'motion-particle-b', delay: '0.8s' },
            { top: '26%', left: '22%', size: 'h-1 w-1', color: 'bg-[#34D399] shadow-[0_0_10px_2px_rgba(52,211,153,0.7)]', cls: 'motion-particle-a', delay: '1.6s' },
            { top: '80%', left: '29%', size: 'h-1.5 w-1.5', color: 'bg-[#F59E0B] shadow-[0_0_12px_3px_rgba(245,158,11,0.7)]', cls: 'motion-particle-b', delay: '0.4s' },
            { top: '16%', left: '38%', size: 'h-1 w-1', color: 'bg-[#FDE68A] shadow-[0_0_9px_2px_rgba(253,230,138,0.7)]', cls: 'motion-particle-a', delay: '2.1s' },
            { top: '12%', left: '58%', size: 'h-1.5 w-1.5', color: 'bg-[#F59E0B] shadow-[0_0_12px_3px_rgba(245,158,11,0.75)]', cls: 'motion-particle-b', delay: '1.1s' },
            { top: '78%', left: '66%', size: 'h-1 w-1', color: 'bg-[#34D399] shadow-[0_0_10px_2px_rgba(52,211,153,0.65)]', cls: 'motion-particle-a', delay: '0.6s' },
            { top: '22%', left: '76%', size: 'h-1.5 w-1.5', color: 'bg-[#FDE68A] shadow-[0_0_12px_3px_rgba(253,230,138,0.75)]', cls: 'motion-particle-b', delay: '1.9s' },
            { top: '68%', left: '84%', size: 'h-1 w-1', color: 'bg-[#F59E0B] shadow-[0_0_10px_2px_rgba(245,158,11,0.75)]', cls: 'motion-particle-a', delay: '0.3s' },
            { top: '34%', left: '92%', size: 'h-1.5 w-1.5', color: 'bg-[#F59E0B] shadow-[0_0_12px_3px_rgba(245,158,11,0.7)]', cls: 'motion-particle-b', delay: '2.4s' },
            { top: '52%', left: '5%', size: 'h-1 w-1', color: 'bg-[#F59E0B] shadow-[0_0_10px_2px_rgba(245,158,11,0.7)]', cls: 'motion-particle-b', delay: '1.4s' },
            { top: '48%', left: '95%', size: 'h-1 w-1', color: 'bg-[#34D399] shadow-[0_0_10px_2px_rgba(52,211,153,0.65)]', cls: 'motion-particle-a', delay: '2.7s' },
          ].map((p, idx) => (
            <span
              key={idx}
              style={{ top: p.top, left: p.left, animationDelay: p.delay }}
              className={`absolute rounded-full ${p.size} ${p.color} ${p.cls}`}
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
                        stroke="#F59E0B"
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
                  stroke="#F59E0B"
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
        <NoticeBoard onOpenSchedule={openScheduleModal} />
        <Courses
          onSelectCourse={(batch) => scrollToAdmission(batch)}
          onOpenSchedule={openScheduleModal}
        />
        <TuitionFees onInquiryClick={(batch) => scrollToAdmission(batch)} />
        <Features />
        <AchievementBanner />
        <Testimonials />
        <PhotoGallery />
        <PracticeQuiz
          onEnrollClick={() => scrollToAdmission()}
          onOpenRecommendedSheet={scrollToResources}
        />
        <ResourceLibrary focusedRequest={resourceFocusRequest} />
        <FaqSection onEnrollClick={() => scrollToAdmission()} />
        <AdmissionForm preselectedBatch={preselectedBatch} />
        <StudentPortal />
      </main>

      <Footer />
      <FloatingContact />
      <ScheduleModal
        isOpen={scheduleOpen}
        initialTab={scheduleTab}
        onClose={() => setScheduleOpen(false)}
        onEnrollFromSchedule={(batch) => scrollToAdmission(batch)}
      />
    </div>
  );
}

import { useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { NEON_THEMES, type NeonThemeId } from '../types/theme';

interface NavbarProps {
  onEnrollClick: () => void;
  onPortalClick: () => void;
  onStudentPageClick?: () => void;
  onNoticeBoardClick?: () => void;
  onNotesPageClick?: () => void;
  onGuardiansReviewClick?: () => void;
  onBoardQuestionsClick?: () => void;
  onModelTestClick?: () => void;
  onAdmissionPageClick?: () => void;
  onNavigateSection?: (href: string) => void;
  activePage?:
    | 'home'
    | 'student'
    | 'noticeBoard'
    | 'notes'
    | 'guardiansReview'
    | 'boardQuestions'
    | 'modelTest'
    | 'admission';
  neonTheme: NeonThemeId;
  onChangeNeonTheme: (theme: NeonThemeId) => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Student', href: '#student' },
  { label: 'Notice Board', href: '#notice-board' },
  { label: 'Notes & Lecture Sheet', href: '#notes-lecture-sheet' },
  { label: 'Guardians Review', href: '#guardians-review' },
  { label: 'Board Q&A', href: '#board-question-bank' },
  { label: 'Model Test', href: '#model-test' },
  { label: 'Check Result', href: '#check-result' },
  { label: 'Features', href: '#features' },
  { label: 'Admission', href: '#admission' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({
  onEnrollClick,
  onPortalClick,
  onStudentPageClick,
  onNoticeBoardClick,
  onNotesPageClick,
  onGuardiansReviewClick,
  onBoardQuestionsClick,
  onModelTestClick,
  onAdmissionPageClick,
  onNavigateSection,
  activePage = 'home',
  neonTheme,
  onChangeNeonTheme,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href === '#student' && onStudentPageClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onStudentPageClick();
      return;
    }
    if (href === '#notice-board' && onNoticeBoardClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onNoticeBoardClick();
      return;
    }
    if (href === '#notes-lecture-sheet' && onNotesPageClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onNotesPageClick();
      return;
    }
    if (href === '#guardians-review' && onGuardiansReviewClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onGuardiansReviewClick();
      return;
    }
    if (href === '#board-question-bank' && onBoardQuestionsClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onBoardQuestionsClick();
      return;
    }
    if (href === '#model-test' && onModelTestClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onModelTestClick();
      return;
    }
    if (href === '#admission' && onAdmissionPageClick) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onAdmissionPageClick();
      return;
    }
    if (onNavigateSection) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onNavigateSection(href);
      return;
    }
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F4F4F5]/12 bg-[#111113]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[70px] max-w-[1400px] items-center justify-between gap-3 px-4 py-2 sm:gap-5 sm:px-8">
        {/* Brand Title & Logo */}
        <a
          href="#home"
          onClick={(e) => handleNavLinkClick(e, '#home')}
          aria-label="Special English Coaching Centre — চতুর বাড়িয়া বাজার, শালিখা - মাগুরা। 01571236697"
          className="flex min-w-0 items-center gap-2.5 font-display text-sm font-bold tracking-[0.05em] text-[#F4F4F5] sm:shrink-0 sm:gap-3 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
        >
          <img
            src="/assets/aistudio/Coaching.jpg_1_017033cf.jpeg"
            alt="Special English Coaching Centre Logo"
            className="h-10 w-10 shrink-0 rounded-lg bg-[#043628] object-contain p-0.5 ring-1 ring-[#F59E0B]/50"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[20px] leading-tight text-[#1D4ED8] sm:text-[25px] sm:whitespace-nowrap">
              SPECIAL ENGLISH COACHING CENTRE
            </span>
            <p className="mt-0.5 font-sans text-[13px] font-medium leading-tight tracking-normal text-[#F4F4F5]/75 sm:text-[16px] sm:whitespace-nowrap">
              চতুর বাড়িয়া বাজার, শালিখা - মাগুরা।{' '}
              <span className="font-mono font-semibold text-[#F59E0B]">
                01571236697
              </span>
            </p>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden flex-wrap items-center justify-center gap-x-2.5 gap-y-1 xl:gap-x-3 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              (link.href === '#student' && activePage === 'student') ||
              (link.href === '#notice-board' && activePage === 'noticeBoard') ||
              (link.href === '#notes-lecture-sheet' && activePage === 'notes') ||
              (link.href === '#guardians-review' && activePage === 'guardiansReview') ||
              (link.href === '#board-question-bank' && activePage === 'boardQuestions') ||
              (link.href === '#model-test' && activePage === 'modelTest') ||
              (link.href === '#admission' && activePage === 'admission');
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavLinkClick(e, link.href)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-mono text-[11px] xl:text-xs uppercase tracking-[0.07em] transition-colors duration-150 hover:text-[#F59E0B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] ${
                  isActive ? 'font-bold text-[#F59E0B]' : 'text-[#F4F4F5]/70'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Actions + Ambient Neon Theme Picker */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Ambient neon accent color theme"
            className="hidden items-center gap-1 rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-1.5 py-1 sm:flex"
          >
            <Sparkles
              className="mr-0.5 hidden h-3.5 w-3.5 shrink-0 text-[#F59E0B] md:block"
              aria-hidden="true"
            />
            {NEON_THEMES.map((theme) => {
              const active = neonTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onChangeNeonTheme(theme.id)}
                  aria-pressed={active}
                  aria-label={`Ambient neon theme: ${theme.label}`}
                  title={theme.label}
                  className={`flex h-7 items-center gap-1.5 rounded-[2px] px-2 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F59E0B] ${
                    active
                      ? 'border border-[#F4F4F5]/40 bg-[#111113] text-[#F4F4F5]'
                      : 'border border-transparent text-[#F4F4F5]/60 hover:border-[#F4F4F5]/20 hover:bg-[#111113]/70 hover:text-[#F4F4F5]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-[2px] transition-transform duration-150"
                    style={{
                      backgroundColor: theme.swatchHex,
                      boxShadow: active
                        ? `0 0 10px 2px ${theme.glowRgba}`
                        : `0 0 4px 0px ${theme.glowRgba}`,
                      transform: active ? 'scale(1.12)' : 'scale(1)',
                    }}
                  />
                  <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.06em] 2xl:inline">
                    {theme.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onPortalClick}
            className="hidden min-h-[40px] items-center justify-center rounded-[2px] border border-[#F59E0B]/60 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B] transition-colors duration-150 hover:bg-[#F59E0B] hover:text-[#111113] whitespace-nowrap shrink-0 sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] cursor-pointer"
          >
            Student Portal
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#F4F4F5]/12 bg-[#18181B] px-4 py-4 lg:hidden"
        >
          <p className="mb-3 font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            শিক্ষা, প্রগতি ও সাফল্য
          </p>
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive =
                (link.href === '#student' && activePage === 'student') ||
                (link.href === '#notice-board' && activePage === 'noticeBoard') ||
                (link.href === '#notes-lecture-sheet' && activePage === 'notes') ||
                (link.href === '#guardians-review' && activePage === 'guardiansReview') ||
                (link.href === '#board-question-bank' && activePage === 'boardQuestions') ||
                (link.href === '#model-test' && activePage === 'modelTest') ||
                (link.href === '#admission' && activePage === 'admission');
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavLinkClick(e, link.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-[2px] px-3 font-mono text-xs uppercase tracking-[0.1em] transition-colors hover:bg-[#111113] hover:text-[#F59E0B] ${
                    isActive ? 'bg-[#111113] font-bold text-[#F59E0B]' : 'text-[#F4F4F5]/80'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Mobile Ambient Neon Theme Picker */}
          <div className="mt-3 border-t border-[#F4F4F5]/12 pt-3">
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#F4F4F5]/75">
                Ambient Neon Theme
              </span>
            </div>
            <div
              role="group"
              aria-label="Ambient neon accent color theme"
              className="grid grid-cols-3 gap-2"
            >
              {NEON_THEMES.map((theme) => {
                const active = neonTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeNeonTheme(theme.id)}
                    aria-pressed={active}
                    className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-[2px] border px-2 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.06em] transition-all cursor-pointer ${
                      active
                        ? 'border-[#F4F4F5]/45 bg-[#111113] text-[#F4F4F5]'
                        : 'border-[#F4F4F5]/12 bg-[#111113]/50 text-[#F4F4F5]/65 hover:border-[#F4F4F5]/25'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
                      style={{
                        backgroundColor: theme.swatchHex,
                        boxShadow: active
                          ? `0 0 10px 2px ${theme.glowRgba}`
                          : 'none',
                      }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-[#F4F4F5]/12 pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onPortalClick();
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] border border-[#F59E0B]/60 bg-[#111113] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
            >
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEnrollClick();
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F59E0B] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity hover:opacity-90 cursor-pointer"
            >
              ভর্তি চলছে (Enroll Now)
            </button>
          </div>
        </div>
      )}
    </header>
  );
}


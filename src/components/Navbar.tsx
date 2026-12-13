import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onEnrollClick: () => void;
  onPortalClick: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Features', href: '#features' },
  { label: 'Admission', href: '#admission' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onEnrollClick, onPortalClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileNavClick = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F4F4F5]/12 bg-[#111113]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[70px] max-w-[1400px] items-center justify-between gap-4 px-4 py-2 sm:gap-6 sm:px-8">
        {/* Brand Title & Logo */}
        <a
          href="#home"
          aria-label="Special English Coaching Centre — চতুর বাড়িয়া বাজার, শালিখা - মাগুরা। 01571236697"
          className="flex min-w-0 items-center gap-2.5 font-display text-sm font-bold tracking-[0.05em] text-[#F4F4F5] sm:shrink-0 sm:gap-3 sm:text-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
        >
          <img
            src="/assets/aistudio/Coaching.jpg_1_017033cf.jpeg"
            alt="Special English Coaching Centre Logo"
            className="h-10 w-10 shrink-0 rounded-lg bg-[#043628] object-contain p-0.5 ring-1 ring-[#F59E0B]/50"
          />
          <div className="flex min-w-0 flex-col">
            <span className="text-[25px] leading-tight text-[#1D4ED8] sm:whitespace-nowrap">
              SPECIAL ENGLISH COACHING CENTRE
            </span>
            <p className="mt-0.5 font-sans text-[16px] font-medium leading-tight tracking-normal text-[#F4F4F5]/75 sm:whitespace-nowrap">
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
          className="hidden items-center gap-8 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs uppercase tracking-[0.1em] text-[#F4F4F5]/70 transition-colors duration-150 hover:text-[#F59E0B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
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
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleMobileNavClick(link.href);
                }}
                className="flex min-h-[44px] items-center rounded-[2px] px-3 font-mono text-xs uppercase tracking-[0.1em] text-[#F4F4F5]/80 transition-colors hover:bg-[#111113] hover:text-[#F59E0B]"
              >
                {link.label}
              </a>
            ))}
          </nav>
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

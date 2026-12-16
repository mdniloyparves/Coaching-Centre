import { Lock } from 'lucide-react';

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Student', href: '#student' },
  { label: 'Notice Board', href: '#notice-board' },
  { label: 'Notes & Lecture Sheet', href: '#notes-lecture-sheet' },
  { label: 'Model Test', href: '#model-test' },
  { label: 'Guardians Review', href: '#guardians-review' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Features', href: '#features' },
  { label: 'Admission', href: '#admission' },
];

interface FooterProps {
  onAdminClick?: () => void;
  onNavigateSection?: (href: string) => void;
}

export default function Footer({ onAdminClick, onNavigateSection }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="mt-12 border-t border-[#F4F4F5]/12 bg-[#18181B] px-4 pt-14 pb-8 sm:px-8"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 border-b border-[#F4F4F5]/12 pb-12 md:grid-cols-12 md:gap-12">
        {/* Brand Info */}
        <div className="md:col-span-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/aistudio/Coaching.jpg_1_017033cf.jpeg"
              alt="Special English Coaching Centre Logo"
              className="h-12 w-12 shrink-0 rounded-xl bg-[#043628] object-contain p-0.5 ring-1 ring-[#F59E0B]/50"
            />
            <div>
              <h3 className="font-display text-xl font-bold tracking-wide text-[#F4F4F5]">
                SPECIAL ENGLISH COACHING CENTRE
              </h3>
              <p className="mt-0.5 font-mono text-xs text-[#F59E0B]">শিক্ষা, প্রগতি ও সাফল্য</p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3">
          <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Quick Links
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => {
                    if (onNavigateSection) {
                      e.preventDefault();
                      onNavigateSection(link.href);
                    }
                  }}
                  className="text-sm text-[#F4F4F5]/70 transition-colors hover:text-[#F59E0B]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div className="md:col-span-3">
          <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Contact Info
          </div>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            <li className="text-[#F4F4F5]/80">চতুর বাড়িয়া বাজার</li>
            <li>
              <a
                href="tel:01571236697"
                className="font-mono text-[#F59E0B] tabular-nums hover:underline"
              >
                01571236697
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/8801571236697"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F4F4F5]/80 transition-colors hover:text-[#F59E0B]"
              >
                WhatsApp: 01571236697
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-[1400px] flex-col justify-between gap-3 font-mono text-xs text-[#F4F4F5]/50 sm:flex-row sm:items-center">
        <p className="tabular-nums">
          &copy; {currentYear} Special English Coaching Centre. সর্বস্বত্ব সংরক্ষিত।
        </p>
        <div className="flex items-center gap-4">
          <p>চতুর বাড়িয়া বাজার · শিক্ষা, প্রগতি ও সাফল্য</p>
          {onAdminClick && (
            <>
              <span aria-hidden="true" className="text-[#F4F4F5]/20">
                ·
              </span>
              <button
                type="button"
                onClick={onAdminClick}
                className="inline-flex items-center gap-1 text-[#F4F4F5]/45 transition-colors hover:text-[#F59E0B] cursor-pointer"
              >
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}

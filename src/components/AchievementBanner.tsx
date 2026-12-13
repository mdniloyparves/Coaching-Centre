import { useEffect, useRef, useState } from 'react';
import { Award, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatConfig {
  id: string;
  label: string;
  target: number;
  suffix: string;
  title: string;
  context: string;
  icon: LucideIcon;
}

const ACHIEVEMENTS: StatConfig[] = [
  {
    id: 'pass-rate',
    label: 'Pass Rate',
    target: 100,
    suffix: '%',
    title: 'বোর্ড পরীক্ষায় পাশের হার',
    context: 'দুর্বল শিক্ষার্থীদের বিশেষ কেয়ার ও নিয়মিত মডেল টেস্টে সাফল্য',
    icon: ShieldCheck,
  },
  {
    id: 'gpa-5',
    label: 'Merit A+ / GPA-5',
    target: 145,
    suffix: '+',
    title: 'GPA-5 ও A+ প্রাপ্ত শিক্ষার্থী',
    context: 'HSC English, ICT এবং স্কুল পর্যায়ে ধারাবাহিক কৃতিত্ব',
    icon: Award,
  },
  {
    id: 'alumni',
    label: 'Successful Alumni',
    target: 850,
    suffix: '+',
    title: 'মোট সফল প্রাক্তন শিক্ষার্থী',
    context: 'চতুর বাড়িয়া বাজার ও পার্শ্ববর্তী শিক্ষাপ্রতিষ্ঠানের শিক্ষার্থী',
    icon: GraduationCap,
  },
  {
    id: 'batch-cap',
    label: 'Batch Care Limit',
    target: 20,
    suffix: ' জন',
    title: 'প্রতি ব্যাচে সর্বোচ্চ শিক্ষার্থী',
    context: 'ছোট ব্যাচে ব্যক্তিগত যত্ন ও সরাসরি খাতা মূল্যায়ন',
    icon: Users,
  },
];

const BENGALI_NUMERALS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliNumber(value: number): string {
  return String(Math.round(value))
    .split('')
    .map((digit) => BENGALI_NUMERALS[Number(digit)] ?? digit)
    .join('');
}

export default function AchievementBanner() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const [counts, setCounts] = useState<number[]>(() =>
    ACHIEVEMENTS.map((item) => item.target)
  );

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setCounts(ACHIEVEMENTS.map((item) => item.target));
      return;
    }

    // Reset to 0 before entering viewport so count-up animates cleanly on scroll
    setCounts(ACHIEVEMENTS.map(() => 0));

    let rafId = 0;

    const startAnimation = () => {
      if (hasAnimatedRef.current) {
        return;
      }
      hasAnimatedRef.current = true;

      const durationMs = 1300;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        setCounts(ACHIEVEMENTS.map((item) => Math.round(item.target * eased)));

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="achievements"
      aria-labelledby="achievements-heading"
      className="overflow-hidden rounded-[12px] border border-[#F59E0B]/35 bg-[#18181B]"
    >
      <div className="border-b border-[#F4F4F5]/12 bg-[#111113]/70 px-6 py-5 sm:px-10 sm:py-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              Proven Track Record · সাফল্যের পরিসংখ্যান
            </p>
            <h2
              id="achievements-heading"
              className="mt-1 font-sans text-xl font-bold text-[#F4F4F5] sm:text-2xl"
            >
              সংখ্যায় আমাদের একাডেমিক সাফল্য ও অর্জন
            </h2>
          </div>
          <p className="font-mono text-xs text-[#F4F4F5]/60">
            চতুর বাড়িয়া বাজার · নিয়মিত ফলাফল
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[#F4F4F5]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {ACHIEVEMENTS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between p-6 sm:border-b sm:border-[#F4F4F5]/12 sm:p-8 lg:border-b-0 odd:sm:border-r odd:sm:border-[#F4F4F5]/12 lg:odd:border-r-0"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    {item.label}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 text-[#F59E0B]/80" aria-hidden="true" />
                </div>

                <div className="mt-4 font-display text-4xl font-bold tracking-tight text-[#F59E0B] tabular-nums sm:text-5xl">
                  {toBengaliNumber(counts[idx])}
                  <span>{item.suffix}</span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#F4F4F5]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#F4F4F5]/65 sm:text-sm">
                  {item.context}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

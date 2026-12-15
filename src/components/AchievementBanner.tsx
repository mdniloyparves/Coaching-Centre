import { useEffect, useRef, useState } from 'react';
import { Award, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface MilestoneCounter {
  id: string;
  label: string;
  target: number;
  suffix: string;
  barRatio: number;
  title: string;
  context: string;
  icon: LucideIcon;
}

const MILESTONE_COUNTERS: MilestoneCounter[] = [
  {
    id: 'successful-students',
    label: 'Total Successful Students',
    target: 1250,
    suffix: '+',
    barRatio: 0.94,
    title: 'মোট সফল শিক্ষার্থী',
    context: 'HSC, SSC ও স্কুল পর্যায়ে নিয়মিত ব্যাচে উত্তীর্ণ ও কৃতকার্য শিক্ষার্থী',
    icon: GraduationCap,
  },
  {
    id: 'board-pass-rate',
    label: 'Board Exam Pass Rate',
    target: 100,
    suffix: '%',
    barRatio: 1,
    title: 'বোর্ড পরীক্ষায় পাশের হার',
    context: 'দুর্বল শিক্ষার্থীদের বিশেষ কেয়ার ও সাপ্তাহিক মডেল টেস্টে শতভাগ সাফল্য',
    icon: ShieldCheck,
  },
  {
    id: 'expert-faculty',
    label: 'Expert Coaching Faculty',
    target: 12,
    suffix: '+ জন',
    barRatio: 0.86,
    title: 'অভিজ্ঞ শিক্ষকমণ্ডলী',
    context: 'English, ICT ও সাধারণ বিষয়ের দক্ষ, নিবেদিত ও বোর্ড-অভিজ্ঞ মেন্টর',
    icon: Users,
  },
  {
    id: 'gpa-5-achievers',
    label: 'GPA-5 & A+ Achievers',
    target: 240,
    suffix: '+',
    barRatio: 0.9,
    title: 'GPA-5 ও A+ প্রাপ্ত শিক্ষার্থী',
    context: 'HSC English, ICT এবং স্কুল বোর্ড ও বার্ষিক পরীক্ষায় শীর্ষ গ্রেড অর্জন',
    icon: Award,
  },
];

const BENGALI_NUMERALS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliNumber(value: number): string {
  const formatted = Math.round(value).toLocaleString('en-US');
  return formatted
    .split('')
    .map((ch) => {
      if (ch >= '0' && ch <= '9') {
        return BENGALI_NUMERALS[Number(ch)] ?? ch;
      }
      return ch;
    })
    .join('');
}

export default function AchievementBanner() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const [counts, setCounts] = useState<number[]>(() =>
    MILESTONE_COUNTERS.map((item) => item.target)
  );
  const [progressRatio, setProgressRatio] = useState<number>(1);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setCounts(MILESTONE_COUNTERS.map((item) => item.target));
      setProgressRatio(1);
      return;
    }

    setCounts(MILESTONE_COUNTERS.map(() => 0));
    setProgressRatio(0);

    let rafId = 0;

    const startAnimation = () => {
      if (hasAnimatedRef.current) {
        return;
      }
      hasAnimatedRef.current = true;

      const durationMs = 1500;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const rawProgress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - rawProgress, 3);

        setCounts(
          MILESTONE_COUNTERS.map((item) => Math.round(item.target * eased))
        );
        setProgressRatio(eased);

        if (rawProgress < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      startAnimation();
      return () => {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
        }
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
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
      className="relative overflow-hidden rounded-[12px] border border-[#F59E0B]/40 bg-[#18181B]"
    >
      {/* Subtle Ambient Neon Wash along Top Banner Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-[520px] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500"
        style={{
          background:
            'radial-gradient(circle, var(--neon-hero-wash) 0%, transparent 72%)',
        }}
      />

      <div className="relative border-b border-[#F4F4F5]/12 bg-[#111113]/75 px-6 py-5 sm:px-10 sm:py-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              Academic Milestones · সাফল্যের পরিসংখ্যান
            </p>
            <h2
              id="achievements-heading"
              className="mt-1 font-sans text-xl font-bold text-[#F4F4F5] sm:text-2xl"
              style={{ textWrap: 'balance' }}
            >
              সংখ্যায় আমাদের একাডেমিক সাফল্য, দক্ষ শিক্ষক ও বোর্ড অর্জন
            </h2>
          </div>
          <p className="font-mono text-xs text-[#F4F4F5]/65">
            চতুর বাড়িয়া বাজার · শালিখা - মাগুরা · ধারাবাহিক সাফল্য
          </p>
        </div>
      </div>

      <div className="relative grid grid-cols-1 divide-y divide-[#F4F4F5]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {MILESTONE_COUNTERS.map((item, idx) => {
          const Icon = item.icon;
          const barScale = Math.max(0, Math.min(1, progressRatio * item.barRatio));

          return (
            <div
              key={item.id}
              className="group flex flex-col justify-between p-6 transition-colors duration-200 hover:bg-[#111113]/45 sm:border-b sm:border-[#F4F4F5]/12 sm:p-8 lg:border-b-0 odd:sm:border-r odd:sm:border-[#F4F4F5]/12 lg:odd:border-r-0"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    {item.label}
                  </span>
                  <Icon
                    className="h-4 w-4 shrink-0 text-[#F59E0B]/80 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </div>

                <div className="mt-4 font-display text-4xl font-bold tracking-tight text-[#F59E0B] tabular-nums sm:text-5xl">
                  {toBengaliNumber(counts[idx])}
                  <span>{item.suffix}</span>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-4 h-1 w-full overflow-hidden rounded-[2px] bg-[#111113]"
                >
                  <div
                    className="h-full origin-left bg-[#F59E0B]"
                    style={{ transform: `scaleX(${barScale})` }}
                  />
                </div>

                <h3 className="mt-4 text-base font-bold text-[#F4F4F5]">
                  {item.title}
                </h3>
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

import { Megaphone } from 'lucide-react';
import HeroIntroPlayer from './HeroIntroPlayer';

interface HeroProps {
  onApplyOnlineClick: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_coaching_classroom_1797168694063.jpg';
const HERO_LOGO_PATH = '/assets/aistudio/Coaching.jpg_1_017033cf.jpeg';

const HERO_STATS = [
  { label: 'Capacity', value: '২০ জন', desc: 'প্রতি ব্যাচে সর্বোচ্চ শিক্ষার্থী' },
  { label: 'Schedule', value: '১লা জানু', desc: 'নতুন ব্যাচের ক্লাস শুরু' },
  { label: 'Guarantee', value: '১০০%', desc: 'পাশের নিশ্চয়তা ও নিবিড় কেয়ার' },
  { label: 'Programs', value: '৬ষ্ঠ-HSC', desc: 'স্কুল ও কলেজ প্রস্তুতি' },
];

export default function Hero({ onApplyOnlineClick }: HeroProps) {
  return (
    <section id="home">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Left Content */}
        <div className="lg:col-span-7">
          <div className="font-[system-ui] text-[16.4px] font-bold tracking-[0.04em] text-[#F59E0B]">
            ১০০% পাশের নিশ্চয়তা
          </div>

          <h1
            className="mt-4 mb-6 max-w-[680px] font-sans text-[clamp(1.85rem,3.2vw,3rem)] font-bold leading-[1.22] tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            HSC 1st Year &amp; 2nd Year এর{' '}
            <span className="text-[#F59E0B]">ICT এবং English</span> এবং ৬ষ্ঠ থেকে ১০ম শ্রেণি
            পর্যন্ত সকল বিষয়ে সেরা প্রস্তুতি।
          </h1>

          {/* Announcement Highlight Box */}
          <div className="mt-8 flex items-start gap-4 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-5">
            <Megaphone
              className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]"
              aria-hidden="true"
            />
            <p className="text-[0.95rem] leading-relaxed text-[#F4F4F5]/90">
              📢 ১লা জানুয়ারী থেকে নতুন ব্যাচের ক্লাস শুরু! প্রতি ব্যাচে সর্বোচ্চ{' '}
              <strong className="font-bold text-[#F59E0B] tabular-nums">20</strong> জন শিক্ষার্থী
              নেওয়া হবে।
            </p>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onApplyOnlineClick}
              className="inline-flex min-h-[46px] items-center justify-center rounded-[2px] bg-[#F59E0B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#111113] transition-opacity duration-150 hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>অনলাইনে ভর্তি হন (Apply Online)</span>
            </button>

            <a
              href="tel:01571236697"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 bg-transparent px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#F4F4F5] transition-colors duration-150 hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap shrink-0"
            >
              <span className="tabular-nums">কল করুন: 01571236697</span>
            </a>
          </div>
        </div>

        {/* Right Intro Video & Voice Card (Saved right here in #home) */}
        <div className="lg:col-span-5">
          <HeroIntroPlayer
            imageSrc={HERO_IMAGE_PATH}
            logoSrc={HERO_LOGO_PATH}
          />
        </div>
      </div>

      {/* 4-Column Stats Row */}
      <div className="mt-14 grid grid-cols-2 gap-6 border-t border-[#F4F4F5]/12 pt-10 sm:mt-16 sm:pt-12 lg:grid-cols-4">
        {HERO_STATS.map((stat) => (
          <div key={stat.label}>
            <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              {stat.label}
            </div>
            <div className="mt-2 font-display text-3xl font-bold leading-none text-[#F59E0B] tabular-nums sm:text-[2.5rem]">
              {stat.value}
            </div>
            <div className="mt-2 text-sm text-[#F4F4F5]/60">{stat.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

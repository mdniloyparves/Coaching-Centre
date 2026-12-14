import GlowCard from './GlowCard';

const FEATURES = [
  {
    code: '01 / Capacity',
    title: 'সীমিত আসন',
    description: '১ ব্যাচে সর্বোচ্চ 20 জন নেওয়া হয় - ব্যক্তিগত যত্নের শতভাগ নিশ্চয়তা।',
    tone: 'amber' as const,
  },
  {
    code: '02 / Assurance',
    title: '১০০% পাশের নিশ্চয়তা',
    description: 'দুর্বল শিক্ষার্থীদের জন্য বিশেষ কেয়ার ও নিবিড় তত্ত্বাবধান ব্যবস্থা।',
    tone: 'emerald' as const,
  },
  {
    code: '03 / Materials',
    title: 'স্পেশাল শিট ও মডেল টেস্ট',
    description: 'বোর্ড পরীক্ষার অনুরূপ নিয়মিত পরীক্ষা ও সহজবোধ্য নোটপত্র সরবরাহ।',
    tone: 'amber' as const,
  },
  {
    code: '04 / Focus',
    title: 'ইংরেজি ও গণিতে বিশেষ গুরুত্ব',
    description: 'বেসিক থেকে অ্যাডভান্সড লেভেল পর্যন্ত ধাপে ধাপে দক্ষ করে তোলা।',
    tone: 'emerald' as const,
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="rounded-[12px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-12 lg:p-16"
    >
      <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
        Advantages · 03
      </div>
      <h2 className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]">
        কেন আমাদের বেছে নেবেন
      </h2>
      <p className="mt-2 max-w-[600px] text-base text-[#F4F4F5]/70">
        প্রতিটি শিক্ষার্থীর ফলাফলে স্পষ্ট পরিবর্তন ও আত্মবিশ্বাস অর্জনে আমাদের সুনির্দিষ্ট পদক্ষেপসমূহ।
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 sm:gap-7">
        {FEATURES.map((feature, index) => (
          <GlowCard
            key={feature.code}
            floatDelayMs={index * -1350}
            accentTone={feature.tone}
            cardClassName="bg-[#111113]/75 p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] transition-colors duration-200 ${
                    feature.tone === 'emerald'
                      ? 'text-emerald-400 group-hover:text-emerald-300'
                      : 'text-[#F59E0B] group-hover:text-[#FBBF24]'
                  }`}
                >
                  {feature.code}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-6 rounded-full transition-all duration-200 group-hover:w-10 ${
                    feature.tone === 'emerald'
                      ? 'bg-emerald-400/35 group-hover:bg-emerald-400'
                      : 'bg-[#F59E0B]/35 group-hover:bg-[#F59E0B]'
                  }`}
                />
              </div>

              <h3 className="mt-3 text-xl font-bold text-[#F4F4F5] transition-colors duration-200 group-hover:text-white">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#F4F4F5]/70 transition-colors duration-200 group-hover:text-[#F4F4F5]/85">
                {feature.description}
              </p>
            </div>
          </GlowCard>
        ))}
      </div>
    </section>
  );
}

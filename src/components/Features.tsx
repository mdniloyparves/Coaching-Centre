const FEATURES = [
  {
    code: '01 / Capacity',
    title: 'সীমিত আসন',
    description: '১ ব্যাচে সর্বোচ্চ 20 জন নেওয়া হয় - ব্যক্তিগত যত্নের শতভাগ নিশ্চয়তা।',
  },
  {
    code: '02 / Assurance',
    title: '১০০% পাশের নিশ্চয়তা',
    description: 'দুর্বল শিক্ষার্থীদের জন্য বিশেষ কেয়ার ও নিবিড় তত্ত্বাবধান ব্যবস্থা।',
  },
  {
    code: '03 / Materials',
    title: 'স্পেশাল শিট ও মডেল টেস্ট',
    description: 'বোর্ড পরীক্ষার অনুরূপ নিয়মিত পরীক্ষা ও সহজবোধ্য নোটপত্র সরবরাহ।',
  },
  {
    code: '04 / Focus',
    title: 'ইংরেজি ও গণিতে বিশেষ গুরুত্ব',
    description: 'বেসিক থেকে অ্যাডভান্সড লেভেল পর্যন্ত ধাপে ধাপে দক্ষ করে তোলা।',
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="rounded-[12px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 sm:p-12 lg:p-16"
    >
      <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
        Advantages // [03]
      </div>
      <h2 className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]">
        কেন আমাদের বেছে নেবেন
      </h2>
      <p className="mt-2 max-w-[600px] text-base text-[#F4F4F5]/70">
        প্রতিটি শিক্ষার্থীর ফলাফলে স্পষ্ট পরিবর্তন ও আত্মবিশ্বাস অর্জনে আমাদের সুনির্দিষ্ট পদক্ষেপসমূহ।
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 sm:mt-12 sm:grid-cols-2 sm:gap-12">
        {FEATURES.map((feature) => (
          <div
            key={feature.code}
            className="border-l-2 border-[#F59E0B] pl-5 sm:pl-6"
          >
            <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
              {feature.code}
            </div>
            <h3 className="mt-2 text-xl font-bold text-[#F4F4F5]">
              {feature.title}
            </h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-[#F4F4F5]/70">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

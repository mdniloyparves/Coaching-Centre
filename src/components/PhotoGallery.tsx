import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';

type GalleryCategory = 'all' | 'classroom' | 'premises' | 'awards';

interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  title: string;
  caption: string;
  src: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'study-materials',
    category: 'premises',
    categoryLabel: 'কোচিং প্রাঙ্গণ',
    title: 'স্পেশাল লেকচার শিট ও নোটবুক',
    caption:
      'HSC English ও ICT সহ সকল বিষয়ের সহজবোধ্য প্রিন্টেড শিট ও অধ্যায়ভিত্তিক নোট সংগ্রহ।',
    src: '/src/assets/images/hsc_study_materials_1797168693749.jpg',
  },
  {
    id: 'model-test-hall',
    category: 'classroom',
    categoryLabel: 'শ্রেণিকক্ষের কার্যক্রম',
    title: 'সাপ্তাহিক মডেল টেস্ট পরীক্ষা',
    caption:
      'বোর্ড পরীক্ষার পরিবেশে নিয়মিত লিখিত ও বহুনির্বাচনি মূল্যায়ন পরীক্ষা এবং দ্রুত খাতা মূল্যায়ন।',
    src: '/src/assets/images/gallery_model_test_hall_1797174317833.jpg',
  },
];

const CATEGORY_TABS: { key: GalleryCategory; label: string }[] = [
  { key: 'all', label: 'সব ছবি (২)' },
  { key: 'classroom', label: 'শ্রেণিকক্ষ' },
  { key: 'premises', label: 'কোচিং প্রাঙ্গণ' },
];

export default function PhotoGallery() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxId, setLightboxId] = useState<string | null>(null);

  const visibleItems =
    activeCategory === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const activeLightboxIndex = lightboxId
    ? visibleItems.findIndex((item) => item.id === lightboxId)
    : -1;
  const activeLightboxItem =
    activeLightboxIndex >= 0 ? visibleItems[activeLightboxIndex] : null;

  useEffect(() => {
    if (!activeLightboxItem) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (activeLightboxIndex + 1) % visibleItems.length;
        setLightboxId(visibleItems[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx =
          (activeLightboxIndex - 1 + visibleItems.length) % visibleItems.length;
        setLightboxId(visibleItems[prevIdx].id);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeLightboxItem, activeLightboxIndex, visibleItems]);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="gallery" aria-labelledby="gallery-heading">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Campus &amp; Moments · গ্যালারি
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            শ্রেণিকক্ষ, কোচিং প্রাঙ্গণ ও পুরস্কার বিতরণী অনুষ্ঠান
          </h2>
          <p className="mt-2 max-w-[640px] text-base text-[#F4F4F5]/70">
            আমাদের নিয়মিত পাঠদান, মডেল টেস্ট পরিবেশ এবং কৃতি শিক্ষার্থীদের সম্মাননা অনুষ্ঠানের
            কিছু মুহূর্ত।
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="গ্যালারি বিভাগ নির্বাচন করুন"
          className="inline-flex flex-wrap items-center gap-1 self-start rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1 sm:self-auto"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveCategory(tab.key);
                  setLightboxId(null);
                }}
                aria-pressed={isActive}
                className={`min-h-[36px] rounded-[2px] px-3 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#F59E0B] text-[#111113]'
                    : 'text-[#F4F4F5]/75 hover:text-[#F4F4F5]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Photo Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const isFailed = Boolean(failedImages[item.id]);

          return (
            <article
              key={item.id}
              className="group overflow-hidden rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] transition-colors duration-150 hover:border-[#F59E0B]/60"
            >
              <button
                type="button"
                onClick={() => setLightboxId(item.id)}
                aria-label={`${item.title} বড় করে দেখুন`}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#111113] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                {!isFailed ? (
                  <img
                    src={item.src}
                    alt={`${item.categoryLabel} — ${item.title}`}
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(item.id)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#18181B] to-[#111113] p-6 text-center">
                    <Camera className="mb-2 h-8 w-8 text-[#F59E0B]" aria-hidden="true" />
                    <span className="text-sm font-semibold text-[#F4F4F5]">{item.title}</span>
                  </div>
                )}

                {/* Contrast Scrim & Expand Icon */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111113]/90 via-[#111113]/25 to-transparent" />

                <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/20 bg-[#111113]/75 text-[#F4F4F5] opacity-85 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                    {item.categoryLabel}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-[#F4F4F5]">{item.title}</h3>
                </div>
              </button>

              <div className="border-t border-[#F4F4F5]/10 px-4 py-3.5">
                <p className="text-sm leading-relaxed text-[#F4F4F5]/75">{item.caption}</p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxId(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            className="w-full max-w-4xl overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] px-5 py-3.5">
              <div className="min-w-0">
                <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
                  {activeLightboxItem.categoryLabel}
                </span>
                <h3
                  id="gallery-lightbox-title"
                  className="truncate text-base font-bold text-[#F4F4F5] sm:text-lg"
                >
                  {activeLightboxItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="ছবি বন্ধ করুন"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] max-h-[65vh] w-full bg-[#111113]">
              {!failedImages[activeLightboxItem.id] ? (
                <img
                  src={activeLightboxItem.src}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  onError={() => handleImageError(activeLightboxItem.id)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <Camera className="mb-3 h-10 w-10 text-[#F59E0B]" aria-hidden="true" />
                  <p className="text-base font-bold text-[#F4F4F5]">
                    {activeLightboxItem.title}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-[#F4F4F5]/12 bg-[#111113] px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm leading-relaxed text-[#F4F4F5]/80">
                {activeLightboxItem.caption}
              </p>

              <div className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs text-[#F4F4F5]/55 tabular-nums">
                  {activeLightboxIndex + 1} / {visibleItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx =
                      (activeLightboxIndex - 1 + visibleItems.length) % visibleItems.length;
                    setLightboxId(visibleItems[prevIdx].id);
                  }}
                  aria-label="পূর্ববর্তী ছবি"
                  className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (activeLightboxIndex + 1) % visibleItems.length;
                    setLightboxId(visibleItems[nextIdx].id);
                  }}
                  aria-label="পরবর্তী ছবি"
                  className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

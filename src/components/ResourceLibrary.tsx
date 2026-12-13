import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  Eye,
  FileText,
  Search,
  X,
} from 'lucide-react';
import {
  LECTURE_RESOURCES,
  RESOURCE_CATEGORY_TABS,
  type LectureResource,
  type ResourceCategory,
} from '../data/resourcesData';
import { downloadResourcePdf } from '../utils/generateResourcePdf';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBengaliNumber(value: number): string {
  return String(value)
    .split('')
    .map((ch) => BENGALI_DIGITS[Number(ch)] ?? ch)
    .join('');
}

export interface ResourceFocusRequest {
  category: 'all' | ResourceCategory;
  resourceId?: string;
  nonce: number;
}

interface ResourceLibraryProps {
  focusedRequest?: ResourceFocusRequest | null;
}

export default function ResourceLibrary({
  focusedRequest = null,
}: ResourceLibraryProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | ResourceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [previewResource, setPreviewResource] = useState<LectureResource | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (!focusedRequest) {
      return;
    }
    setActiveCategory(focusedRequest.category);
    setSearchQuery('');
    setHighlightedId(focusedRequest.resourceId ?? null);
  }, [focusedRequest]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LECTURE_RESOURCES.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      if (!matchesCategory) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.classLevel.toLowerCase().includes(q) ||
        item.chapterTag.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    if (!previewResource) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewResource(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewResource]);

  const handleDownload = async (resource: LectureResource) => {
    if (downloadingId === resource.id) {
      return;
    }
    setDownloadError(null);
    setDownloadingId(resource.id);
    try {
      await downloadResourcePdf(resource);
      setDownloadedId(resource.id);
      window.setTimeout(() => {
        setDownloadedId((current) => (current === resource.id ? null : current));
      }, 2600);
    } catch {
      setDownloadError('PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section id="resources" aria-labelledby="resources-heading">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            Study Material · স্পেশাল লেকচার শিট
          </p>
          <h2
            id="resources-heading"
            className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
            style={{ textWrap: 'balance' }}
          >
            ডাউনলোডযোগ্য নোটস ও লেকচার শিট লাইব্রেরি
          </h2>
          <p className="mt-2 max-w-[660px] text-base text-[#F4F4F5]/70">
            HSC English ও ICT এবং ৬ষ্ঠ–১০ম শ্রেণির শিক্ষার্থীদের নিয়মিত চর্চার জন্য
            অধ্যায়ভিত্তিক সংক্ষিপ্ত লেকচার শিট ও বোর্ড পরীক্ষার টিপস PDF আকারে ডাউনলোড করুন।
          </p>
        </div>

        {/* Result Count Summary */}
        <p className="font-mono text-xs text-[#F4F4F5]/65 tabular-nums whitespace-nowrap shrink-0">
          মোট {toBengaliNumber(filteredResources.length)}টি শিট প্রদর্শিত হচ্ছে
        </p>
      </div>

      {/* Category Filter & Search Controls */}
      <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="group"
          aria-label="বিষয় অনুযায়ী লেকচার শিট ফিল্টার করুন"
          className="flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] p-1"
        >
          {RESOURCE_CATEGORY_TABS.map((tab) => {
            const isActive = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                aria-pressed={isActive}
                className={`min-h-[38px] rounded-[2px] px-3.5 py-1.5 font-sans text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Live Search Input */}
        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F4F5]/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="বিষয় বা অধ্যায় দিয়ে খুঁজুন..."
            aria-label="নোটস ও লেকচার শিট খুঁজুন"
            className="min-h-[44px] w-full rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] py-2 pr-9 pl-10 text-sm text-[#F4F4F5] placeholder-[#F4F4F5]/40 transition-colors focus:border-[#F59E0B] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="সার্চ মুছুন"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#F4F4F5]/60 hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {downloadError && (
        <div
          role="alert"
          className="mt-4 rounded-[4px] border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {downloadError}
        </div>
      )}

      {/* Lecture Sheets Grid */}
      {filteredResources.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredResources.map((item) => {
            const isDownloading = downloadingId === item.id;
            const isDownloaded = downloadedId === item.id;
            const isHighlighted = highlightedId === item.id;

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-[8px] border bg-[#18181B] p-6 transition-colors duration-150 sm:p-7 ${
                  isHighlighted
                    ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]/50'
                    : 'border-[#F4F4F5]/12 hover:border-[#F59E0B]/40'
                }`}
              >
                <div>
                  {/* Clean Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F59E0B]">
                    <span className="font-bold">{item.categoryLabel}</span>
                    <span aria-hidden="true" className="text-[#F4F4F5]/30">
                      ·
                    </span>
                    <span className="text-[#F4F4F5]/75">{item.classLevel}</span>
                    <span aria-hidden="true" className="text-[#F4F4F5]/30">
                      ·
                    </span>
                    <span className="text-[#F4F4F5]/65 tabular-nums">
                      {item.pagesLabel}
                    </span>
                    {isHighlighted && (
                      <>
                        <span aria-hidden="true" className="text-[#F4F4F5]/30">
                          ·
                        </span>
                        <span className="font-bold text-emerald-400">
                          কুইজ থেকে প্রস্তাবিত
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 text-xl font-bold leading-snug text-[#F4F4F5]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#F59E0B]/90">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#F4F4F5]/75">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#F4F4F5]/10 pt-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#F4F4F5]/55">
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.chapterTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>A4 PDF</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewResource(item)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-3.5 py-2 font-mono text-xs font-bold text-[#F4F4F5] transition-colors duration-150 hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap shrink-0 sm:flex-initial cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>প্রিভিউ</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownload(item)}
                      className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[2px] px-4 py-2 font-mono text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 sm:flex-initial ${
                        isDownloaded
                          ? 'bg-emerald-500 text-[#111113]'
                          : 'bg-[#F59E0B] text-[#111113] hover:opacity-90'
                      } ${isDownloading ? 'cursor-wait opacity-75' : 'cursor-pointer'}`}
                    >
                      {isDownloaded ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>ডাউনলোড সম্পন্ন</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {isDownloading ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] px-6 py-12 text-center">
          <BookOpen
            className="mx-auto h-8 w-8 text-[#F59E0B]/70"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-lg font-bold text-[#F4F4F5]">
            কোনো লেকচার শিট পাওয়া যায়নি
          </h3>
          <p className="mt-1 text-sm text-[#F4F4F5]/65">
            অন্য কোনো বিষয় নির্বাচন করুন অথবা সার্চ শব্দ পরিবর্তন করে দেখুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearchQuery('');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-[2px] bg-[#F59E0B] px-4 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            সকল শিট দেখুন
          </button>
        </div>
      )}

      {/* Lecture Sheet Preview Modal */}
      {previewResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewResource(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F5]/12 bg-[#111113] px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#F59E0B]">
                  <span className="font-bold">{previewResource.categoryLabel}</span>
                  <span aria-hidden="true" className="text-[#F4F4F5]/30">
                    ·
                  </span>
                  <span className="text-[#F4F4F5]/75">{previewResource.classLevel}</span>
                  <span aria-hidden="true" className="text-[#F4F4F5]/30">
                    ·
                  </span>
                  <span className="text-[#F4F4F5]/65">{previewResource.pagesLabel}</span>
                </div>
                <h3
                  id="resource-preview-title"
                  className="mt-2 text-xl font-bold text-[#F4F4F5]"
                >
                  {previewResource.title}
                </h3>
                <p className="mt-1 text-sm text-[#F4F4F5]/70">
                  {previewResource.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="প্রিভিউ বন্ধ করুন"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <p className="text-sm leading-relaxed text-[#F4F4F5]/80">
                {previewResource.summary}
              </p>

              {previewResource.sections.map((section) => (
                <div key={section.heading} className="space-y-3">
                  <h4 className="border-b border-[#F4F4F5]/10 pb-2 text-sm font-bold text-[#F59E0B]">
                    {section.heading}
                  </h4>
                  <ul className="space-y-2.5 text-sm leading-relaxed text-[#F4F4F5]/85">
                    {section.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs font-bold text-[#F59E0B]"
                        >
                          →
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="rounded-[6px] border border-[#F59E0B]/35 bg-[#111113] p-4">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B]">
                  Teacher Exam Tip
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F4F4F5]/85">
                  {previewResource.examTip}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#F4F4F5]/12 bg-[#111113] px-6 py-4 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-[2px] border border-[#F4F4F5]/15 px-4 py-2 font-mono text-xs font-bold text-[#F4F4F5]/80 transition-colors hover:border-[#F4F4F5]/40 hover:text-[#F4F4F5] whitespace-nowrap cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                disabled={downloadingId === previewResource.id}
                onClick={() => handleDownload(previewResource)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[2px] bg-[#F59E0B] px-5 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {downloadingId === previewResource.id
                    ? 'PDF তৈরি হচ্ছে...'
                    : 'সম্পূর্ণ PDF ডাউনলোড করুন'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

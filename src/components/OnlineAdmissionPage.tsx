import { ArrowLeft, CheckCircle2, GraduationCap, MapPin, Phone, Users } from 'lucide-react';
import {
  ONLINE_PAYMENT_NUMBER,
  type BatchOption,
  type StudyModeOption,
} from '../types/admission';
import AdmissionFormCard from './AdmissionFormCard';

interface OnlineAdmissionPageProps {
  preselectedBatch: BatchOption | '';
  preselectedStudyMode?: StudyModeOption;
  selectionNonce?: number;
  onBackHome: () => void;
  onOpenModal?: () => void;
}

export default function OnlineAdmissionPage({
  preselectedBatch,
  preselectedStudyMode = 'Offline Campus',
  selectionNonce = 0,
  onBackHome,
  onOpenModal,
}: OnlineAdmissionPageProps) {
  return (
    <section
      aria-labelledby="online-admission-page-heading"
      className="space-y-8 pt-2 pb-6"
    >
      {/* Page Header */}
      <div className="rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 pb-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#F4F4F5]/15 bg-[#111113] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>হোমপেজে ফিরে যান (Back)</span>
          </button>

          {onOpenModal && (
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/45 bg-[#111113] px-3.5 py-1.5 font-mono text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Open Modal Form</span>
            </button>
          )}
        </div>

        <div className="mt-6">
          <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Special English Coaching Centre · Enrollment</span>
          </div>
          <h1
            id="online-admission-page-heading"
            className="mt-2 font-sans text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
          >
            Online Admission — অনলাইন ভর্তি আবেদন
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F4F4F5]/75 sm:text-base">
            Class 6 থেকে Class 10 এবং HSC (1st Year &amp; 2nd Year) এর নতুন ব্যাচে ভর্তি হতে নিচের ফর্মটি পূরণ করুন।
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Info Sidebar */}
        <div className="space-y-4 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-6 lg:col-span-5">
          <h2 className="border-b border-[#F4F4F5]/10 pb-3 text-lg font-bold text-[#F4F4F5]">
            ভর্তি তথ্য ও নির্দেশনা
          </h2>

          <div className="space-y-4 text-sm text-[#F4F4F5]/80">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <div>
                <div className="font-bold text-[#F4F4F5]">ব্যাচ আসন সংখ্যা</div>
                <p className="text-xs text-[#F4F4F5]/65">
                  প্রতি ব্যাচে সর্বোচ্চ ২০ জন শিক্ষার্থী নিয়ে নিবিড় যত্নে পাঠদান করা হয়।
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <div className="font-bold text-[#F4F4F5]">ব্যাচ ও বিষয়সমূহ</div>
                <p className="text-xs text-[#F4F4F5]/65">
                  All Subjects [Class 6-10], English Special, Math Special, HSC English এবং HSC ICT।
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <div>
                <div className="font-bold text-[#F4F4F5]">ক্যাম্পাস ঠিকানা</div>
                <p className="text-xs text-[#F4F4F5]/65">
                  চতুর বাড়িয়া বাজার, শালিখা - মাগুরা
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <div>
                <div className="font-bold text-[#F4F4F5]">সরাসরি যোগাযোগ / হেল্পলাইন</div>
                <a
                  href={`tel:${ONLINE_PAYMENT_NUMBER}`}
                  className="font-mono text-sm font-bold text-[#F59E0B] tabular-nums hover:underline"
                >
                  {ONLINE_PAYMENT_NUMBER}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Full Admission Form */}
        <div className="lg:col-span-7">
          <AdmissionFormCard
            preselectedBatch={preselectedBatch}
            preselectedStudyMode={preselectedStudyMode}
            selectionNonce={selectionNonce}
          />
        </div>
      </div>
    </section>
  );
}

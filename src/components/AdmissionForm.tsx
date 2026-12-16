import { GraduationCap, MapPin, Phone, Video } from 'lucide-react';
import {
  ONLINE_PAYMENT_NUMBER,
  type BatchOption,
  type StudyModeOption,
} from '../types/admission';
import AdmissionFormCard from './AdmissionFormCard';

interface AdmissionFormProps {
  preselectedBatch: BatchOption | '';
  preselectedStudyMode?: StudyModeOption;
  selectionNonce?: number;
  onOpenModal?: () => void;
}

export default function AdmissionForm({
  preselectedBatch,
  preselectedStudyMode = 'Offline Campus',
  selectionNonce = 0,
  onOpenModal,
}: AdmissionFormProps) {
  return (
    <section
      id="admission"
      className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16"
    >
      {/* Left Info Column */}
      <div className="lg:col-span-5">
        <div className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.15em] text-[#F59E0B]">
          Enrollment · অনলাইন নিবন্ধন
        </div>
        <h2
          className="mt-2 font-sans text-[clamp(1.85rem,3vw,3rem)] font-bold tracking-[-0.02em] text-[#F4F4F5]"
          style={{ textWrap: 'balance' }}
        >
          ১লা জানুয়ারীর নতুন ব্যাচে আপনার আসন নিশ্চিত করুন
        </h2>
        <p className="mt-4 text-base leading-[1.6] text-[#F4F4F5]/70">
          অফলাইন ক্যাম্পাস (সর্বোচ্চ ২০ জন প্রতি ব্যাচে) অথবা{' '}
          <strong className="font-semibold text-[#F4F4F5]">Online Course</strong>{' '}
          (লাইভ ক্লাস, রেকর্ডেড ভিডিও, PDF শিট ও সাপ্তাহিক মডেল টেস্ট)—যেকোনো মাধ্যমে
          ভর্তি হতে নিবন্ধন ফর্মটি পূরণ করুন।
        </p>

        {onOpenModal && (
          <button
            type="button"
            onClick={onOpenModal}
            className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-[2px] border border-[#F59E0B]/50 bg-[#18181B] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#F59E0B] transition-colors hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer"
          >
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Open Quick Admission Model</span>
          </button>
        )}

        <div className="mt-10 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] text-[#F59E0B]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">কোচিং ক্যাম্পাস</div>
              <div className="text-sm text-[#F4F4F5]/60">
                চতুর বাড়িয়া বাজার, শালিখা - মাগুরা
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-emerald-400/30 bg-[#18181B] text-emerald-400">
              <Video className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">
                Online Course (সারা দেশ)
              </div>
              <div className="text-sm text-[#F4F4F5]/60">
                লাইভ ক্লাস · রেকর্ডেড ভিডিও · PDF শিট · bKash / Nagad পেমেন্ট
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#F4F4F5]/12 bg-[#18181B] text-[#F59E0B]">
              <Phone className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">
                সরাসরি যোগাযোগ / bKash &amp; Nagad
              </div>
              <a
                href={`tel:${ONLINE_PAYMENT_NUMBER}`}
                className="font-mono text-sm text-[#F59E0B] tabular-nums hover:underline"
              >
                {ONLINE_PAYMENT_NUMBER}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Container */}
      <div className="lg:col-span-7">
        <AdmissionFormCard
          preselectedBatch={preselectedBatch}
          preselectedStudyMode={preselectedStudyMode}
          selectionNonce={selectionNonce}
        />
      </div>
    </section>
  );
}

import { useEffect } from 'react';
import { ExternalLink, GraduationCap, X } from 'lucide-react';
import type { BatchOption, StudyModeOption } from '../types/admission';
import AdmissionFormCard from './AdmissionFormCard';

interface OnlineAdmissionModalProps {
  isOpen: boolean;
  preselectedBatch: BatchOption | '';
  preselectedStudyMode?: StudyModeOption;
  selectionNonce?: number;
  onClose: () => void;
  onOpenFullPage?: () => void;
}

export default function OnlineAdmissionModal({
  isOpen,
  preselectedBatch,
  preselectedStudyMode = 'Offline Campus',
  selectionNonce = 0,
  onClose,
  onOpenFullPage,
}: OnlineAdmissionModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-admission-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[8px] border border-[#F59E0B]/35 bg-[#18181B] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F4F5]/12 bg-[#111113] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#F59E0B]">
                Special English Coaching Centre
              </div>
              <h2
                id="online-admission-modal-title"
                className="text-base font-bold text-[#F4F4F5] sm:text-lg"
              >
                Online Admission Form (অনলাইন ভর্তি ফর্ম)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenFullPage && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPage();
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 py-1.5 font-mono text-[11px] font-bold text-[#F4F4F5]/80 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Full Page</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ভর্তি ফর্ম বন্ধ করুন"
              className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#F4F4F5]/15 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <AdmissionFormCard
            preselectedBatch={preselectedBatch}
            preselectedStudyMode={preselectedStudyMode}
            selectionNonce={selectionNonce}
            compact
          />
        </div>
      </div>
    </div>
  );
}

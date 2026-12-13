import { useState } from 'react';
import { MessageCircle, Phone, X } from 'lucide-react';

export default function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:right-8 sm:bottom-8">
      {isOpen && (
        <div className="w-60 rounded-[8px] border border-[#F4F4F5]/12 bg-[#18181B] p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between border-b border-[#F4F4F5]/12 pb-2">
            <span className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">
              ভর্তি ও তথ্য সহায়তা
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="বন্ধ করুন"
              className="flex h-7 w-7 items-center justify-center rounded-[2px] text-[#F4F4F5]/70 hover:bg-[#111113] hover:text-[#F59E0B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <a
              href="https://wa.me/8801571236697"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] items-center gap-2.5 rounded-[2px] bg-[#F59E0B] px-3 py-2 font-mono text-xs font-bold text-[#111113] transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp-এ মেসেজ দিন</span>
            </a>
            <a
              href="tel:01571236697"
              className="flex min-h-[40px] items-center gap-2.5 rounded-[2px] border border-[#F4F4F5]/12 bg-[#111113] px-3 py-2 font-mono text-xs font-bold text-[#F4F4F5] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span className="tabular-nums">কল করুন: 01571236697</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="WhatsApp বা কল যোগাযোগ মেনু"
        className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_28px_rgba(37,211,102,0.4)] ring-2 ring-white/25 transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 shrink-0 fill-current"
          aria-hidden="true"
        >
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5.016L2 22l5.156-1.359a9.923 9.923 0 0 0 4.875 1.266h.004c5.512 0 9.965-4.453 9.965-9.969A9.93 9.93 0 0 0 19.078 4.9 9.91 9.91 0 0 0 12.031 2Zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.156.109-1.875-.125-.438-.141-1-.328-1.719-.641-3.031-1.312-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125 0-1.484.781-2.219 1.063-2.516.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.313.328-.141.641.172.313.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438Z" />
        </svg>
      </button>
    </div>
  );
}

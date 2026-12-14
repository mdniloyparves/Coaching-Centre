import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarClock,
  ExternalLink,
  MessageSquareText,
  RotateCcw,
  Send,
  UserCheck,
  X,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

interface LiveChatWidgetProps {
  onGoToAdmission: () => void;
  onOpenRoutine: () => void;
}

const QUICK_QUESTIONS = [
  'নতুন ব্যাচের সময়সূচি কী?',
  'HSC ও স্কুলের মাসিক ফি কত?',
  'ভর্তি প্রক্রিয়া ও আসন সংখ্যা',
  'গরিব ও মেধাবী ছাড় আছে কি?',
];

function nowTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString('bn-BD', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'এখন';
  }
}

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      role: 'model',
      text: 'আসসালামু আলাইকুম! স্পেশাল ইংলিশ কোচিং সেন্টারে স্বাগতম। নতুন ব্যাচ, ক্লাসের সময়সূচি, মাসিক ফি অথবা ভর্তি প্রক্রিয়া সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।',
      timestamp: nowTimeLabel(),
    },
  ];
}

function renderInlineBold(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#F59E0B]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderChatText(text: string) {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      return (
        <div key={idx} className="mt-1 flex items-start gap-1.5">
          <span className="text-[#F59E0B]" aria-hidden="true">
            •
          </span>
          <span>{renderInlineBold(trimmed.slice(2))}</span>
        </div>
      );
    }
    if (!trimmed) {
      return <div key={idx} className="h-1.5" />;
    }
    return (
      <div key={idx} className={idx > 0 ? 'mt-1' : undefined}>
        {renderInlineBold(line)}
      </div>
    );
  });
}

export default function LiveChatWidget({
  onGoToAdmission,
  onOpenRoutine,
}: LiveChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(createInitialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, messages.length, isSending]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isSending) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowTimeLabel(),
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome-1')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'উত্তর পাওয়া যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
        );
      }

      const replyMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: nowTimeLabel(),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'উত্তর লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputValue);
  };

  const handleResetChat = () => {
    setMessages(createInitialMessages());
    setErrorMsg(null);
    setInputValue('');
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <>
      {/* Expandable Live Q&A Drawer */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="তাৎক্ষণিক ভর্তি ও ব্যাচ সহায়তা চ্যাট"
          className="fixed right-4 bottom-20 z-50 flex h-[min(540px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-[8px] border border-[#F4F4F5]/15 bg-[#18181B] shadow-[0_24px_64px_rgba(0,0,0,0.75)] sm:right-8 sm:bottom-24"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#F4F4F5]/12 bg-[#111113] px-4 py-3">
            <div className="min-w-0">
              <p className="font-mono text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#F59E0B] truncate">
                Admission &amp; Batch Desk
              </p>
              <h3 className="truncate text-sm font-bold text-[#F4F4F5]">
                ভর্তি ও ব্যাচ সময় সহায়তা
              </h3>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="নতুন কথোপকথন শুরু করুন"
                title="নতুন চ্যাট"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="চ্যাট বন্ধ করুন"
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F4F4F5]/12 text-[#F4F4F5]/75 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-[6px] px-3.5 py-2.5 text-[0.9rem] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#F59E0B] font-medium text-[#111113]'
                      : 'border border-[#F4F4F5]/12 bg-[#111113] text-[#F4F4F5]/95'
                  }`}
                >
                  {msg.role === 'user' ? msg.text : renderChatText(msg.text)}
                </div>
                <span className="mt-1 font-mono text-[10px] text-[#F4F4F5]/45 tabular-nums">
                  {msg.role === 'user' ? 'আপনি' : 'সহায়তা ডেস্ক'} · {msg.timestamp}
                </span>
              </div>
            ))}

            {/* Quick Suggested Questions */}
            {!hasUserMessages && !isSending && (
              <div className="pt-1">
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F4F4F5]/55">
                  সাধারণ প্রশ্ন (ক্লিক করুন)
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendQuestion(question)}
                      className="flex min-h-[36px] items-center justify-between rounded-[4px] border border-[#F59E0B]/30 bg-[#111113]/80 px-3 py-1.5 text-left text-xs font-medium text-[#F4F4F5]/90 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] cursor-pointer"
                    >
                      <span>{question}</span>
                      <Send
                        className="ml-2 h-3 w-3 shrink-0 text-[#F59E0B]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading Response Indicator */}
            {isSending && (
              <div className="flex items-start">
                <div className="rounded-[6px] border border-[#F4F4F5]/12 bg-[#111113] px-3.5 py-2.5 text-xs text-[#F59E0B]">
                  উত্তর প্রস্তুত হচ্ছে...
                </div>
              </div>
            )}

            {/* Error State */}
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[6px] border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                  aria-hidden="true"
                />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Useful Action Shortcuts */}
          <div className="flex items-center gap-2 border-t border-[#F4F4F5]/10 bg-[#111113]/70 px-3 py-2">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenRoutine();
              }}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-[2px] border border-[#F4F4F5]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F4F4F5]/85 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              <CalendarClock className="h-3 w-3 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span>রুটিন দেখুন</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onGoToAdmission();
              }}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-[2px] border border-[#F4F4F5]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F4F4F5]/85 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B] whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="h-3 w-3 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span>ভর্তি ফর্ম</span>
            </button>

            <a
              href="https://wa.me/8801571236697"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex min-h-[30px] items-center gap-1 rounded-[2px] border border-emerald-500/30 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-400 transition-colors hover:border-emerald-400 whitespace-nowrap"
            >
              <span>WhatsApp</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#F4F4F5]/12 bg-[#111113] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              maxLength={600}
              disabled={isSending}
              placeholder="ভর্তি বা ব্যাচ সময় নিয়ে প্রশ্ন লিখুন..."
              aria-label="আপনার প্রশ্ন লিখুন"
              className="h-10 min-w-0 flex-1 rounded-[4px] border border-[#F4F4F5]/15 bg-[#18181B] px-3 text-sm text-[#F4F4F5] placeholder-[#F4F4F5]/45 focus:border-[#F59E0B] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSending || !inputValue.trim()}
              aria-label="প্রশ্ন পাঠান"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#F59E0B] text-[#111113] transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Chat Toggle Button positioned cleanly beside WhatsApp */}
      <div className="fixed right-20 bottom-4 z-40 sm:right-24 sm:bottom-8">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="ভর্তি ও ব্যাচ তথ্য চ্যাট খুলুন"
          className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#F59E0B]/50 bg-[#18181B] text-[#F59E0B] shadow-[0_10px_28px_rgba(0,0,0,0.55)] ring-1 ring-[#F59E0B]/30 transition-[transform,background-color,color] duration-150 hover:scale-105 hover:bg-[#F59E0B] hover:text-[#111113] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          {isOpen ? (
            <X className="h-6 w-6 shrink-0" aria-hidden="true" />
          ) : (
            <MessageSquareText className="h-6 w-6 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}

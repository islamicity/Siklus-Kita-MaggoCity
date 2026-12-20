/**
 * SiklusKita - Best Smart Circular Economy Consultant Sidebar
 * Server-side Gemini API multi-turn chat grounded in DKI Jakarta waste guidelines
 * (Pergub DKI No. 77/2020, Bank Sampah Unit, TPS3R, Maggot BSF, Drop-box B3 DLH)
 */

import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquareText,
  Send,
  X,
  RotateCcw,
  Copy,
  Check,
  AlertCircle,
  Recycle,
  ArrowUpRight,
  Loader2,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { NavTab } from "../types";

export interface ConsultantMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

interface CircularConsultantSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  activeTab: NavTab;
}

const STORAGE_KEY = "sikluskita_consultant_messages_v1";

const QUICK_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: "Minyak jelantah bekas",
    prompt: "Minyak jelantah bekas menggoreng di rumah sebaiknya dikemas dan disalurkan ke mana di DKI Jakarta?",
  },
  {
    label: "Botol PET & tutupnya",
    prompt: "Bagaimana SOP pemilahan botol plastik PET dan tutupnya agar diterima dengan harga terbaik di Bank Sampah Unit Jakarta?",
  },
  {
    label: "Sachet kopi & plastik MLP",
    prompt: "Kemasan sachet kopi atau bungkus mi instan (MLP) dan kantong kresek di Jakarta bisa dibuang atau diolah ke mana?",
  },
  {
    label: "Baterai & lampu bekas (B3)",
    prompt: "Bagaimana aturan pembuangan baterai bekas, lampu neon, dan e-waste rumah tangga sesuai pedoman DLH DKI Jakarta?",
  },
  {
    label: "Sisa makanan & Maggot BSF",
    prompt: "Bagaimana cara memilah sisa makanan dapur untuk diolah di TPS3R / unit Maggot BSF agar tidak bau?",
  },
];

const INITIAL_GREETING: ConsultantMessage = {
  id: "msg-welcome",
  role: "model",
  text: "Halo! Saya **Best Smart Circular Economy Consultant** untuk wilayah DKI Jakarta.\n\nTanyakan jenis sampah apa pun yang ingin Anda buang atau pilah—mulai dari botol PET, sachet MLP, minyak jelantah, sisa dapur untuk Maggot BSF, hingga limbah B3/e-waste—dan saya akan pandu jalur pembuangan resmi serta potensi nilai sirkularnya sesuai **Pergub DKI No. 77/2020** & standar **Bank Sampah Unit / DLH DKI**.",
  timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
};

function renderFormattedInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[11px] font-mono text-emerald-700 dark:text-emerald-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessageBody({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }

        const headingMatch = line.match(/^#{1,3}\s+(.+)$/);
        if (headingMatch) {
          return (
            <p key={idx} className="font-semibold text-slate-900 dark:text-slate-100 pt-1">
              {renderFormattedInline(headingMatch[1])}
            </p>
          );
        }

        const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>{renderFormattedInline(bulletMatch[1])}</span>
            </div>
          );
        }

        const orderedMatch = line.match(/^(\d+[.)])\s+(.+)$/);
        if (orderedMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                {orderedMatch[1]}
              </span>
              <span>{renderFormattedInline(orderedMatch[2])}</span>
            </div>
          );
        }

        return <p key={idx}>{renderFormattedInline(line)}</p>;
      })}
    </div>
  );
}

const TAB_LABEL_MAP: Record<NavTab, string> = {
  infrastructure: "Infrastruktur TPS3R Jakarta",
  scanner: "Pemindai Sampah AI",
  bsu_krisis_planet: "Katalog BSU Krisis Planet",
  maggocity: "MaggoCity BSF",
  eco_enzyme: "Eco Enzim Taman Kuliner",
  sdgs: "SDGs PBB 2030",
  circular_impact: "Kalkulator Circular Impact",
  monitoring: "Monitoring Volume Sampah",
  alerts: "Peringatan Dini Wilayah",
  calendar: "Kalender Penjemputan",
  security: "Keamanan Data",
  sync: "Sinkronisasi Perangkat",
  analytics: "Analitik Sirkular",
  integrations: "Integrasi Pemda DKI",
  awarding: "Awarding & Circular Marketplace",
  tutorials: "Modul Tutorial Pemilahan",
};

export const CircularConsultantSidebar: React.FC<CircularConsultantSidebarProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  activeTab,
}) => {
  const [messages, setMessages] = useState<ConsultantMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage parse failures
    }
    return [INITIAL_GREETING];
  });

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore quota issues
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorBanner(null);
    setLastFailedPrompt(null);

    const nowTime = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ConsultantMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: nowTime,
    };

    const historyForApi = messages
      .filter((m) => m.id !== "msg-welcome" && m.text.trim().length > 0)
      .slice(-14)
      .map((m) => ({ role: m.role, text: m.text }));

    const assistantMsgId = `model-${Date.now()}`;
    const placeholderAssistantMsg: ConsultantMessage = {
      id: assistantMsgId,
      role: "model",
      text: "",
      timestamp: nowTime,
    };

    setMessages((prev) => [...prev, userMsg, placeholderAssistantMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/circular-consultant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          stream: true,
          context: {
            activeTab: TAB_LABEL_MAP[activeTab] || activeTab,
            region: "DKI Jakarta",
          },
        }),
      });

      if (!response.ok) {
        let errorMessage = `Gagal menghubungi Konsultan AI (HTTP ${response.status}).`;
        try {
          const errJson = await response.json();
          if (errJson?.error) errorMessage = errJson.error;
        } catch {
          // Keep default error message
        }
        throw new Error(errorMessage);
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream") && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const evt of events) {
            const line = evt
              .split("\n")
              .find((l) => l.startsWith("data:"));
            if (!line) continue;
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;

            try {
              const payload = JSON.parse(payloadStr);
              if (payload.type === "delta" && typeof payload.text === "string") {
                accumulated += payload.text;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMsgId ? { ...m, text: accumulated } : m))
                );
              } else if (payload.type === "done" && typeof payload.text === "string") {
                accumulated = payload.text || accumulated;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMsgId ? { ...m, text: accumulated } : m))
                );
              } else if (payload.type === "error") {
                throw new Error(payload.error || "Terjadi gangguan saat memproses jawaban AI.");
              }
            } catch (parseErr: any) {
              if (parseErr instanceof SyntaxError) continue;
              throw parseErr;
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error("Konsultan AI tidak menghasilkan jawaban. Silakan ulangi pertanyaan Anda.");
        }
      } else {
        const data = await response.json();
        if (!data?.reply) {
          throw new Error(data?.error || "Respons AI kosong.");
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, text: data.reply } : m))
        );
      }
    } catch (err: any) {
      const msg = err?.message || "Tidak dapat terhubung ke server Konsultan AI.";
      setErrorBanner(msg);
      setLastFailedPrompt(trimmed);
      // Remove empty assistant placeholder if streaming failed before outputting content
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && m.text.trim() === ""))
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    const freshGreeting: ConsultantMessage = {
      ...INITIAL_GREETING,
      id: `msg-welcome-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([freshGreeting]);
    setErrorBanner(null);
    setLastFailedPrompt(null);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile / Tablet backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
        aria-hidden="true"
      />

      <aside
        aria-label="Best Smart Circular Economy Consultant Sidebar"
        className={`fixed top-0 right-0 bottom-0 z-50 lg:sticky lg:top-[140px] lg:z-30 lg:h-[calc(100vh-140px)] flex flex-col border-l transition-all duration-200 shrink-0 ${
          isExpanded ? "w-full sm:w-[480px] lg:w-[480px]" : "w-full sm:w-[390px] lg:w-[390px]"
        } ${
          isDarkMode
            ? "bg-slate-900 border-slate-800 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Sidebar Header */}
        <div
          className={`px-4 py-3.5 border-b flex items-start justify-between gap-3 shrink-0 ${
            isDarkMode ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-slate-50/70"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquareText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold tracking-tight leading-snug text-slate-900 dark:text-slate-100">
                Best Smart Circular Economy Consultant
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Pedoman Sampah DKI Jakarta • {TAB_LABEL_MAP[activeTab]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "Perkecil panel" : "Perlebar panel"}
              className={`hidden sm:inline-flex p-1.5 rounded-lg transition ${
                isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
              }`}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              title="Mulai percakapan baru"
              className={`p-1.5 rounded-lg transition ${
                isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Tutup panel konsultan"
              className={`p-1.5 rounded-lg transition ${
                isDarkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Conversation Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Quick-Ask Suggestions (always accessible near top when chat is fresh, or compact bar) */}
          {messages.length <= 2 && (
            <div
              className={`p-3 rounded-xl border space-y-2 ${
                isDarkMode
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-emerald-50/50 border-emerald-200/80"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <Recycle className="w-3.5 h-3.5 shrink-0" />
                <span>Contoh Pertanyaan Pembuangan DKI Jakarta</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(item.prompt)}
                    className={`group flex items-center justify-between gap-2 text-left px-2.5 py-2 rounded-lg text-xs font-medium border transition ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-800 text-slate-200 hover:border-emerald-500/50 hover:bg-slate-800/80"
                        : "bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/40"
                    } disabled:opacity-50`}
                  >
                    <span className="truncate">{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === "user";
            const isEmptyStreaming = !isUser && msg.text.trim() === "" && isLoading;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl px-3.5 py-2.5 border ${
                    isUser
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isDarkMode
                      ? "bg-slate-800/80 border-slate-700/80 text-slate-200"
                      : "bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                >
                  {isEmptyStreaming ? (
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-0.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                      <span>Menganalisis pedoman DKI Jakarta...</span>
                    </div>
                  ) : isUser ? (
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <FormattedMessageBody text={msg.text} />
                  )}
                </div>

                <div
                  className={`mt-1 flex items-center gap-2 px-1 text-[10px] text-slate-400 tabular-nums ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  <span>{isUser ? "Anda" : "Konsultan Sirkular"}</span>
                  <span>•</span>
                  <span>{msg.timestamp}</span>
                  {!isUser && msg.text.trim() !== "" && msg.id !== "msg-welcome" && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition ml-1"
                      title="Salin rekomendasi"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-600 dark:text-emerald-400">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {errorBanner && (
            <div
              role="alert"
              className={`p-3 rounded-xl border text-xs space-y-2 ${
                isDarkMode
                  ? "bg-rose-950/50 border-rose-800 text-rose-200"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorBanner}</p>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedPrompt)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-600 text-white hover:bg-rose-700 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Composer */}
        <div
          className={`p-3 border-t shrink-0 ${
            isDarkMode ? "border-slate-800 bg-slate-900" : "border-slate-200 bg-white"
          }`}
        >
          {/* Compact quick topic chips when conversation already underway */}
          {messages.length > 2 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
              {QUICK_PROMPTS.slice(0, 3).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendMessage(item.prompt)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border whitespace-nowrap shrink-0 transition ${
                    isDarkMode
                      ? "bg-slate-800 border-slate-700 text-slate-300 hover:border-emerald-500/50"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-400"
                  } disabled:opacity-50`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputValue);
            }}
            className={`flex items-end gap-2 p-2 rounded-xl border transition ${
              isDarkMode
                ? "bg-slate-950 border-slate-800 focus-within:border-emerald-500/70"
                : "bg-slate-50 border-slate-200 focus-within:border-emerald-500"
            }`}
          >
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Tanya cara pilah/buang sampah di Jakarta (mis: kaleng cat, botol PET, sisa dapur)..."
              className="flex-1 bg-transparent resize-none text-xs sm:text-[13px] leading-relaxed focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100 max-h-28"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Kirim pertanyaan ke Konsultan Sirkular"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Tanya</span>
                </>
              )}
            </button>
          </form>
          <p className="mt-1.5 text-[10px] text-slate-400 text-center">
            Mengacu pada Pergub DKI Jakarta No. 77/2020 &amp; regulasi DLH DKI Jakarta
          </p>
        </div>
      </aside>
    </>
  );
};

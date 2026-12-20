/**
 * Virtual Asisten SiklusKita - Intelligent Waste & Resource Infrastructure
 * Multi-turn streaming assistant powered by Gemini Interactions API (/api/ai/virtual-assistant)
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  FlaskConical,
  Leaf,
  Maximize2,
  MessageSquare,
  Minimize2,
  RotateCcw,
  ScanLine,
  Send,
  Sparkles,
  Square,
  Trophy,
  Bug,
  Cpu,
  Recycle,
  Target,
  X,
} from "lucide-react";
import { NavTab, WasteLogEntry } from "../types";

interface SiklusKitaAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  isDarkMode: boolean;
  activeTab: NavTab;
  onNavigateTab: (tab: NavTab) => void;
  userPoints: number;
  userStreak: number;
  wasteLogs: WasteLogEntry[];
  unreadAlertsCount: number;
  pendingOfflineCount: number;
}

interface AssistantMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}

const STORAGE_KEY = "sikluskita_virtual_assistant_v1";

const TAB_LABELS: Record<NavTab, string> = {
  infrastructure: "Infrastruktur AI",
  scanner: "AI Scanner",
  bsu_krisis_planet: "BSU Krisis Planet",
  maggocity: "MaggoCity BSF",
  eco_enzyme: "Eco Enzim",
  sdgs: "SDGs 2030",
  circular_impact: "Circular Impact",
  monitoring: "Monitoring",
  alerts: "Peringatan Dini",
  calendar: "Kalender",
  security: "Keamanan E2EE",
  sync: "Sinkronisasi",
  analytics: "Analitik",
  integrations: "Integrasi API",
  awarding: "Awarding 2026",
  tutorials: "10 Tutorial",
};

const QUICK_NAV_SHORTCUTS: { tab: NavTab; label: string; icon: React.ReactNode }[] = [
  { tab: "scanner", label: "AI Scanner", icon: <ScanLine className="w-3 h-3" /> },
  { tab: "eco_enzyme", label: "Eco Enzim", icon: <FlaskConical className="w-3 h-3" /> },
  { tab: "maggocity", label: "MaggoCity BSF", icon: <Bug className="w-3 h-3" /> },
  { tab: "circular_impact", label: "Circular Impact", icon: <Recycle className="w-3 h-3" /> },
  { tab: "sdgs", label: "SDGs 2030", icon: <Target className="w-3 h-3" /> },
  { tab: "infrastructure", label: "Infrastruktur AI", icon: <Cpu className="w-3 h-3" /> },
  { tab: "awarding", label: "Awarding", icon: <Trophy className="w-3 h-3" /> },
];

const STARTER_PROMPTS: string[] = [
  "Jelaskan panduan pemilahan 4 tong warna (Hijau, Kuning, Merah, Putih).",
  "Bagaimana rasio 1:3:10 & jadwal fermentasi Eco Enzim?",
  "Simulasikan modal, omzet, dan BEP MaggoCity BSF skala 600 kg/bulan.",
  "Ringkas progres poin, total berat, dan offset CO₂e saya saat ini.",
  "Bagaimana cara aman membuang baterai bekas, lampu, dan obat kadaluarsa?",
  "Apa peran pilot Kebayoran Baru, Melawai Blok M Square & GEBER Pasar?",
];

const formatTimeNow = () =>
  new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });

const createWelcomeMessage = (): AssistantMessage => ({
  id: "welcome-sikluskita-assistant",
  role: "model",
  timestamp: formatTimeNow(),
  text:
    "Halo! Saya **Virtual Asisten SiklusKita** — *Intelligent Waste & Resource Infrastructure*.\n\nSaya siap membantu Anda seputar:\n- **Pemilahan 4 Tong Warna** (Hijau, Kuning, Merah, Putih)\n- **Eco Enzim 1:3:10** (`sikluskita.tamankuliner.com`) & **MaggoCity BSF**\n- **Progres poin, berat terpilah, dan offset CO₂e** Anda saat ini\n- **Regulasi DLH DKI Jakarta**, pilot Blok M Square, dan navigasi modul platform\n\nSilakan pilih pertanyaan cepat di bawah atau ketik pertanyaan Anda.",
});

function renderInlineFormatted(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-inherit">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic opacity-90">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keyBase: string) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={`${keyBase}-ol`} className="list-decimal pl-5 space-y-1 my-1.5">
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineFormatted(item)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`${keyBase}-ul`} className="list-disc pl-5 space-y-1 my-1.5">
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineFormatted(item)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushList(`empty-${index}`);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      flushList(`head-${index}`);
      blocks.push(
        <p key={`h-${index}`} className="font-bold text-[13px] mt-2.5 mb-1">
          {renderInlineFormatted(headingMatch[2])}
        </p>
      );
      return;
    }

    const ulMatch = trimmed.match(/^[-•*]\s+(.*)$/);
    if (ulMatch) {
      if (!listItems || listItems.ordered) {
        flushList(`ul-switch-${index}`);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(ulMatch[1]);
      return;
    }

    const olMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (olMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(`ol-switch-${index}`);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(olMatch[1]);
      return;
    }

    flushList(`p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed my-1">
        {renderInlineFormatted(trimmed)}
      </p>
    );
  });

  flushList("final");

  return <div className="space-y-0.5 text-[13px]">{blocks}</div>;
}

export const SiklusKitaAssistant: React.FC<SiklusKitaAssistantProps> = ({
  isOpen,
  onClose,
  onOpen,
  isDarkMode,
  activeTab,
  onNavigateTab,
  userPoints,
  userStreak,
  wasteLogs,
  unreadAlertsCount,
  pendingOfflineCount,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    if (typeof window === "undefined") return [createWelcomeMessage()];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(
            (m: any) =>
              m &&
              typeof m.id === "string" &&
              (m.role === "user" || m.role === "model") &&
              typeof m.text === "string"
          );
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    return [createWelcomeMessage()];
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sessionStats = useMemo(() => {
    const totalWeightKg = Number(
      wasteLogs.reduce((acc, log) => acc + (Number(log.weightKg) || 0), 0).toFixed(1)
    );
    const totalCo2eKg = Number(
      wasteLogs.reduce((acc, log) => acc + (Number(log.co2eKg) || 0), 0).toFixed(2)
    );
    return {
      totalLogsCount: wasteLogs.length,
      totalWeightKg,
      totalCo2eKg,
    };
  }, [wasteLogs]);

  // Persist conversation (skip in-flight streaming flags)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const toStore = messages
        .filter((m) => !m.isStreaming && m.text.trim().length > 0)
        .slice(-30);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Focus textarea when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 180);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Cleanup active request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setErrorMessage(null);
    setLastFailedPrompt(null);
    const fresh = [createWelcomeMessage()];
    setMessages(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    setLastFailedPrompt(null);
    setInput("");

    const historyPayload = messages
      .filter((m) => m.id !== "welcome-sikluskita-assistant" && !m.isStreaming && m.text.trim())
      .slice(-12)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: formatTimeNow(),
    };

    const assistantMsgId = `model-${Date.now() + 1}`;
    const placeholderMsg: AssistantMessage = {
      id: assistantMsgId,
      role: "model",
      text: "",
      timestamp: formatTimeNow(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/ai/virtual-assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          stream: true,
          context: {
            activeTabLabel: TAB_LABELS[activeTab] || activeTab,
            region: "Jakarta Selatan (Pilot: Kebayoran Baru, Melawai Blok M Square)",
            userPoints,
            userStreak,
            totalLogsCount: sessionStats.totalLogsCount,
            totalWeightKg: sessionStats.totalWeightKg,
            totalCo2eKg: sessionStats.totalCo2eKg,
            unreadAlertsCount,
            pendingOfflineCount,
          },
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        let serverError = `Permintaan gagal (kode ${response.status}).`;
        try {
          const errJson = await response.json();
          if (errJson?.error) serverError = String(errJson.error);
        } catch {
          // Keep default error
        }
        throw new Error(serverError);
      }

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

          for (const rawEvent of events) {
            const dataLines = rawEvent
              .split("\n")
              .filter((line) => line.startsWith("data:"))
              .map((line) => line.slice(5).trim());

            for (const dataLine of dataLines) {
              if (!dataLine) continue;
              let payload: any;
              try {
                payload = JSON.parse(dataLine);
              } catch {
                continue;
              }

              if (payload.type === "delta" && typeof payload.text === "string") {
                accumulated += payload.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: accumulated } : m
                  )
                );
              } else if (payload.type === "done") {
                if (typeof payload.text === "string" && payload.text.trim()) {
                  accumulated = payload.text;
                }
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, text: accumulated, isStreaming: false }
                      : m
                  )
                );
              } else if (payload.type === "error") {
                throw new Error(
                  payload.error || "Terjadi kendala saat memproses respons AI."
                );
              }
            }
          }
        }

        if (!accumulated.trim()) {
          throw new Error(
            "Asisten tidak mengembalikan teks jawaban. Silakan coba ulangi pertanyaan Anda."
          );
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, text: accumulated, isStreaming: false }
              : m
          )
        );
      } else {
        const json = await response.json();
        const replyText = String(json?.reply || "").trim();
        if (!replyText) {
          throw new Error(
            json?.error || "Asisten tidak mengembalikan teks jawaban."
          );
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, text: replyText, isStreaming: false }
              : m
          )
        );
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && !m.text.trim()))
        );
        return;
      }

      const msg =
        err instanceof Error
          ? err.message
          : "Gagal terhubung ke Virtual Asisten SiklusKita.";
      setErrorMessage(msg);
      setLastFailedPrompt(trimmed);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && !m.text.trim()))
      );
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, isStreaming: false } : m
        )
      );
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const showStarterPrompts = messages.length <= 1 && !isLoading;

  return (
    <>
      {/* Floating Launcher Button when closed */}
      {!isOpen && (
        <button
          id="open-virtual-assistant-fab"
          type="button"
          onClick={onOpen}
          aria-label="Buka Virtual Asisten SiklusKita"
          className={`fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-2xl border shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] ${
            isDarkMode
              ? "bg-slate-900 border-emerald-500/40 text-slate-100 shadow-emerald-950/50 hover:border-emerald-400"
              : "bg-white border-emerald-200 text-slate-900 shadow-emerald-600/15 hover:border-emerald-400"
          }`}
        >
          <span className="w-9 h-9 rounded-xl bg-white border border-emerald-100 flex items-center justify-center p-1 shrink-0 overflow-hidden">
            <img
              src="/assets/aistudio/SiklusKita_Logo_1_3e7d3ff6.png"
              alt="SiklusKita"
              className="w-full h-full object-contain"
            />
          </span>
          <span className="flex flex-col items-start leading-tight text-left">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              Asisten Virtual
              <Sparkles className="w-3 h-3" />
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:inline">
              Tanya SiklusKita
            </span>
          </span>
        </button>
      )}

      {/* Backdrop on mobile/tablet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[1px] sm:bg-slate-950/20"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Slide-Over Virtual Assistant Drawer */}
      <aside
        id="sikluskita-virtual-assistant-drawer"
        role="dialog"
        aria-modal="false"
        aria-label="Virtual Asisten SiklusKita"
        className={`fixed top-0 right-0 bottom-0 z-50 flex flex-col border-l shadow-2xl transition-all duration-200 ${
          isExpanded ? "w-full sm:w-[540px]" : "w-full sm:w-[420px]"
        } ${
          isOpen
            ? "translate-x-0 opacity-100 pointer-events-auto"
            : "translate-x-full opacity-0 pointer-events-none"
        } ${
          isDarkMode
            ? "bg-slate-950 border-slate-800 text-slate-100"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Branded Header */}
        <div
          className={`px-4 py-3 border-b flex items-center justify-between gap-3 shrink-0 ${
            isDarkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-emerald-50/70 border-emerald-100"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/SiklusKita_Logo_1_3e7d3ff6.png"
                alt="Logo SiklusKita"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold truncate leading-tight">
                Virtual Asisten SiklusKita
              </h2>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate font-medium">
                Intelligent Waste &amp; Resource Infrastructure
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? "Perkecil panel" : "Perlebar panel"}
              className={`hidden sm:inline-flex p-1.5 rounded-lg border transition-colors ${
                isDarkMode
                  ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "border-emerald-200/80 text-slate-600 hover:bg-white"
              }`}
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleResetChat}
              title="Mulai percakapan baru"
              className={`p-1.5 rounded-lg border transition-colors ${
                isDarkMode
                  ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "border-emerald-200/80 text-slate-600 hover:bg-white"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Tutup asisten (Esc)"
              className={`p-1.5 rounded-lg border transition-colors ${
                isDarkMode
                  ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "border-emerald-200/80 text-slate-600 hover:bg-white"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Session Context Bar */}
        <div
          className={`px-4 py-2 border-b text-[11px] flex flex-wrap items-center justify-between gap-2 shrink-0 ${
            isDarkMode
              ? "bg-slate-900/60 border-slate-800 text-slate-300"
              : "bg-slate-50 border-slate-200/80 text-slate-600"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium truncate max-w-[160px]">
            <Leaf className="w-3 h-3 text-emerald-500 shrink-0" />
            <span className="truncate">{TAB_LABELS[activeTab]}</span>
          </span>
          <div className="flex items-center gap-3 font-mono tabular-nums text-[11px]">
            <span>
              <strong className="text-emerald-600 dark:text-emerald-400">
                {userPoints}
              </strong>{" "}
              Pts
            </span>
            <span>
              <strong className="text-slate-800 dark:text-slate-100">
                {sessionStats.totalWeightKg}
              </strong>{" "}
              kg
            </span>
            <span>
              <strong className="text-teal-600 dark:text-teal-400">
                {sessionStats.totalCo2eKg}
              </strong>{" "}
              kg CO₂e
            </span>
          </div>
        </div>

        {/* Quick Navigation Shortcuts */}
        <div
          className={`px-4 py-2 border-b flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 ${
            isDarkMode ? "border-slate-800/80" : "border-slate-100"
          }`}
        >
          {QUICK_NAV_SHORTCUTS.map((shortcut) => {
            const isCurrent = activeTab === shortcut.tab;
            return (
              <button
                key={shortcut.tab}
                type="button"
                onClick={() => onNavigateTab(shortcut.tab)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isCurrent
                    ? "bg-emerald-600 border-emerald-600 text-white"
                    : isDarkMode
                    ? "bg-slate-900 border-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                    : "bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                }`}
              >
                {shortcut.icon}
                <span>{shortcut.label}</span>
                {!isCurrent && <ArrowUpRight className="w-2.5 h-2.5 opacity-60" />}
              </button>
            );
          })}
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 border ${
                    isUser
                      ? "bg-emerald-600 border-emerald-600 text-white rounded-br-sm"
                      : isDarkMode
                      ? "bg-slate-900 border-slate-800 text-slate-100 rounded-bl-sm"
                      : "bg-slate-50 border-slate-200 text-slate-800 rounded-bl-sm"
                  }`}
                >
                  {isUser ? (
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  ) : msg.text ? (
                    <FormattedMessage content={msg.text} />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-0.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse [animation-delay:150ms]" />
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse [animation-delay:300ms]" />
                      <span className="ml-1">Menyusun jawaban...</span>
                    </div>
                  )}
                </div>

                <div
                  className={`mt-1 px-1 flex items-center gap-2 text-[10px] text-slate-400 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  <span className="tabular-nums">{msg.timestamp}</span>
                  {!isUser && msg.text && !msg.isStreaming && (
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span>Disalin</span>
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

          {/* Starter Quick Prompts */}
          {showStarterPrompts && (
            <div className="pt-1 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="w-3 h-3" />
                <span>Pertanyaan Populer</span>
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className={`text-left text-xs px-3 py-2 rounded-xl border transition-colors ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-800 text-slate-200 hover:border-emerald-500/50 hover:bg-slate-800/80"
                        : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60"
                    }`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error Banner with Retry */}
          {errorMessage && (
            <div
              role="alert"
              className={`rounded-xl border p-3 text-xs space-y-2 ${
                isDarkMode
                  ? "bg-rose-950/40 border-rose-800/60 text-rose-200"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedPrompt)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className={`p-3 border-t shrink-0 space-y-2 ${
            isDarkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div
            className={`flex items-end gap-2 rounded-xl border p-1.5 transition-colors focus-within:border-emerald-500 ${
              isDarkMode
                ? "bg-slate-950 border-slate-700"
                : "bg-white border-slate-300"
            }`}
          >
            <textarea
              ref={inputRef}
              id="virtual-assistant-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Tanya soal pilah 4 tong, Eco Enzim, MaggoCity BSF, atau progres Anda..."
              className="flex-1 resize-none bg-transparent px-2 py-1 text-[13px] outline-none max-h-32 placeholder:text-slate-400"
              disabled={isLoading}
            />
            {isLoading ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                title="Hentikan jawaban"
                className="p-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white shrink-0 transition-colors"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                id="virtual-assistant-send-btn"
                type="submit"
                disabled={!input.trim()}
                title="Kirim pesan"
                className="p-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
            <span>Enter untuk kirim • Shift+Enter baris baru</span>
            <span>Pilot: Blok M Square</span>
          </div>
        </form>
      </aside>
    </>
  );
};

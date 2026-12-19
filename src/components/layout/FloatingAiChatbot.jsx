'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Loader2,
  MessageSquareHeart,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const INITIAL_GREETING = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hello! I am CareSync AI Care Companion. Ask me about symptoms, CareSync bookings or memberships, or which verified doctor fits your needs (in English or বাংলা).',
  suggestedDepartment: null,
  isEmergency: false,
};

const QUICK_PROMPTS = [
  'I have a mild fever and headache',
  'How do CareSync memberships work?',
  'আমার স্কিনে র‍্যাশ হয়েছে, কোন ডাক্তার দেখাব?',
];

function renderFormattedText(text) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        const isBullet = /^[-*•]\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;
        const segments = content.split(/(\*\*[^*]+\*\*)/g);

        const rendered = segments.map((seg, idx) =>
          seg.startsWith('**') && seg.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-foreground">
              {seg.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{seg}</span>
          )
        );

        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{rendered}</span>
            </div>
          );
        }

        return <p key={i}>{rendered}</p>;
      })}
    </div>
  );
}

export function FloatingAiChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (open && scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, sending]);

  async function sendMessage(textToSend) {
    const trimmed = String(textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const apiPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await apiFetch('/api/ai/chat', {
        method: 'POST',
        body: { messages: apiPayload },
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          suggestedDepartment: res.suggestedDepartment || null,
          isEmergency: Boolean(res.isEmergency),
        },
      ]);
    } catch (err) {
      const msg = err.message || 'CareSync AI Companion is temporarily unavailable';
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            err.status === 400
              ? msg
              : 'I could not reach the AI service right now. You can browse verified specialists anytime from Find Specialists.',
          suggestedDepartment: null,
          isEmergency: false,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleReset() {
    setMessages([INITIAL_GREETING]);
    setInput('');
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="flex h-[510px] max-h-[calc(100dvh-5.75rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold leading-none">CareSync AI Chat</p>
                    <span className="h-2 w-2 rounded-full bg-emerald-300" />
                  </div>
                  <p className="mt-1 text-[11px] opacity-90">Fast Care Companion</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg p-1.5 text-primary-foreground/85 transition-colors hover:bg-white/15 cursor-pointer"
                  title="Start new conversation"
                  aria-label="Reset conversation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-primary-foreground/85 transition-colors hover:bg-white/15 cursor-pointer"
                  aria-label="Close chatbot"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Medical Disclaimer Strip */}
            <div className="flex items-center justify-between border-b border-border bg-muted/60 px-3 py-1.5 text-[11px] text-muted-foreground">
              <span>Informational care guidance only</span>
              <a href="tel:999" className="font-semibold text-destructive hover:underline">
                Emergency: 999
              </a>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                        isUser
                          ? 'rounded-br-sm bg-primary text-primary-foreground'
                          : msg.isEmergency
                            ? 'rounded-bl-sm border border-red-300 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950/60 dark:text-red-100'
                            : 'rounded-bl-sm border border-border bg-muted/60 text-foreground'
                      }`}
                    >
                      {msg.isEmergency && (
                        <p className="mb-1 flex items-center gap-1 font-bold text-red-600 dark:text-red-400">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Urgent Warning
                        </p>
                      )}
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        renderFormattedText(msg.content)
                      )}
                    </div>

                    {msg.suggestedDepartment && (
                      <Link
                        href={`/doctors?department=${msg.suggestedDepartment.slug}`}
                        onClick={() => setOpen(false)}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-primary/30 bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-secondary/80"
                      >
                        Browse {msg.suggestedDepartment.name} Doctors
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}

              {messages.length === 1 && !sending && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {sending && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>CareSync AI is replying...</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Footer Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-border bg-card p-2.5"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about health or CareSync..."
                disabled={sending}
                className="h-9 text-xs sm:text-sm"
              />
              <Button
                type="submit"
                size="icon"
                className="h-9 w-9 shrink-0"
                disabled={sending || !input.trim()}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circular Launcher at rest, smoothly expands to full pill on desktop hover */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close AI Chat' : 'Open CareSync AI Chat'}
        className="group flex h-12 items-center justify-center rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-lg ring-4 ring-primary/15 transition-all duration-300 hover:bg-primary/95 hover:shadow-xl cursor-pointer sm:h-14 sm:px-4"
      >
        <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
          {open ? (
            <X className="h-5 w-5" />
          ) : (
            <>
              <MessageSquareHeart className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
            </>
          )}
        </span>

        {!open && (
          <span className="hidden max-w-0 items-center overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 sm:flex sm:group-hover:ml-2.5 sm:group-hover:max-w-[180px] sm:group-hover:opacity-100">
            <span>AI Health Chat</span>
            <Badge
              variant="secondary"
              className="ml-2 bg-white/20 px-1.5 py-0 text-[10px] text-primary-foreground"
            >
              <Sparkles className="mr-0.5 h-2.5 w-2.5" />
              AI
            </Badge>
          </span>
        )}
      </button>
    </div>
  );
}

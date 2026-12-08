'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bot,
  X,
  Minus,
  Send,
  Loader2,
  Trash2,
  Sparkles,
  Pill,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Truck,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirebase } from '@/firebase/provider';
import { chatAction } from '@/app/actions/pharmacy';
import { cn } from '@/lib/utils';
import { i18n, getLocale, translateUnit, type AppLanguage } from '@/lib/i18n';

type RecommendedMed = {
  id: string;
  name: string;
  category?: string;
  dosage: string;
  unit_price: number;
  stock_qty: number;
  reorder_threshold?: number;
  prescription_required: boolean;
  unit?: string;
};

type OrderDetails = {
  medicineName: string;
  qty: number;
  totalPrice: number;
  deliveryDate: string;
};

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
  recommendedMedicines?: RecommendedMed[];
  orderId?: string;
  orderDetails?: OrderDetails;
};

function createWelcomeMessage(lang: AppLanguage): ChatMessage {
  return {
    id: `welcome-${Date.now()}`,
    role: 'assistant',
    content: i18n[lang].floatingAssistant.welcome,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function FloatingPharmacyAssistant() {
  const pathname = usePathname();
  const { user, isUserLoading, language } = useFirebase();

  const lang = language;
  const t = i18n[lang].floatingAssistant;
  const locale = getLocale(lang);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage(lang)]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isAuthRoute = pathname === '/login' || pathname === '/signup';
  const shouldRender = !isUserLoading && Boolean(user) && !isAuthRoute;

  const scrollToBottom = useCallback(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, isLoading, scrollToBottom]);

  // Keep initial welcome message synchronized if user has not started chatting yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [{ ...prev[0], content: i18n[lang].floatingAssistant.welcome }];
      }
      return prev;
    });
  }, [lang]);

  if (!shouldRender) {
    return null;
  }

  const handleClearChat = () => {
    if (isLoading) return;
    setMessages([createWelcomeMessage(lang)]);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const userTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historyPayload = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      content: m.content,
    }));

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: userTimestamp,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await chatAction(
        user?.uid || 'patient123',
        text,
        historyPayload,
        undefined,
        lang
      );

      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: result?.response || t.errorFallback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: Boolean((result as { error?: boolean })?.error),
        recommendedMedicines: result?.recommended_medicines,
        orderId: result?.order_id,
        orderDetails: result?.order_details,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: t.errorFallback,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label={t.title}
          className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[420px] h-[min(620px,calc(100vh-6.5rem))] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary to-indigo-600 text-white px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm shrink-0">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold truncate">{t.title}</h2>
                  <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse shrink-0" />
                </div>
                <p className="text-[10px] text-white/80 font-medium truncate">{t.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleClearChat}
                disabled={isLoading}
                title={t.clearChat}
                aria-label={t.clearChat}
                className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/15 rounded-lg"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                title={t.minimize}
                aria-label={t.minimize}
                className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/15 rounded-lg"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                title={t.close}
                aria-label={t.close}
                className="h-7 w-7 text-white/80 hover:text-white hover:bg-white/15 rounded-lg"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick-Action Suggestion Chips */}
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" /> {t.quickTitle}
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {t.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendMessage(chip)}
                  className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Conversation Stream */}
          <ScrollArea className="flex-1 min-h-0 bg-slate-50/40 px-3.5 py-3">
            <div className="space-y-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex flex-col',
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-none'
                        : msg.isError
                          ? 'bg-red-50 border border-red-200 text-red-800 rounded-tl-none'
                          : 'bg-white border border-slate-200/80 text-slate-700 rounded-tl-none'
                    )}
                  >
                    {msg.isError && (
                      <div className="flex items-center gap-1.5 font-bold text-[11px] mb-1 text-red-700">
                        <AlertTriangle className="h-3.5 w-3.5" /> {t.notice}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.content}</div>

                    {/* Grounded Medicine Recommendation Cards */}
                    {msg.role === 'assistant' &&
                      msg.recommendedMedicines &&
                      msg.recommendedMedicines.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                          {msg.recommendedMedicines.map((med) => {
                            const threshold = med.reorder_threshold ?? 10;
                            const isOut = med.stock_qty <= 0;
                            const isLow = !isOut && med.stock_qty < threshold;

                            return (
                              <div
                                key={med.id}
                                className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-900 text-xs flex items-center gap-1.5 truncate">
                                      <Pill className="h-3.5 w-3.5 text-primary shrink-0" />
                                      <span className="truncate">{med.name}</span>
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      {med.dosage}
                                      {med.unit ? ` • ${translateUnit(med.unit, lang)}` : ''}
                                    </p>
                                  </div>
                                  <span className="font-extrabold text-slate-900 text-xs shrink-0">
                                    ₹{med.unit_price.toFixed(2)}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <Badge
                                      className={cn(
                                        'border-none text-[10px] font-bold px-2 py-0.5',
                                        isOut
                                          ? 'bg-red-100 text-red-700'
                                          : isLow
                                            ? 'bg-orange-100 text-orange-700'
                                            : 'bg-emerald-100 text-emerald-700'
                                      )}
                                    >
                                      {isOut
                                        ? t.outOfStock
                                        : isLow
                                          ? `${t.lowStock}: ${med.stock_qty}`
                                          : `${t.inStock}: ${med.stock_qty}`}
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        'text-[10px] font-bold px-2 py-0.5',
                                        med.prescription_required
                                          ? 'border-red-200 bg-red-50 text-red-700'
                                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      )}
                                    >
                                      {med.prescription_required ? t.rxRequired : t.otc}
                                    </Badge>
                                  </div>

                                  <Link
                                    href="/chat"
                                    onClick={() => setIsOpen(false)}
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                                  >
                                    {t.findInFinder}
                                    <ArrowUpRight className="h-3 w-3" />
                                  </Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                    {/* Confirmed Order Card */}
                    {msg.role === 'assistant' && msg.orderId && msg.orderDetails && (
                      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> {t.orderConfirmed}
                          </span>
                          <Badge variant="outline" className="text-[10px] font-mono bg-white">
                            {msg.orderId}
                          </Badge>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-700">
                          {msg.orderDetails.medicineName} × {msg.orderDetails.qty} — ₹
                          {msg.orderDetails.totalPrice.toFixed(2)}
                        </p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Truck className="h-3 w-3" /> {t.arriving}:{' '}
                          {new Date(msg.orderDetails.deliveryDate).toLocaleDateString(locale)}
                        </p>
                      </div>
                    )}

                    <div
                      className={cn(
                        'mt-1.5 text-[9px] font-semibold uppercase tracking-wider',
                        msg.role === 'user' ? 'text-white/70 text-right' : 'text-slate-400'
                      )}
                    >
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-3.5 py-2.5 shadow-sm flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                    <span className="text-[11px] font-semibold text-slate-500">{t.thinking}</span>
                  </div>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>
          </ScrollArea>

          {/* Footer Input & Safety Disclaimer */}
          <div className="p-3 bg-white border-t border-slate-100 space-y-2 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                disabled={isLoading}
                className="flex-1 h-9 text-xs bg-slate-50 border-slate-200 focus-visible:ring-primary/30"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input.trim()}
                aria-label="Send message"
                className="h-9 w-9 rounded-xl shrink-0 bg-primary hover:bg-primary/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
            <p className="text-[10px] text-slate-400 leading-tight flex items-start gap-1">
              <ShieldAlert className="h-3 w-3 shrink-0 mt-0.5 text-slate-400" />
              <span>{t.disclaimer}</span>
            </p>
          </div>
        </section>
      )}

      {/* Floating Bottom-Right Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={t.triggerLabel}
        className={cn(
          'fixed bottom-5 right-4 sm:right-5 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-white shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#2541E5] focus:ring-offset-2',
          isOpen
            ? 'bg-slate-800 hover:bg-slate-900'
            : 'bg-gradient-to-r from-[#2541E5] to-[#4F46E5] shadow-indigo-500/30'
        )}
      >
        <div className="relative flex items-center justify-center bg-white/15 p-1.5 rounded-xl">
          {isOpen ? <X className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </div>
        <div className="text-left leading-tight hidden sm:block">
          <p className="text-xs font-bold tracking-tight">
            {isOpen ? t.close : t.triggerLabel}
          </p>
          {!isOpen && (
            <p className="text-[10px] font-semibold text-indigo-100 flex items-center gap-1 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 inline-block" />
              {t.online}
            </p>
          )}
        </div>
      </button>
    </>
  );
}

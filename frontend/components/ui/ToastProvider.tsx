"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Info,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "error" | "warning" | "info" | "passport";

interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
}

interface ToastContextValue {
  toast: (opts: Omit<ToastItem, "id">) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider />");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<{
    opts: ConfirmOptions;
    resolve: (v: boolean) => void;
  } | null>(null);

  const toast = useCallback((opts: Omit<ToastItem, "id">) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setItems((prev) => [...prev.slice(-3), { ...opts, id }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismiss = (id: string) =>
    setItems((prev) => prev.filter((item) => item.id !== id));

  const confirm = useCallback((opts: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setDialog({ opts, resolve });
    });
  }, []);

  const closeDialog = (result: boolean) => {
    if (dialog) {
      dialog.resolve(result);
      setDialog(null);
    }
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Styled Toast Notification Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 w-[min(390px,calc(100vw-2rem))] pointer-events-none"
      >
        <AnimatePresence>
          {items.map((item) => {
            const Icon =
              item.tone === "success"
                ? CheckCircle2
                : item.tone === "error"
                ? ShieldAlert
                : item.tone === "warning"
                ? AlertTriangle
                : item.tone === "passport"
                ? FileCheck2
                : Info;

            const borderTone =
              item.tone === "success"
                ? "border-moss/40"
                : item.tone === "error"
                ? "border-terracotta/55"
                : item.tone === "warning"
                ? "border-ochre/55"
                : item.tone === "passport"
                ? "border-blue/50"
                : "border-rule-strong";

            const iconBg =
              item.tone === "success"
                ? "text-moss bg-moss-soft"
                : item.tone === "error"
                ? "text-terracotta-deep bg-terracotta-soft"
                : item.tone === "warning"
                ? "text-ochre-text bg-ochre-soft"
                : item.tone === "passport"
                ? "text-slate bg-slate-soft"
                : "text-basalt bg-limestone";

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "pointer-events-auto flex items-start gap-3 rounded-2xl border bg-alabaster/95 p-3.5 shadow-[var(--shadow-float)] backdrop-blur-md",
                  borderTone
                )}
              >
                <div
                  className={cn(
                    "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                    iconBg
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="text-sm font-semibold text-basalt leading-snug">
                    {item.title}
                  </div>
                  {item.description && (
                    <div className="text-xs text-mortar mt-0.5 leading-relaxed">
                      {item.description}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  className="rounded-lg p-1 text-stone hover:text-basalt hover:bg-sand cursor-pointer shrink-0"
                  aria-label="Close notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Confirmation Modal Dialog */}
      <AnimatePresence>
        {dialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d1816]/55 p-4 backdrop-blur-[3px]"
            onClick={() => closeDialog(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-rule-strong bg-alabaster p-6 shadow-[var(--shadow-float)] space-y-4"
            >
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-basalt">
                  {dialog.opts.title}
                </h3>
                <p className="text-sm text-mortar leading-relaxed">
                  {dialog.opts.description}
                </p>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => closeDialog(false)}
                  className="h-10 rounded-xl border border-rule-strong bg-paper px-4 text-sm font-medium text-basalt hover:bg-sand cursor-pointer"
                >
                  {dialog.opts.cancelLabel ?? "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => closeDialog(true)}
                  className={cn(
                    "h-10 rounded-xl px-5 text-sm font-semibold cursor-pointer transition-all hover:opacity-92 shadow-sm",
                    dialog.opts.tone === "danger"
                      ? "bg-terracotta-solid text-white"
                      : "bg-moss-solid text-on-solid"
                  )}
                >
                  {dialog.opts.confirmLabel ?? "Confirm"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { MaterialClass } from "@/types";
import { MATERIAL_CATALOG } from "@/lib/calculations";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:translate-y-[1px]",
  {
    variants: {
      variant: {
        primary:
          "bg-basalt text-alabaster hover:bg-moss shadow-[0_1px_0_rgba(30,29,26,0.2)] hover:shadow-[3px_3px_0_rgba(40,86,67,0.28)]",
        terracotta:
          "bg-terracotta text-alabaster hover:bg-terracotta-deep shadow-[0_1px_0_rgba(160,56,31,0.3)] hover:shadow-[3px_3px_0_rgba(196,74,45,0.28)]",
        moss:
          "bg-moss text-alabaster hover:bg-moss-light shadow-[0_1px_0_rgba(40,86,67,0.3)] hover:shadow-[3px_3px_0_rgba(40,86,67,0.24)]",
        outline:
          "border border-rule-strong bg-alabaster text-basalt hover:bg-limestone hover:border-basalt/40",
        ghost: "text-mortar hover:bg-limestone/80 hover:text-basalt",
        subtle: "bg-limestone text-basalt hover:bg-sand",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-md",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-sm font-medium",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-rule bg-alabaster shadow-[var(--shadow-paper)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  className,
  tone = "neutral",
  children,
}: {
  className?: string;
  tone?: "neutral" | "moss" | "terracotta" | "ochre" | "slate" | "basalt";
  children: React.ReactNode;
}) {
  const styles = {
    neutral: "bg-limestone text-mortar border-rule",
    moss: "bg-moss-soft text-moss border-moss/25",
    terracotta: "bg-terracotta-soft text-terracotta-deep border-terracotta/25",
    ochre: "bg-ochre-soft text-[#8C5E12] border-ochre/30",
    slate: "bg-slate-soft text-slate border-slate/25",
    basalt: "bg-basalt text-alabaster border-basalt",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em]",
        styles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function MaterialPill({
  materialClass,
  compact = false,
  className,
}: {
  materialClass: MaterialClass;
  compact?: boolean;
  className?: string;
}) {
  const meta = MATERIAL_CATALOG[materialClass];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        className
      )}
      style={{
        backgroundColor: meta.softBg,
        borderColor: meta.border,
        color: meta.color,
      }}
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-lg border border-rule-strong bg-alabaster px-3 text-sm text-basalt placeholder:text-pebble focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/15 transition-colors",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-lg border border-rule-strong bg-alabaster px-3 py-2 text-sm text-basalt placeholder:text-pebble focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/15 transition-colors",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block font-mono text-[10.5px] uppercase tracking-[0.12em] text-stone mb-1.5",
        className
      )}
      {...props}
    />
  );
}

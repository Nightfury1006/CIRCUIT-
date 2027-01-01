"use client";

import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { MaterialClass } from "@/types";
import { MATERIAL_CATALOG } from "@/lib/calculations";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium tracking-[-0.005em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/50 disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:translate-y-[1px]",
  {
    variants: {
      variant: {
        primary:
          "bg-basalt text-paper hover:opacity-90 border border-basalt shadow-sm",
        terracotta:
          "bg-terracotta-solid text-white hover:opacity-92 border border-terracotta-solid",
        moss:
          "bg-moss-solid text-on-solid hover:bg-moss-light border border-moss-solid shadow-sm",
        lime:
          "bg-lime text-lime-ink hover:opacity-92 border border-lime font-semibold",
        outline:
          "border border-rule-strong bg-alabaster text-basalt hover:bg-sand/70 hover:border-emerald/60",
        ghost: "text-mortar hover:bg-sand/70 hover:text-basalt",
        subtle: "bg-limestone text-basalt border border-rule hover:bg-sand",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-4 text-[13px]",
        lg: "h-11 px-5 text-sm font-medium",
        icon: "h-8 w-8 p-0",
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

/**
 * Refined environmental-tech panel with subtle shadow & crisp border.
 */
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
  tone?: "neutral" | "moss" | "terracotta" | "ochre" | "slate" | "basalt" | "olive" | "lime";
  children: React.ReactNode;
}) {
  const styles = {
    neutral: "bg-limestone text-mortar border-rule",
    moss: "bg-moss-soft text-moss border-emerald/30",
    lime: "bg-lime/20 text-basalt border-lime/55",
    terracotta: "bg-terracotta-soft text-terracotta-deep border-terracotta/30",
    ochre: "bg-ochre-soft text-ochre-text border-ochre/35",
    slate: "bg-slate-soft text-slate border-slate/30",
    olive: "bg-olive-soft text-olive border-olive/30",
    basalt: "bg-basalt text-paper border-basalt",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] leading-tight whitespace-nowrap",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium whitespace-nowrap text-basalt",
        className
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${meta.color} 15%, var(--c-alabaster))`,
        borderColor: `color-mix(in srgb, ${meta.color} 42%, var(--c-rule))`,
      }}
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      <span>{compact ? meta.shortLabel : meta.label}</span>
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
      "h-9 w-full rounded-lg border border-rule-strong bg-paper px-3 text-[13px] text-basalt placeholder:text-pebble focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25 transition-colors",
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
      "w-full rounded-lg border border-rule-strong bg-paper px-3 py-2 text-[13px] text-basalt placeholder:text-pebble focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/25 transition-colors",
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
        "block font-mono text-[10px] uppercase tracking-[0.12em] text-stone mb-1.5",
        className
      )}
      {...props}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-rule-strong bg-paper/60 px-6 py-10 text-center space-y-2.5">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-rule bg-alabaster text-emerald">
        {icon}
      </div>
      <div className="font-display text-lg font-semibold text-basalt">{title}</div>
      <p className="text-xs text-mortar max-w-sm mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  code,
  title,
  subtitle,
  action,
  className,
}: {
  code?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-rule",
        className
      )}
    >
      <div className="space-y-1">
        {code && (
          <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-moss">
            {code}
          </div>
        )}
        <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-basalt leading-tight">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-mortar">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

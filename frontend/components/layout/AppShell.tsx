"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowLeftRight,
  Bell,
  Boxes,
  ChevronDown,
  LayoutDashboard,
  MapPin,
  Menu,
  ScanEye,
  X,
} from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { useAuth } from "@/components/layout/Providers";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis", label: "Analyze Pile", icon: ScanEye },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/marketplace", label: "Marketplace", icon: ArrowLeftRight },
  { href: "/recyclers", label: "Map", icon: MapPin },
  { href: "/analytics", label: "Impact", icon: Activity },
];

const MORE_NAV = [
  { href: "/projects", label: "Project Demand" },
  { href: "/requests", label: "Requests & Deals" },
  { href: "/admin", label: "Admin Console" },
  { href: "/how-it-works", label: "Architecture" },
];

const ROLE_LABELS: Record<UserRole, string> = {
  construction_site: "Construction Site",
  recycler: "Recycler",
  project_owner: "Project Owner",
  admin: "Admin",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, role, setRole, unreadNotifications } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-limestone/65 border-r border-rule">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-rule shrink-0">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <CircuitLogo size="sm" />
        </Link>
        <button
          type="button"
          className="lg:hidden rounded-md p-1.5 text-mortar hover:bg-sand"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-basalt"
                  : "text-mortar hover:bg-sand/55 hover:text-basalt"
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-nav"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-alabaster border border-rule-strong"
                />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 relative z-10 shrink-0",
                  active ? "text-moss" : "text-stone"
                )}
              />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}

        {/* Quiet expandable secondary pages */}
        <div className="pt-4 mt-4 border-t border-rule/80">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs text-stone hover:text-basalt cursor-pointer"
          >
            <span>More</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                moreOpen && "rotate-180"
              )}
            />
          </button>
          {moreOpen && (
            <div className="space-y-0.5 mt-1">
              {MORE_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-xs transition-colors",
                    pathname === item.href
                      ? "bg-alabaster text-basalt font-medium"
                      : "text-mortar hover:bg-sand/50 hover:text-basalt"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Role select + User */}
      <div className="p-4 border-t border-rule space-y-3 shrink-0">
        <div>
          <label
            htmlFor="role-select"
            className="block text-[11px] text-stone mb-1"
          >
            View as
          </label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-9 w-full rounded-lg border border-rule-strong bg-alabaster px-2.5 text-xs text-basalt focus:border-moss focus:outline-none"
          >
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-alabaster transition-colors"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-moss text-alabaster font-mono text-xs">
            {user.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-basalt">
              {user.name}
            </div>
            <div className="truncate text-[11px] text-stone">
              {user.organizationName}
            </div>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-basalt/35 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-rule bg-paper/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-rule bg-alabaster p-2 text-basalt"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs text-stone">
              {ROLE_LABELS[role]} view
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rule bg-alabaster text-mortar hover:text-basalt transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-terracotta text-[9px] font-mono text-alabaster">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              href="/analysis"
              className="inline-flex items-center gap-1.5 rounded-lg bg-moss px-3.5 py-2 text-xs font-medium text-alabaster hover:bg-moss-light transition-colors"
            >
              <ScanEye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Analyze Pile</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 max-w-[1320px] w-full mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

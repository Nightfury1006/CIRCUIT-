"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowLeftRight,
  Bell,
  Boxes,
  HardHat,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  Recycle,
  ScanEye,
  ShieldCheck,
  X,
} from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { getRoleDashboardPath, useAuth } from "@/components/layout/Providers";
import { ThemeToggle } from "@/components/layout/ThemeProvider";
import { LanguageSelector, useLanguage } from "@/components/layout/LanguageProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, logout, unreadNotifications } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = getRoleDashboardPath(role);

  const roleMeta: Record<
    UserRole,
    { label: string; desc: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    construction_site: { label: t.roleSite, desc: t.roleSiteDesc, icon: HardHat },
    recycler: { label: t.roleRecycler, desc: t.roleRecyclerDesc, icon: Recycle },
    project_owner: { label: t.roleBuyer, desc: t.roleBuyerDesc, icon: PackageCheck },
    admin: { label: t.roleAdmin, desc: t.roleAdminDesc, icon: ShieldCheck },
  };

  const activeMeta = roleMeta[role];
  const RoleIcon = activeMeta.icon;

  // Strictly show only navigation items authorised for the signed-in user's role
  const navItems = (() => {
    const base = [{ href: dashboardHref, label: t.navDashboard, icon: LayoutDashboard }];
    if (role === "construction_site") {
      return [
        ...base,
        { href: "/analysis", label: t.navAnalyser, icon: ScanEye },
        { href: "/inventory", label: t.navLedger, icon: Boxes },
        { href: "/recyclers", label: t.navMap, icon: MapPin },
        { href: "/requests", label: t.navTransactions, icon: ArrowLeftRight },
      ];
    }
    if (role === "recycler") {
      return [
        ...base,
        { href: "/recyclers", label: t.navMap, icon: MapPin },
        { href: "/marketplace", label: t.navExchange, icon: ArrowLeftRight },
        { href: "/requests", label: t.navTransactions, icon: Boxes },
      ];
    }
    if (role === "project_owner") {
      return [
        ...base,
        { href: "/marketplace", label: t.navExchange, icon: ArrowLeftRight },
        { href: "/recyclers", label: t.navMap, icon: MapPin },
        { href: "/requests", label: t.navTransactions, icon: Boxes },
      ];
    }
    // admin
    return [
      ...base,
      { href: "/inventory", label: t.navLedger, icon: Boxes },
      { href: "/marketplace", label: t.navExchange, icon: ArrowLeftRight },
      { href: "/recyclers", label: t.navMap, icon: MapPin },
      { href: "/analytics", label: t.navImpact, icon: Activity },
    ];
  })();

  const handleLogout = () => {
    logout();
    toast({
      tone: "info",
      title: t.signOut,
      description: "You have been safely signed out of CIRCUIT.",
    });
    router.push("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest text-[#E8ECE8] border-r border-white/10">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
          <CircuitLogo size="sm" showWordmark={false} />
          <div className="leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-white block">
              CIRCUIT
            </span>
            <span className="text-[10px] text-[#7DD6B2] block mt-0.5">
              {activeMeta.label}
            </span>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10 cursor-pointer"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Assigned Role Identity Card (Read-only — NO role switcher) */}
      <div className="px-4 py-4 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 rounded-xl bg-white/8 border border-white/12 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7DD6B2]/20 text-[#7DD6B2]">
            <RoleIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {activeMeta.label}
            </div>
            <div className="text-[11px] text-[#C3CFCB] truncate">
              {activeMeta.desc}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== dashboardHref && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "text-[#102522]"
                  : "text-[#D4DFDC] hover:bg-white/10 hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-nav"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#D5E7DC] dark:bg-[#7DD6B2] shadow-[0_6px_18px_-4px_rgba(125,214,178,0.4)]"
                />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 relative z-10 shrink-0",
                  active ? "text-[#183C3A]" : "text-[#7DD6B2]/85"
                )}
              />
              <span className="relative z-10 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Signed-in User + Sign Out */}
      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-xl bg-white/6 hover:bg-white/12 p-2.5 transition-colors"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8A66A] text-[#183C3A] text-xs font-bold">
            {user.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-white">
              {user.name}
            </div>
            <div className="truncate text-[11px] text-[#B6C7C2]">
              {user.organizationName}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs font-medium text-[#E8ECE8] hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t.signOut}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#0d1816]/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-rule bg-paper/90 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-rule-strong bg-alabaster p-2 text-basalt cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2.5 w-2.5 rounded-full bg-moss shrink-0" />
              <span className="text-sm font-semibold text-basalt truncate">
                {activeMeta.label}
              </span>
              <span className="hidden sm:inline text-pebble">·</span>
              <span className="hidden sm:inline text-xs text-stone truncate">
                {user.organizationName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector />
            <ThemeToggle />
            <Link
              href="/notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-rule-strong bg-alabaster text-mortar hover:text-basalt hover:border-moss transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta-solid px-1 text-[9px] font-semibold text-white">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-[1360px] w-full mx-auto">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

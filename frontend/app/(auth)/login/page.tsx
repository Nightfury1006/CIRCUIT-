"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HardHat, PackageCheck, Recycle, ShieldCheck } from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { ThemeToggle } from "@/components/layout/ThemeProvider";
import { LanguageSelector, useLanguage } from "@/components/layout/LanguageProvider";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { getRoleDashboardPath, useAuth } from "@/components/layout/Providers";
import { useToast } from "@/components/ui/ToastProvider";
import { DEMO_USERS } from "@/lib/mock-data";
import { loginApi } from "@/lib/api/endpoints";
import type { User, UserRole } from "@/types";

const ACCOUNTS_LIST: Array<{
  user: User;
  roleLabel: string;
  city: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { user: DEMO_USERS.construction_site, roleLabel: "Site Manager", city: "Mumbai", icon: HardHat },
  { user: DEMO_USERS.recycler, roleLabel: "Recycler", city: "Pune", icon: Recycle },
  { user: DEMO_USERS.project_owner, roleLabel: "Buyer", city: "Bengaluru", icon: PackageCheck },
  { user: DEMO_USERS.admin, roleLabel: "Admin", city: "Hyderabad", icon: ShieldCheck },
];

export default function LoginPage() {
  const router = useRouter();
  const { loginAs } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [email, setEmail] = useState(DEMO_USERS.construction_site.email);
  const [password, setPassword] = useState("circuit2027");
  const [submitting, setSubmitting] = useState(false);

  const resolveUserByEmail = (addr: string): User | null => {
    const clean = addr.trim().toLowerCase();
    return (
      Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === clean) ??
      null
    );
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 4) {
      toast({
        tone: "error",
        title: "Invalid credentials",
        description: "Please enter a valid work email and password.",
      });
      return;
    }

    const matched = resolveUserByEmail(email);
    if (!matched) {
      toast({
        tone: "error",
        title: "Account not found",
        description: "Use one of the authorised demo accounts below to sign in.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginApi({
        email: matched.email,
        password,
        role: matched.role as UserRole,
      });
      loginAs(matched, (res as { access_token?: string }).access_token);
      toast({
        tone: "success",
        title: `Welcome, ${matched.name}`,
        description: `Opening your ${matched.organizationName} workspace.`,
      });
      router.push(getRoleDashboardPath(matched.role));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper bg-draft-grid flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-rule-strong bg-alabaster shadow-[var(--shadow-float)]">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 hidden md:flex flex-col justify-between p-8 bg-forest text-[#E8ECE8]">
          <Link href="/" className="flex items-center gap-2.5">
            <CircuitLogo size="sm" showWordmark={false} />
            <span className="font-display text-xl font-bold text-white">CIRCUIT</span>
          </Link>

          <div className="my-6 overflow-hidden rounded-2xl border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/material-hero.jpg"
              alt="Recycled construction materials"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-lg font-semibold text-white leading-snug">
              Role-secured access for India&apos;s circular C&amp;D network.
            </div>
            <p className="text-xs text-[#C3CFCB]">
              Each signed-in account routes directly to its authorised dashboard.
            </p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="md:hidden">
              <CircuitLogo size="sm" />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <LanguageSelector />
              <ThemeToggle />
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-basalt">
              {t.loginTitle}
            </h1>
            <p className="text-sm text-mortar">{t.loginSub}</p>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <Label htmlFor="login-email">{t.loginEmail}</Label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="login-pass">{t.loginPassword}</Label>
              <Input
                id="login-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              variant="moss"
              size="lg"
              className="w-full rounded-xl shadow-[var(--shadow-glow)]"
              disabled={submitting}
            >
              {submitting ? "Signing in…" : t.loginButton}
            </Button>
          </form>

          {/* Authorised demo accounts quick-fill */}
          <div className="space-y-2.5 pt-3 border-t border-rule">
            <div className="text-xs font-medium text-stone">
              {t.demoAccountsTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ACCOUNTS_LIST.map((acc) => {
                const Icon = acc.icon;
                const active = email.toLowerCase() === acc.user.email.toLowerCase();
                return (
                  <button
                    key={acc.user.email}
                    type="button"
                    onClick={() => setEmail(acc.user.email)}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-moss bg-moss-soft/75"
                        : "border-rule bg-paper hover:border-rule-strong"
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-alabaster text-moss border border-rule">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-basalt truncate">
                        {acc.user.name} · {acc.roleLabel}
                      </div>
                      <div className="text-[10.5px] text-stone truncate">
                        {acc.city} · {acc.user.email}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-stone text-center">
            New organisation?{" "}
            <Link href="/register" className="text-moss font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

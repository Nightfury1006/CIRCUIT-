"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getRoleDashboardPath, useAuth } from "@/components/layout/Providers";
import { useToast } from "@/components/ui/ToastProvider";
import { useLanguage } from "@/components/layout/LanguageProvider";
import type { UserRole } from "@/types";

export function RoleGuard({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, role, hydrated } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const warnedRef = useRef(false);

  useEffect(() => {
    if (!hydrated) return;

    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    if (!allowed.includes(role)) {
      if (!warnedRef.current) {
        warnedRef.current = true;
        toast({
          tone: "error",
          title: t.accessDeniedTitle,
          description: t.accessDeniedDesc,
        });
      }
      router.replace(getRoleDashboardPath(role));
    }
  }, [hydrated, isAuthenticated, role, allowed, router, toast, t]);

  if (!hydrated) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-sm text-stone">
        Verifying session…
      </div>
    );
  }

  if (!isAuthenticated) return null;

  if (!allowed.includes(role)) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-center px-6">
        <div className="h-12 w-12 rounded-2xl bg-terracotta-soft text-terracotta-deep flex items-center justify-center">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-basalt">{t.accessDeniedTitle}</h2>
        <p className="text-sm text-mortar max-w-sm">{t.accessDeniedDesc}</p>
      </div>
    );
  }

  return <>{children}</>;
}

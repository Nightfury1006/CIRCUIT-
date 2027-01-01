"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRoleDashboardPath, useAuth } from "@/components/layout/Providers";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { isAuthenticated, role, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    router.replace(getRoleDashboardPath(role));
  }, [hydrated, isAuthenticated, role, router]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center text-sm text-stone">
      Opening your authorised workspace…
    </div>
  );
}

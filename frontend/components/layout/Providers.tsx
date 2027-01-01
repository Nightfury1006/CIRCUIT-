"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { DEMO_USERS } from "@/lib/mock-data";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { LanguageProvider } from "@/components/layout/LanguageProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import type { User, UserRole } from "@/types";

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case "construction_site":
      return "/dashboard/site";
    case "recycler":
      return "/dashboard/recycler";
    case "project_owner":
      return "/dashboard/buyer";
    case "admin":
      return "/dashboard/admin";
  }
}

interface AuthContextValue {
  user: User;
  role: UserRole;
  isAuthenticated: boolean;
  hydrated: boolean;
  loginAs: (user: User, token?: string) => void;
  logout: () => void;
  unreadNotifications: number;
  clearNotifications: () => void;
  /** Kept only for legacy internal callers; does NOT expose a UI role switcher */
  setRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <Providers />");
  return ctx;
}

const SESSION_KEY = "circuit_auth_session";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [user, setUser] = useState<User>(DEMO_USERS.construction_site);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as User;
        if (parsed && parsed.role && parsed.email) {
          setUser(parsed);
          setIsAuthenticated(true);
        }
      }
    } catch {
      // ignore invalid session
    } finally {
      setHydrated(true);
    }
  }, []);

  const loginAs = (nextUser: User, token?: string) => {
    setUser(nextUser);
    setIsAuthenticated(true);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      if (token) window.localStorage.setItem("circuit_access_token", token);
    } catch {
      // ignore
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.localStorage.removeItem("circuit_access_token");
    } catch {
      // ignore
    }
  };

  const setRole = (next: UserRole) => {
    loginAs(DEMO_USERS[next]);
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <QueryClientProvider client={queryClient}>
            <MotionConfig reducedMotion="user">
              <AuthContext.Provider
                value={{
                  user,
                  role: user.role,
                  isAuthenticated,
                  hydrated,
                  loginAs,
                  logout,
                  unreadNotifications,
                  clearNotifications: () => setUnreadNotifications(0),
                  setRole,
                }}
              >
                {children}
              </AuthContext.Provider>
            </MotionConfig>
          </QueryClientProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

"use client";

import React, { createContext, useContext, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { DEMO_USERS } from "@/lib/mock-data";
import type { User, UserRole } from "@/types";

interface AuthContextValue {
  user: User;
  role: UserRole;
  setRole: (role: UserRole) => void;
  setUser: (user: User) => void;
  unreadNotifications: number;
  clearNotifications: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <Providers />");
  return ctx;
}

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

  const [role, setRoleState] = useState<UserRole>("construction_site");
  const [user, setUser] = useState<User>(DEMO_USERS.construction_site);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const setRole = (next: UserRole) => {
    setRoleState(next);
    setUser(DEMO_USERS[next]);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <AuthContext.Provider
          value={{
            user,
            role,
            setRole,
            setUser,
            unreadNotifications,
            clearNotifications: () => setUnreadNotifications(0),
          }}
        >
          {children}
        </AuthContext.Provider>
      </MotionConfig>
    </QueryClientProvider>
  );
}

"use client";

import React, { useEffect, useState, createContext, useContext } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider />");
  return ctx;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("circuit-theme");
      const resolved: Theme =
        saved === "light" || saved === "dark" ? saved : "light";
      setThemeState(resolved);
      document.documentElement.classList.toggle("dark", resolved === "dark");
    } catch {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const applyTheme = (next: Theme) => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    root.classList.toggle("dark", next === "dark");
    setThemeState(next);
    try {
      localStorage.setItem("circuit-theme", next);
    } catch {
      // ignore storage errors
    }
    window.setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 260);
  };

  const toggleTheme = () => applyTheme(theme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme: applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeToggle({
  className,
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted ? theme === "dark" : false;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "group inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rule-strong bg-alabaster px-2.5 text-xs font-medium text-mortar hover:border-moss hover:text-basalt transition-colors cursor-pointer",
        !showLabel && "w-9 px-0",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-ochre transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 text-forest transition-transform duration-300 group-hover:-rotate-12" />
      )}
      {showLabel && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}

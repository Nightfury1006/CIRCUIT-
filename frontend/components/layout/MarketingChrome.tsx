"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { ThemeToggle } from "@/components/layout/ThemeProvider";
import { LanguageSelector, useLanguage } from "@/components/layout/LanguageProvider";
import { Button } from "@/components/ui/primitives";

export function MarketingNav() {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-rule/80 bg-paper/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 lg:px-8">
        <Link href="/">
          <CircuitLogo subtitle />
        </Link>

        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-rule bg-alabaster/80 p-1">
          <Link
            href="/#ecosystem"
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-basalt bg-moss-soft border border-moss/20 whitespace-nowrap transition-colors"
          >
            {t.navEcosystem}
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full px-4 py-1.5 text-xs font-medium text-mortar hover:text-basalt hover:bg-sand/70 whitespace-nowrap transition-colors"
          >
            {t.navPlatform}
          </Link>
          <Link
            href="/marketplace"
            className="rounded-full px-4 py-1.5 text-xs font-medium text-mortar hover:text-basalt hover:bg-sand/70 whitespace-nowrap transition-colors"
          >
            {t.navExchange}
          </Link>
          <Link
            href="/recyclers"
            className="rounded-full px-4 py-1.5 text-xs font-medium text-mortar hover:text-basalt hover:bg-sand/70 whitespace-nowrap transition-colors"
          >
            {t.navMap}
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSelector />
          <ThemeToggle />
          <Link href="/login" className="hidden sm:inline-block shrink-0">
            <Button variant="outline" size="sm" className="rounded-full whitespace-nowrap">
              {t.signIn}
            </Button>
          </Link>
          <Link href="/dashboard" className="hidden sm:inline-block shrink-0">
            <Button variant="moss" size="sm" className="rounded-full whitespace-nowrap shadow-[var(--shadow-glow)]">
              {t.exploreCta}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-rule bg-limestone/80">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-7">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <CircuitLogo size="sm" />
            <p className="text-xs text-stone max-w-sm">{t.footerTag}</p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-mortar">
            <Link href="/dashboard" className="hover:text-moss transition-colors">{t.navPlatform}</Link>
            <Link href="/analysis" className="hover:text-moss transition-colors">{t.navAnalyser}</Link>
            <Link href="/marketplace" className="hover:text-moss transition-colors">{t.navExchange}</Link>
            <Link href="/recyclers" className="hover:text-moss transition-colors">{t.navMap}</Link>
            <Link href="/login" className="hover:text-moss transition-colors">{t.signIn}</Link>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-rule flex flex-wrap justify-between gap-2 text-[11px] text-pebble">
          <span>{t.ecoSite} → {t.ecoAi} → {t.ecoSort} → {t.ecoRecycler} → {t.ecoProducts} → {t.ecoBuyer}</span>
          <span>© 2027 CIRCUIT India</span>
        </div>
      </div>
    </footer>
  );
}

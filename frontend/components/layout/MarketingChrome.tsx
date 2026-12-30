"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { Button } from "@/components/ui/primitives";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule/70 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:px-8">
        <Link href="/">
          <CircuitLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm text-mortar">
          <Link href="/#demo" className="hover:text-basalt transition-colors">
            AI Demo
          </Link>
          <Link href="/#how-it-works" className="hover:text-basalt transition-colors">
            How it works
          </Link>
          <Link href="/marketplace" className="hover:text-basalt transition-colors">
            Marketplace
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:inline-block">
            <Button variant="ghost" size="sm">
              Sign in
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              Open App
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-rule bg-limestone/45">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <CircuitLogo size="sm" />
            <p className="text-xs text-stone max-w-xs">
              Measure construction waste, find nearby recyclers, and track verified reuse.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-mortar">
            <Link href="/dashboard" className="hover:text-basalt">Dashboard</Link>
            <Link href="/analysis" className="hover:text-basalt">AI Studio</Link>
            <Link href="/marketplace" className="hover:text-basalt">Marketplace</Link>
            <Link href="/recyclers" className="hover:text-basalt">Recycler Map</Link>
            <Link href="/analytics" className="hover:text-basalt">Impact</Link>
            <Link href="/how-it-works" className="hover:text-basalt">Architecture</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

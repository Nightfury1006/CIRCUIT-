"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Compass, HardHat, Recycle, UserCheck } from "lucide-react";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useAuth } from "@/components/layout/Providers";
import { loginApi } from "@/lib/api/endpoints";
import { loginSchema, type LoginFormValues } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const ROLES: Array<{ value: UserRole; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: "construction_site", label: "Site", icon: HardHat },
  { value: "recycler", label: "Recycler", icon: Recycle },
  { value: "project_owner", label: "Project", icon: Compass },
  { value: "admin", label: "Admin", icon: UserCheck },
];

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "a.mehta@meridianbuild.in",
      password: "••••••••",
      role: "construction_site",
    },
  });

  const selectedRole = form.watch("role");

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      await loginApi(values);
      setRole(values.role);
      router.push("/dashboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper bg-draft-grid flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 overflow-hidden rounded-2xl border border-rule-strong bg-alabaster shadow-[var(--shadow-float)]">
        <div className="md:col-span-5 relative hidden md:flex flex-col justify-between p-7 bg-limestone/80 border-r border-rule">
          <Link href="/">
            <CircuitLogo subtitle />
          </Link>
          <div className="my-6 overflow-hidden rounded-xl border border-rule">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/material-hero.jpg"
              alt="Construction materials flat lay"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <div className="space-y-1.5">
            <div className="font-serif text-lg text-basalt leading-snug">
              One platform, four verified perspectives.
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone">
              JWT Auth via POST /api/v1/auth/login
            </div>
          </div>
        </div>

        <div className="md:col-span-7 p-7 sm:p-10">
          <div className="md:hidden mb-6">
            <CircuitLogo subtitle />
          </div>
          <div className="space-y-1 mb-6">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-stone">
              Sign In
            </div>
            <h1 className="font-serif text-3xl text-basalt">Welcome back</h1>
            <p className="text-xs text-mortar">
              Choose your role workspace to launch the CIRCUIT console.
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Workspace Role</Label>
              <div className="grid grid-cols-4 gap-1.5">
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const active = selectedRole === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => form.setValue("role", r.value)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-lg border py-2.5 px-1 text-[11px] font-medium transition-colors cursor-pointer",
                        active
                          ? "border-basalt bg-basalt text-alabaster"
                          : "border-rule bg-paper text-mortar hover:bg-limestone"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label htmlFor="login-email">Work Email</Label>
              <Input id="login-email" type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-[11px] text-terracotta mt-1">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="login-pass">Password</Label>
              <Input id="login-pass" type="password" {...form.register("password")} />
              {form.formState.errors.password && (
                <p className="text-[11px] text-terracotta mt-1">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" variant="moss" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Signing in..." : "Enter Workspace"}
            </Button>
          </form>

          <p className="text-xs text-stone mt-6 text-center">
            New organization?{" "}
            <Link href="/register" className="text-moss font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

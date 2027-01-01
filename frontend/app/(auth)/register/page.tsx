"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircuitLogo } from "@/components/motion/CircuitBrand";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { registerApi } from "@/lib/api/endpoints";
import { registerSchema, type RegisterFormValues } from "@/lib/schemas";

export default function RegisterPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      organization: "",
      email: "",
      password: "",
      role: "construction_site",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      await registerApi(values);
      router.push("/onboarding");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper bg-draft-grid flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-7 sm:p-9 shadow-[var(--shadow-float)]">
        <div className="mb-6">
          <Link href="/">
            <CircuitLogo subtitle />
          </Link>
        </div>
        <div className="space-y-1 mb-6">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-stone">
            POST /api/v1/auth/register
          </div>
          <h1 className="font-serif text-3xl text-basalt">
            Register Organization
          </h1>
          <p className="text-xs text-mortar">
            Join the circular C&amp;D network as a contractor, recycler, or developer.
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="reg-name">Full Name</Label>
            <Input id="reg-name" placeholder="Arjun Mehta" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-[11px] text-terracotta mt-1">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="reg-org">Organization Name</Label>
            <Input id="reg-org" placeholder="Meridian Civil Contractors" {...form.register("organization")} />
            {form.formState.errors.organization && (
              <p className="text-[11px] text-terracotta mt-1">{form.formState.errors.organization.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="reg-role">Primary Role</Label>
            <select
              id="reg-role"
              {...form.register("role")}
              className="h-10 w-full rounded-lg border border-rule-strong bg-alabaster px-3 text-sm text-basalt"
            >
              <option value="construction_site">Construction Site / Demolition Contractor</option>
              <option value="recycler">Recycling Facility / Material Processor</option>
              <option value="project_owner">Buyer (Reusable &amp; Recycled Materials)</option>
            </select>
          </div>
          <div>
            <Label htmlFor="reg-email">Work Email</Label>
            <Input id="reg-email" type="email" placeholder="you@company.com" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-[11px] text-terracotta mt-1">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="reg-pass">Password</Label>
            <Input id="reg-pass" type="password" placeholder="Min. 8 characters" {...form.register("password")} />
            {form.formState.errors.password && (
              <p className="text-[11px] text-terracotta mt-1">{form.formState.errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Creating..." : "Continue to Onboarding"}
          </Button>
        </form>

        <p className="text-xs text-stone mt-5 text-center">
          Already registered?{" "}
          <Link href="/login" className="text-moss font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

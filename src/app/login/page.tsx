"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { BrandLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FST_CODES = ["TI", "SI", "MTK", "FIS", "KIM", "BIO", "AGR", "TP"] as const;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");
  const { setUser } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t("common.errorGeneric"));
        return;
      }

      setUser(data.user);
      const safeRedirect =
        redirectTarget &&
        redirectTarget.startsWith("/") &&
        !redirectTarget.startsWith("//")
          ? redirectTarget
          : data.user.role === "ADMIN"
            ? "/admin"
            : "/dashboard";

      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError(t("common.errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-7.5rem)] max-w-6xl items-center gap-8 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-12 lg:px-8">
      {/* Left Editorial Brand Panel (Desktop) */}
      <div className="relative hidden overflow-hidden rounded-2xl border border-primary/20 bg-primary p-10 text-primary-foreground lg:col-span-6 lg:flex lg:min-h-[540px] lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:32px_32px]" />

        <div className="relative flex items-center gap-3">
          <BrandLogo size={42} />
          <div>
            <div className="font-serif text-xl font-semibold tracking-tight">
              {t("common.appName")}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-primary-foreground/70">
              {t("common.facultyFull")}
            </div>
          </div>
        </div>

        <div className="relative space-y-4">
          <h2 className="font-serif text-3xl font-medium leading-snug tracking-tight">
            {t("auth.editorialHeadline")}
          </h2>
          <p className="text-sm leading-relaxed text-primary-foreground/80">
            {t("auth.editorialDescription")}
          </p>
        </div>

        <div className="relative flex flex-wrap gap-1.5 border-t border-white/15 pt-5">
          {FST_CODES.map((code) => (
            <span
              key={code}
              className="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium tracking-wider"
            >
              {code}
            </span>
          ))}
        </div>
      </div>

      {/* Right Focused Form */}
      <div className="mx-auto w-full max-w-md lg:col-span-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="mb-6 space-y-1.5">
            <div className="mb-3 flex items-center gap-2.5 lg:hidden">
              <BrandLogo size={36} />
              <span className="font-serif text-lg font-semibold">
                {t("common.appName")}
              </span>
            </div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {t("auth.loginTitle")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("auth.loginSubtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="login-email">{t("auth.email")}</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("auth.emailPlaceholder")}
                required
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">{t("auth.password")}</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="h-10"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              <LogIn className="h-4 w-4" />
              {submitting ? t("common.loading") : t("auth.loginButton")}
            </Button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 rounded-xl border border-border bg-muted/35 p-3.5">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {t("auth.demoAccounts")}
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-card"
                onClick={() => {
                  setEmail("admin@fst.ac.id");
                  setPassword("AdminFST123!");
                }}
              >
                {t("auth.fillAdmin")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-card"
                onClick={() => {
                  setEmail("mahasiswa@fst.ac.id");
                  setPassword("UserFST123!");
                }}
              >
                {t("auth.fillUser")}
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("auth.noAccount")}{" "}
            <Link
              href="/register"
              className="font-semibold text-primary hover:underline"
            >
              {t("nav.register")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

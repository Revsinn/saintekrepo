"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { BrandLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    {
      href: "/",
      label: t("nav.catalog"),
      icon: BookOpen,
      show: true,
    },
    {
      href: "/dashboard",
      label: t("nav.dashboard"),
      icon: LayoutDashboard,
      show: Boolean(user),
    },
    {
      href: "/admin",
      label: t("nav.admin"),
      icon: ShieldCheck,
      show: user?.role === "ADMIN",
    },
  ].filter((item) => item.show);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-foreground transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <BrandLogo size={30} className="sm:h-[34px] sm:w-[34px]" />
          <div className="min-w-0 leading-none">
            <div className="truncate font-serif text-base font-semibold tracking-tight sm:text-xl">
              {t("common.appName")}
            </div>
            <div className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-muted-foreground sm:text-[10px]">
              {t("common.faculty")}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/documents/")
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )}
              >
                <Icon className={cn("h-4 w-4", active && "text-primary")} />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Segmented Tactile Language Toggle (ID | EN) */}
          <div
            role="group"
            aria-label={t("nav.language")}
            className="inline-flex items-center rounded-full border border-border bg-muted/70 p-0.5 font-mono text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("id")}
              className={cn(
                "rounded-full px-2.5 py-1 transition-all cursor-pointer",
                locale === "id"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "rounded-full px-2.5 py-1 transition-all cursor-pointer",
                locale === "en"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              EN
            </button>
          </div>

          {user ? (
            <div className="flex items-center gap-2.5 border-l border-border pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 bg-primary/10 font-mono text-xs font-bold text-primary">
                {getInitials(user.name)}
              </div>
              <div className="leading-tight">
                <div className="max-w-[130px] truncate text-xs font-semibold text-foreground">
                  {user.name}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {user.role}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={logout}
                title={t("nav.logout")}
                aria-label={t("nav.logout")}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-border pl-3">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">{t("nav.login")}</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">{t("nav.register")}</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <div
            role="group"
            aria-label={t("nav.language")}
            className="inline-flex items-center rounded-full border border-border bg-muted/70 p-0.5 font-mono text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("id")}
              className={cn(
                "rounded-full px-2 py-0.5 transition-all cursor-pointer",
                locale === "id"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground"
              )}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={cn(
                "rounded-full px-2 py-0.5 transition-all cursor-pointer",
                locale === "en"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground"
              )}
            >
              EN
            </button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-border bg-card px-4 py-3.5 shadow-lg md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/documents/")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="h-4 w-4 text-primary" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-3 border-t border-border pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{user.name}</div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      {user.email} · {user.role}
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  {t("nav.logout")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="default" asChild>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    {t("nav.login")}
                  </Link>
                </Button>
                <Button size="default" asChild>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    {t("nav.register")}
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

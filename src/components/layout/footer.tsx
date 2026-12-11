"use client";

import { useLanguage } from "@/contexts/language-context";
import { BrandLogo } from "@/components/brand/logo";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-border/80 bg-card/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2.5 px-4 py-5 text-center text-xs text-muted-foreground sm:flex-row sm:gap-3 sm:px-6 sm:py-6 sm:text-left lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2 text-foreground sm:justify-start sm:gap-2.5">
          <BrandLogo size={24} />
          <div className="flex flex-col leading-tight sm:flex-row sm:items-center">
            <span className="font-serif text-sm font-semibold">
              {t("common.appName")}
            </span>
            <span className="mx-2 hidden text-border sm:inline">·</span>
            <span className="text-[11px] text-muted-foreground sm:text-xs">
              {t("footer.tagline")}
            </span>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          © {new Date().getFullYear()} {t("footer.copyright")}
        </p>
      </div>
    </footer>
  );
}

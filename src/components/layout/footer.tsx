"use client";

import { useLanguage } from "@/contexts/language-context";
import { BrandLogo } from "@/components/brand/logo";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-auto border-t border-border/80 bg-card/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5 text-foreground">
          <BrandLogo size={24} />
          <div className="text-left leading-tight">
            <span className="font-serif text-sm font-semibold">
              {t("common.appName")}
            </span>
            <span className="mx-2 text-border">·</span>
            <span className="text-xs text-muted-foreground">
              {t("footer.tagline")}
            </span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} {t("footer.copyright")}
        </p>
      </div>
    </footer>
  );
}

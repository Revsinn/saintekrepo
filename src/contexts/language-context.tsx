"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import idMessages from "@/messages/id.json";
import enMessages from "@/messages/en.json";

export type Locale = "id" | "en";

export const LOCALE_COOKIE_NAME = "fst_repo_lang";

type Messages = typeof idMessages;

const dictionaries: Record<Locale, Messages> = {
  id: idMessages,
  en: enMessages,
};

interface StudyProgramLike {
  nameId: string;
  nameEn: string;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  getStudyProgramName: (sp: StudyProgramLike | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolveNestedKey(obj: unknown, path: string): string {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}

export function LanguageProvider({
  initialLocale = "id",
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "id" ? "en" : "id");
  }, [locale, setLocale]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      let template = resolveNestedKey(dictionaries[locale], key);
      if (params) {
        for (const [paramKey, paramValue] of Object.entries(params)) {
          template = template.replaceAll(`{${paramKey}}`, String(paramValue));
        }
      }
      return template;
    },
    [locale]
  );

  const getStudyProgramName = useCallback(
    (sp: StudyProgramLike | null | undefined) => {
      if (!sp) return "-";
      return locale === "en" ? sp.nameEn : sp.nameId;
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      t,
      getStudyProgramName,
    }),
    [locale, setLocale, toggleLocale, t, getStudyProgramName]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage harus digunakan di dalam LanguageProvider.");
  }
  return ctx;
}

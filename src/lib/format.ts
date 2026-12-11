import type { Locale } from "@/contexts/language-context";

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatDate(dateInput: string | Date, locale: Locale = "id"): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(dateInput: string | Date, locale: Locale = "id"): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const CATEGORY_BADGE_STYLES: Record<string, string> = {
  JURNAL:
    "bg-slate-900/5 text-slate-800 border-slate-300/80 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-800/80",
  SKRIPSI:
    "bg-emerald-950/5 text-emerald-900 border-emerald-300/80 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/80",
  PENELITIAN:
    "bg-indigo-950/5 text-indigo-900 border-indigo-300/80 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800/80",
  ARTIKEL:
    "bg-amber-950/5 text-amber-900 border-amber-300/80 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/80",
  LAPORAN:
    "bg-rose-950/5 text-rose-900 border-rose-300/80 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/80",
};

export const CATEGORY_DOT_STYLES: Record<string, string> = {
  JURNAL: "bg-blue-700",
  SKRIPSI: "bg-emerald-700",
  PENELITIAN: "bg-indigo-700",
  ARTIKEL: "bg-amber-600",
  LAPORAN: "bg-rose-700",
};

export interface StudyProgramDTO {
  id: string;
  code: string;
  nameId: string;
  nameEn: string;
  _count?: {
    documents: number;
  };
}

export interface DocumentItemDTO {
  id: string;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  keywords: string;
  category: "JURNAL" | "SKRIPSI" | "PENELITIAN" | "ARTIKEL" | "LAPORAN";
  fileName: string;
  filePath: string;
  fileSize: number;
  viewCount: number;
  downloadCount: number;
  studyProgramId: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  studyProgram: StudyProgramDTO;
  uploadedBy?: {
    id: string;
    name: string;
    email?: string;
    role: "ADMIN" | "USER";
  };
  _count?: {
    bookmarks: number;
    reviews: number;
  };
  averageRating?: number;
  isBookmarked?: boolean;
}

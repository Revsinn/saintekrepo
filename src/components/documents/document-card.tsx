"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Download,
  Eye,
  FileText,
  Star,
} from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import {
  CATEGORY_BADGE_STYLES,
  CATEGORY_DOT_STYLES,
  formatFileSize,
  type DocumentItemDTO,
} from "@/lib/format";
import { cn } from "@/lib/utils";

interface DocumentCardProps {
  document: DocumentItemDTO;
  layout?: "grid" | "list";
}

export function DocumentCard({
  document,
  layout = "grid",
}: DocumentCardProps) {
  const { t, getStudyProgramName } = useLanguage();

  const categoryDot = CATEGORY_DOT_STYLES[document.category] ?? "bg-primary";
  const categoryBadge = CATEGORY_BADGE_STYLES[document.category] ?? "";

  if (layout === "list") {
    return (
      <Link
        href={`/documents/${document.id}`}
        className="group block rounded-xl border border-border bg-card p-5 transition-all hover:border-foreground/25 hover:shadow-sm"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium",
                  categoryBadge
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", categoryDot)} />
                {t(`categories.${document.category}`)}
              </span>
              <span className="font-semibold text-foreground/80">
                {document.studyProgram.code}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{document.year}</span>
              <span className="text-muted-foreground">·</span>
              <span className="truncate text-muted-foreground">
                {getStudyProgramName(document.studyProgram)}
              </span>
            </div>

            <h3 className="font-serif text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
              {document.title}
            </h3>

            <p className="text-xs font-medium text-muted-foreground">
              {document.authors}
            </p>

            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground/90">
              {document.abstract}
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-border/70 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
            <div className="flex items-center gap-2">
              {document.isBookmarked && (
                <Bookmark className="h-4 w-4 fill-primary text-primary" />
              )}
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground transition-all group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-muted-foreground sm:flex-col sm:items-end sm:gap-1.5">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {document.viewCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" />
                {document.downloadCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                {document.averageRating && document.averageRating > 0
                  ? document.averageRating.toFixed(1)
                  : "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                {formatFileSize(document.fileSize)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/documents/${document.id}`}
      className="group flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md sm:p-5"
    >
      {/* Top Meta Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium",
              categoryBadge
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", categoryDot)} />
            {t(`categories.${document.category}`)}
          </span>
          <span className="rounded-md bg-muted px-1.5 py-0.5 font-semibold text-foreground/80">
            {document.studyProgram.code}
          </span>
          <span className="text-muted-foreground">{document.year}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {document.isBookmarked && (
            <Bookmark className="h-3.5 w-3.5 fill-primary text-primary" />
          )}
          <ArrowUpRight className="h-4 w-4 text-muted-foreground/70 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
        </div>
      </div>

      {/* Editorial Title */}
      <h3 className="mt-3 line-clamp-2 break-words font-serif text-[1.0625rem] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:mt-3.5 sm:text-lg">
        {document.title}
      </h3>

      {/* Authors & Prodi */}
      <div className="mt-2 space-y-0.5 text-xs">
        <p className="line-clamp-1 font-medium text-foreground/80">
          {document.authors}
        </p>
        <p className="line-clamp-1 text-muted-foreground">
          {getStudyProgramName(document.studyProgram)}
        </p>
      </div>

      {/* Abstract Excerpt */}
      <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
        {document.abstract}
      </p>

      {/* Hairline Footer Metadata */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-t border-border/80 pt-3 font-mono text-[11px] text-muted-foreground sm:mt-5 sm:pt-3.5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {document.viewCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5" />
            {document.downloadCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {document.averageRating && document.averageRating > 0
              ? document.averageRating.toFixed(1)
              : "—"}
          </span>
        </div>
        <span className="inline-flex items-center gap-1">
          <FileText className="h-3 w-3" />
          {formatFileSize(document.fileSize)}
        </span>
      </div>
    </Link>
  );
}

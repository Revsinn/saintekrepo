"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileSearch,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import {
  CATEGORY_DOT_STYLES,
  type DocumentItemDTO,
  type StudyProgramDTO,
} from "@/lib/format";
import { DocumentCard } from "@/components/documents/document-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CATEGORIES = ["JURNAL", "SKRIPSI", "PENELITIAN", "ARTIKEL", "LAPORAN"] as const;

interface SummaryStats {
  totalDocuments: number;
  totalStudyPrograms: number;
  totalViews: number;
  totalDownloads: number;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface CatalogClientProps {
  initialStudyPrograms: StudyProgramDTO[];
  initialSummary: SummaryStats;
  initialDocuments: DocumentItemDTO[];
  initialPagination: PaginationInfo;
}

export function CatalogClient({
  initialStudyPrograms,
  initialSummary,
  initialDocuments,
  initialPagination,
}: CatalogClientProps) {
  const { t, getStudyProgramName } = useLanguage();
  const skipInitialFetchRef = useRef(true);

  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [studyProgramId, setStudyProgramId] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [documents, setDocuments] = useState<DocumentItemDTO[]>(initialDocuments);
  const [pagination, setPagination] = useState<PaginationInfo>(initialPagination);
  const [loading, setLoading] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (category) params.set("category", category);
      if (studyProgramId) params.set("studyProgramId", studyProgramId);
      if (sort) params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await fetch(`/api/documents?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const json = await res.json();
      setDocuments(json.data ?? []);
      setPagination(
        json.pagination ?? { page: 1, limit: 9, total: 0, totalPages: 1 }
      );
    } finally {
      setLoading(false);
    }
  }, [query, category, studyProgramId, sort, page]);

  useEffect(() => {
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    fetchDocuments();
  }, [fetchDocuments]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  };

  const handleReset = () => {
    setSearchInput("");
    setQuery("");
    setCategory("");
    setStudyProgramId("");
    setSort("newest");
    setPage(1);
  };

  const hasActiveFilter = Boolean(
    query || category || studyProgramId || sort !== "newest"
  );

  return (
    <div className="pb-16">
      {/* Sunlit Academic Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border/80 bg-editorial-grid">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />

        <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <h1 className="font-serif text-[1.75rem] font-semibold leading-[1.18] tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
              {t("home.title")}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:mt-3.5 sm:text-base">
              {t("home.subtitle")}
            </p>
          </div>

          {/* Elevated Command Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-5 max-w-3xl rounded-xl border border-border bg-card p-1.5 shadow-sm transition-shadow focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/25 sm:mt-7"
          >
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t("home.searchPlaceholder")}
                  className="h-10 w-full bg-transparent pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" className="h-10 w-full rounded-lg px-6 sm:w-auto">
                {t("common.search")}
              </Button>
            </div>
          </form>

          {/* Editorial Typographic Metrics Strip */}
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/80 pt-5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-x-10 sm:pt-6">
            {[
              {
                label: t("home.statsDocuments"),
                value: initialSummary.totalDocuments,
              },
              {
                label: t("home.statsProdi"),
                value: initialSummary.totalStudyPrograms,
              },
              {
                label: t("home.statsViews"),
                value: initialSummary.totalViews,
              },
              {
                label: t("home.statsDownloads"),
                value: initialSummary.totalDownloads,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5"
              >
                <span className="font-serif text-2xl font-semibold tabular-nums leading-none text-foreground sm:text-3xl">
                  {stat.value.toLocaleString()}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Controls & Results */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        {/* 1-Click Quick Category Pills */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0">
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                category === ""
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              )}
            >
              {t("home.filterCategory")}
            </button>

            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(active ? "" : cat);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      active ? "bg-primary-foreground" : CATEGORY_DOT_STYLES[cat]
                    )}
                  />
                  {t(`categories.${cat}`)}
                </button>
              );
            })}
          </div>

          {/* Secondary Filters + Grid/List Toggle */}
          <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <div className="w-full sm:w-auto sm:min-w-[185px]">
              <Select
                aria-label={t("home.filterProdi")}
                value={studyProgramId}
                onChange={(e) => {
                  setStudyProgramId(e.target.value);
                  setPage(1);
                }}
                className="h-10 bg-card sm:h-9"
              >
                <option value="">{t("home.filterProdi")}</option>
                {initialStudyPrograms.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.code} — {getStudyProgramName(sp)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="w-full sm:w-auto sm:min-w-[155px]">
              <Select
                aria-label={t("home.sortLabel")}
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-10 bg-card sm:h-9"
              >
                <option value="newest">{t("home.sortNewest")}</option>
                <option value="oldest">{t("home.sortOldest")}</option>
                <option value="popular">{t("home.sortPopular")}</option>
                <option value="most_downloaded">
                  {t("home.sortMostDownloaded")}
                </option>
                <option value="year_desc">{t("home.sortYearDesc")}</option>
                <option value="title_asc">{t("home.sortTitleAsc")}</option>
              </Select>
            </div>

            {/* Grid / List Toggle */}
            <div className="hidden items-center rounded-md border border-border bg-card p-0.5 sm:inline-flex">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title={t("home.viewGrid")}
                aria-label={t("home.viewGrid")}
                className={cn(
                  "rounded p-1.5 transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title={t("home.viewList")}
                aria-label={t("home.viewList")}
                className={cn(
                  "rounded p-1.5 transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {hasActiveFilter && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("common.reset")}
              </Button>
            )}
          </div>
        </div>

        {/* Result Meta Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3 font-mono text-[11px] text-muted-foreground sm:mt-5 sm:text-xs">
          <span>
            {t("common.showing", {
              count: documents.length,
              total: pagination.total,
            })}
          </span>
          <span>
            {t("common.pageOf", {
              page: pagination.page,
              total: pagination.totalPages,
            })}
          </span>
        </div>

        {/* Document Results */}
        {loading ? (
          <div
            className={cn(
              "mt-5",
              viewMode === "grid"
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-4"
            )}
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border bg-card p-5"
              >
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <FileSearch className="h-10 w-10 text-muted-foreground/50" />
            <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
              {t("home.emptyTitle")}
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {t("home.emptyDescription")}
            </p>
            {hasActiveFilter && (
              <Button variant="outline" className="mt-4" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
                {t("common.reset")}
              </Button>
            )}
          </div>
        ) : viewMode === "list" ? (
          <div className="mt-5 space-y-3.5">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} document={doc} layout="list" />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} document={doc} layout="grid" />
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("common.prev")}
            </Button>

            <span className="px-3 font-mono text-xs font-medium text-muted-foreground">
              {t("common.pageOf", {
                page: pagination.page,
                total: pagination.totalPages,
              })}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
            >
              {t("common.next")}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}

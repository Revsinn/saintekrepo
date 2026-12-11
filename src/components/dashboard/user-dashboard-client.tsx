"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Bookmark,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileUp,
  Pencil,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/contexts/toast-context";
import {
  CATEGORY_BADGE_STYLES,
  formatDateTime,
  formatFileSize,
  type DocumentItemDTO,
  type StudyProgramDTO,
} from "@/lib/format";
import { DocumentFormDialog } from "@/components/documents/document-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TabsNav } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface BookmarkEntry {
  id: string;
  createdAt: string;
  document: DocumentItemDTO;
}

interface HistoryEntry {
  id: string;
  action: "VIEW" | "DOWNLOAD";
  accessedAt: string;
  document: {
    id: string;
    title: string;
    authors: string;
    year: number;
    category: string;
    fileSize: number;
    studyProgram: StudyProgramDTO;
  };
}

export function UserDashboardClient() {
  const searchParams = useSearchParams();
  const showForbidden = searchParams.get("error") === "forbidden";
  const { user } = useAuth();
  const { locale, t, getStudyProgramName } = useLanguage();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<"bookmarks" | "history" | "uploads">(
    "bookmarks"
  );
  const [historyFilter, setHistoryFilter] = useState("");

  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [histories, setHistories] = useState<HistoryEntry[]>([]);
  const [myDocuments, setMyDocuments] = useState<DocumentItemDTO[]>([]);
  const [studyPrograms, setStudyPrograms] = useState<StudyProgramDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItemDTO | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const historyUrl = historyFilter
        ? `/api/history?limit=30&action=${historyFilter}`
        : "/api/history?limit=30";

      const [bmRes, histRes, mineRes, spRes] = await Promise.all([
        fetch("/api/bookmarks?limit=50", { cache: "no-store" }),
        fetch(historyUrl, { cache: "no-store" }),
        fetch("/api/documents?mine=true&limit=50", { cache: "no-store" }),
        fetch("/api/study-programs", { cache: "no-store" }),
      ]);

      if (bmRes.ok) {
        const bmJson = await bmRes.json();
        setBookmarks(bmJson.data ?? []);
      }
      if (histRes.ok) {
        const histJson = await histRes.json();
        setHistories(histJson.data ?? []);
      }
      if (mineRes.ok) {
        const mineJson = await mineRes.json();
        setMyDocuments(mineJson.data ?? []);
      }
      if (spRes.ok) {
        const spJson = await spRes.json();
        setStudyPrograms(spJson.data ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [historyFilter]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleRemoveBookmark = async (documentId: string) => {
    const res = await fetch(`/api/documents/${documentId}/bookmark`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setBookmarks((prev) => prev.filter((item) => item.document.id !== documentId));
      toast.success(t("toast.bookmarkRemoved"));
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const res = await fetch("/api/history", { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setHistories([]);
      toast.success(t("toast.historyCleared"));
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const res = await fetch(`/api/documents/${documentId}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(t("toast.docDeleted"));
      fetchAllData();
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {showForbidden && (
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t("dashboard.forbiddenNotice")}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("dashboard.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {user ? `${user.name} (${user.email}) — ` : ""}
            {t("dashboard.subtitle")}
          </p>
        </div>

        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={() => {
            setEditingDoc(null);
            setDialogOpen(true);
          }}
        >
          <Upload className="h-4 w-4" />
          {t("dashboard.uploadDocument")}
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-1 p-3 pb-1.5 sm:items-center sm:p-6 sm:pb-2">
            <CardTitle className="text-[11px] font-medium leading-tight text-muted-foreground sm:text-sm">
              {t("dashboard.bookmarksCount")}
            </CardTitle>
            <Bookmark className="hidden h-4 w-4 shrink-0 text-primary sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
              {bookmarks.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-1 p-3 pb-1.5 sm:items-center sm:p-6 sm:pb-2">
            <CardTitle className="text-[11px] font-medium leading-tight text-muted-foreground sm:text-sm">
              {t("dashboard.historyCount")}
            </CardTitle>
            <Clock className="hidden h-4 w-4 shrink-0 text-primary sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
              {histories.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-1 p-3 pb-1.5 sm:items-center sm:p-6 sm:pb-2">
            <CardTitle className="text-[11px] font-medium leading-tight text-muted-foreground sm:text-sm">
              {t("dashboard.uploadsCount")}
            </CardTitle>
            <FileUp className="hidden h-4 w-4 shrink-0 text-primary sm:block" />
          </CardHeader>
          <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
            <div className="font-serif text-2xl font-semibold tabular-nums sm:text-3xl">
              {myDocuments.length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <TabsNav
        value={activeTab}
        onChange={(v) => setActiveTab(v as "bookmarks" | "history" | "uploads")}
        tabs={[
          {
            value: "bookmarks",
            label: t("dashboard.tabBookmarks"),
            icon: <Bookmark className="h-4 w-4" />,
            badge: bookmarks.length,
          },
          {
            value: "history",
            label: t("dashboard.tabHistory"),
            icon: <Clock className="h-4 w-4" />,
            badge: histories.length,
          },
          {
            value: "uploads",
            label: t("dashboard.tabMyUploads"),
            icon: <FileUp className="h-4 w-4" />,
            badge: myDocuments.length,
          },
        ]}
      />

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : activeTab === "bookmarks" ? (
        bookmarks.length === 0 ? (
          <Card className="p-12 text-center text-sm text-muted-foreground">
            {t("dashboard.emptyBookmarks")}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {bookmarks.map(({ id, document }) => (
              <Card key={id} className="flex flex-col justify-between">
                <CardHeader className="space-y-2 pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={CATEGORY_BADGE_STYLES[document.category]}
                    >
                      {t(`categories.${document.category}`)}
                    </Badge>
                    <Badge variant="secondary">{document.year}</Badge>
                    <Badge variant="outline">
                      {document.studyProgram.code} —{" "}
                      {getStudyProgramName(document.studyProgram)}
                    </Badge>
                  </div>
                  <CardTitle className="line-clamp-2 text-base">
                    <Link
                      href={`/documents/${document.id}`}
                      className="hover:text-primary hover:underline"
                    >
                      {document.title}
                    </Link>
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{document.authors}</p>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/documents/${document.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t("common.view")}
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleRemoveBookmark(document.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t("dashboard.removeBookmark")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : activeTab === "history" ? (
        <Card>
          <CardHeader className="flex flex-col gap-3 border-b border-border sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:w-56">
              <Select
                value={historyFilter}
                onChange={(e) => setHistoryFilter(e.target.value)}
              >
                <option value="">{t("dashboard.filterAllActions")}</option>
                <option value="VIEW">{t("dashboard.actionView")}</option>
                <option value="DOWNLOAD">{t("dashboard.actionDownload")}</option>
              </Select>
            </div>
            {histories.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearHistory}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t("dashboard.clearHistory")}
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {histories.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                {t("dashboard.emptyHistory")}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {histories.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            item.action === "DOWNLOAD" ? "default" : "secondary"
                          }
                          className="gap-1"
                        >
                          {item.action === "DOWNLOAD" ? (
                            <Download className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                          {item.action === "DOWNLOAD"
                            ? t("dashboard.actionDownload")
                            : t("dashboard.actionView")}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(item.accessedAt, locale)}
                        </span>
                      </div>
                      <Link
                        href={`/documents/${item.document.id}`}
                        className="block truncate text-sm font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {item.document.title}
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        {item.document.authors} ·{" "}
                        {getStudyProgramName(item.document.studyProgram)} (
                        {item.document.year})
                      </div>
                    </div>

                    <Button variant="outline" size="sm" className="shrink-0" asChild>
                      <Link href={`/documents/${item.document.id}`}>
                        {t("common.view")}
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : myDocuments.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          {t("dashboard.emptyUploads")}
        </Card>
      ) : (
        <div className="space-y-3">
          {myDocuments.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={cn(CATEGORY_BADGE_STYLES[doc.category])}
                    >
                      {t(`categories.${doc.category}`)}
                    </Badge>
                    <Badge variant="secondary">{doc.year}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatFileSize(doc.fileSize)}
                    </span>
                  </div>
                  <Link
                    href={`/documents/${doc.id}`}
                    className="block truncate text-base font-semibold hover:text-primary hover:underline"
                  >
                    {doc.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>{doc.authors}</span>
                    <span>· {getStudyProgramName(doc.studyProgram)}</span>
                    <span>
                      · {doc.viewCount} {t("detail.views")} / {doc.downloadCount}{" "}
                      {t("detail.downloads")}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingDoc(doc);
                      setDialogOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {t("common.edit")}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteDocument(doc.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t("common.delete")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DocumentFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        studyPrograms={studyPrograms}
        initialDocument={editingDoc}
        onSuccess={fetchAllData}
      />
    </div>
  );
}

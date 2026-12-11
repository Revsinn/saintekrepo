"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/contexts/toast-context";
import {
  CATEGORY_BADGE_STYLES,
  formatFileSize,
  type DocumentItemDTO,
  type StudyProgramDTO,
} from "@/lib/format";
import type { StatsResponse } from "@/components/admin/admin-stats-charts";
import { DocumentFormDialog } from "@/components/documents/document-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TabsNav } from "@/components/ui/tabs";

const CATEGORIES = ["JURNAL", "SKRIPSI", "PENELITIAN", "ARTIKEL", "LAPORAN"] as const;
const ADMIN_PAGE_SIZE = 10;

const AdminStatsCharts = dynamic(
  () =>
    import("@/components/admin/admin-stats-charts").then(
      (mod) => mod.AdminStatsCharts
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-[320px] w-full rounded-xl" />
        <Skeleton className="h-[320px] w-full rounded-xl" />
      </div>
    ),
  }
);

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  nimNip: string | null;
  createdAt: string;
  _count: {
    documents: number;
    bookmarks: number;
    reviews: number;
  };
}

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function AdminPanelClient() {
  const { user: currentUser } = useAuth();
  const { t, getStudyProgramName } = useLanguage();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<"overview" | "documents" | "users">(
    "overview"
  );

  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [studyPrograms, setStudyPrograms] = useState<StudyProgramDTO[]>([]);
  const [documents, setDocuments] = useState<DocumentItemDTO[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);

  const [docSearchInput, setDocSearchInput] = useState("");
  const [debouncedDocSearch, setDebouncedDocSearch] = useState("");
  const [docCategory, setDocCategory] = useState("");
  const [docProdi, setDocProdi] = useState("");
  const [docPage, setDocPage] = useState(1);
  const [docPagination, setDocPagination] = useState<PaginationState>({
    page: 1,
    limit: ADMIN_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [userSearchInput, setUserSearchInput] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState<PaginationState>({
    page: 1,
    limit: ADMIN_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentItemDTO | null>(null);

  // Debounce 300ms untuk pencarian dokumen
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedDocSearch(docSearchInput.trim());
      setDocPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [docSearchInput]);

  // Debounce 300ms untuk pencarian pengguna
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedUserSearch(userSearchInput.trim());
      setUserPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [userSearchInput]);

  const fetchStatsAndProdi = useCallback(async () => {
    setLoadingStats(true);
    try {
      const [statsRes, spRes] = await Promise.all([
        fetch("/api/stats", { cache: "no-store" }),
        fetch("/api/study-programs", { cache: "no-store" }),
      ]);
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (spRes.ok) {
        const spJson = await spRes.json();
        setStudyPrograms(spJson.data ?? []);
      }
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const params = new URLSearchParams({
        page: String(docPage),
        limit: String(ADMIN_PAGE_SIZE),
      });
      if (debouncedDocSearch) params.set("q", debouncedDocSearch);
      if (docCategory) params.set("category", docCategory);
      if (docProdi) params.set("studyProgramId", docProdi);

      const res = await fetch(`/api/documents?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data ?? []);
        setDocPagination(
          json.pagination ?? {
            page: 1,
            limit: ADMIN_PAGE_SIZE,
            total: 0,
            totalPages: 1,
          }
        );
      }
    } finally {
      setLoadingDocs(false);
    }
  }, [debouncedDocSearch, docCategory, docProdi, docPage]);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const params = new URLSearchParams({
        page: String(userPage),
        limit: String(ADMIN_PAGE_SIZE),
      });
      if (debouncedUserSearch) params.set("q", debouncedUserSearch);
      if (userRoleFilter) params.set("role", userRoleFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setUsers(json.data ?? []);
        setUserPagination(
          json.pagination ?? {
            page: 1,
            limit: ADMIN_PAGE_SIZE,
            total: 0,
            totalPages: 1,
          }
        );
      }
    } finally {
      setLoadingUsers(false);
    }
  }, [debouncedUserSearch, userRoleFilter, userPage]);

  useEffect(() => {
    fetchStatsAndProdi();
  }, [fetchStatsAndProdi]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDeleteDocument = async (id: string) => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(t("toast.docDeleted"));
      fetchDocuments();
      fetchStatsAndProdi();
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  const handleChangeRole = async (userId: string, role: "ADMIN" | "USER") => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role } : u))
      );
      toast.success(t("toast.roleUpdated"));
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(t("toast.userDeleted"));
      fetchUsers();
      fetchStatsAndProdi();
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("admin.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("admin.subtitle")}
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
          <Plus className="h-4 w-4" />
          {t("admin.addDocument")}
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: t("admin.kpiDocuments"),
            value: stats?.summary.totalDocuments ?? 0,
            icon: BookOpen,
          },
          {
            label: t("admin.kpiUsers"),
            value: stats?.summary.totalUsers ?? 0,
            icon: Users,
          },
          {
            label: t("admin.kpiViews"),
            value: stats?.summary.totalViews ?? 0,
            icon: Eye,
          },
          {
            label: t("admin.kpiDownloads"),
            value: stats?.summary.totalDownloads ?? 0,
            icon: Download,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardHeader className="flex flex-row items-center justify-between p-4 pb-2 sm:p-6 sm:pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground sm:text-sm">
                  {kpi.label}
                </CardTitle>
                <Icon className="h-4 w-4 shrink-0 text-primary" />
              </CardHeader>
              <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                {loadingStats ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="font-serif text-3xl font-semibold tabular-nums sm:text-4xl">
                    {kpi.value.toLocaleString()}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tabs */}
      <TabsNav
        value={activeTab}
        onChange={(v) => setActiveTab(v as "overview" | "documents" | "users")}
        tabs={[
          {
            value: "overview",
            label: t("admin.tabOverview"),
            icon: <BarChart3 className="h-4 w-4" />,
          },
          {
            value: "documents",
            label: t("admin.tabDocuments"),
            icon: <FileText className="h-4 w-4" />,
            badge: stats?.summary.totalDocuments ?? docPagination.total,
          },
          {
            value: "users",
            label: t("admin.tabUsers"),
            icon: <Users className="h-4 w-4" />,
            badge: stats?.summary.totalUsers ?? userPagination.total,
          },
        ]}
      />

      {/* Tab Content */}
      {activeTab === "overview" ? (
        loadingStats || !stats ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton className="h-[320px] w-full rounded-xl" />
            <Skeleton className="h-[320px] w-full rounded-xl" />
          </div>
        ) : (
          <AdminStatsCharts stats={stats} />
        )
      ) : activeTab === "documents" ? (
        <Card>
          <CardHeader className="space-y-3 border-b border-border p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={docSearchInput}
                  onChange={(e) => setDocSearchInput(e.target.value)}
                  placeholder={t("admin.searchDocsPlaceholder")}
                  className="pl-9"
                />
              </div>
              <Select
                value={docCategory}
                onChange={(e) => {
                  setDocCategory(e.target.value);
                  setDocPage(1);
                }}
              >
                <option value="">{t("home.filterCategory")}</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t(`categories.${cat}`)}
                  </option>
                ))}
              </Select>
              <Select
                value={docProdi}
                onChange={(e) => {
                  setDocProdi(e.target.value);
                  setDocPage(1);
                }}
              >
                <option value="">{t("home.filterProdi")}</option>
                {studyPrograms.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.code} — {getStudyProgramName(sp)}
                  </option>
                ))}
              </Select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loadingDocs ? (
              <div className="space-y-3 p-4 sm:p-6">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : documents.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                {t("common.noData")}
              </div>
            ) : (
              <>
                {/* Mobile Card List */}
                <div className="divide-y divide-border md:hidden">
                  {documents.map((doc) => (
                    <div key={doc.id} className="space-y-2.5 p-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={CATEGORY_BADGE_STYLES[doc.category]}
                        >
                          {t(`categories.${doc.category}`)}
                        </Badge>
                        <Badge variant="secondary">{doc.year}</Badge>
                        <Badge variant="outline">{doc.studyProgram.code}</Badge>
                      </div>

                      <Link
                        href={`/documents/${doc.id}`}
                        className="block text-sm font-semibold leading-snug text-foreground hover:text-primary hover:underline"
                      >
                        {doc.title}
                      </Link>

                      <div className="text-xs text-muted-foreground">
                        {doc.authors} · {getStudyProgramName(doc.studyProgram)} ·{" "}
                        {formatFileSize(doc.fileSize)}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-3 text-xs tabular-nums text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" />
                            {doc.viewCount}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Download className="h-3.5 w-3.5" />
                            {doc.downloadCount}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/documents/${doc.id}`}>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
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
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteDocument(doc.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("admin.colTitle")}</TableHead>
                        <TableHead>{t("admin.colCategory")}</TableHead>
                        <TableHead>{t("admin.colProdi")}</TableHead>
                        <TableHead>{t("admin.colYear")}</TableHead>
                        <TableHead>{t("admin.colStats")}</TableHead>
                        <TableHead className="text-right">{t("common.actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {documents.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell className="max-w-sm">
                            <Link
                              href={`/documents/${doc.id}`}
                              className="line-clamp-1 font-semibold text-foreground hover:text-primary hover:underline"
                            >
                              {doc.title}
                            </Link>
                            <div className="line-clamp-1 text-xs text-muted-foreground">
                              {doc.authors} · {formatFileSize(doc.fileSize)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={CATEGORY_BADGE_STYLES[doc.category]}
                            >
                              {t(`categories.${doc.category}`)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <span className="font-semibold">{doc.studyProgram.code}</span>
                            <div className="text-muted-foreground">
                              {getStudyProgramName(doc.studyProgram)}
                            </div>
                          </TableCell>
                          <TableCell className="tabular-nums">{doc.year}</TableCell>
                          <TableCell className="text-xs tabular-nums text-muted-foreground">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex items-center gap-1">
                                <Eye className="h-3.5 w-3.5" />
                                {doc.viewCount}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Download className="h-3.5 w-3.5" />
                                {doc.downloadCount}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1">
                              <Button variant="ghost" size="icon" asChild>
                                <Link href={`/documents/${doc.id}`} aria-label={t("common.view")}>
                                  <ExternalLink className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingDoc(doc);
                                  setDialogOpen(true);
                                }}
                                aria-label={t("common.edit")}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleDeleteDocument(doc.id)}
                                aria-label={t("common.delete")}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Footer */}
                {docPagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      {t("common.pageOf", {
                        page: docPagination.page,
                        total: docPagination.totalPages,
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={docPage <= 1}
                        onClick={() => setDocPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        {t("common.prev")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={docPage >= docPagination.totalPages}
                        onClick={() =>
                          setDocPage((p) =>
                            Math.min(docPagination.totalPages, p + 1)
                          )
                        }
                      >
                        {t("common.next")}
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="border-b border-border p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={userSearchInput}
                  onChange={(e) => setUserSearchInput(e.target.value)}
                  placeholder={t("admin.searchUsersPlaceholder")}
                  className="pl-9"
                />
              </div>
              <Select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value);
                  setUserPage(1);
                }}
              >
                <option value="">{t("admin.filterAllRoles")}</option>
                <option value="ADMIN">ADMIN</option>
                <option value="USER">USER</option>
              </Select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {loadingUsers ? (
              <div className="space-y-3 p-4 sm:p-6">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-sm text-muted-foreground">
                {t("common.noData")}
              </div>
            ) : (
              <>
                {/* Mobile User Cards */}
                <div className="divide-y divide-border md:hidden">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <div key={u.id} className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-semibold">
                                {u.name}
                              </span>
                              {isSelf && (
                                <Badge variant="secondary" className="text-[10px]">
                                  {t("admin.selfBadge")}
                                </Badge>
                              )}
                            </div>
                            <div className="truncate text-xs text-muted-foreground">
                              {u.email}
                              {u.nimNip ? ` · ${u.nimNip}` : ""}
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isSelf}
                            className="h-8 w-8 shrink-0 text-destructive hover:text-destructive disabled:opacity-40"
                            onClick={() => handleDeleteUser(u.id)}
                            aria-label={t("common.delete")}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="w-32">
                            <Select
                              value={u.role}
                              disabled={isSelf}
                              onChange={(e) =>
                                handleChangeRole(
                                  u.id,
                                  e.target.value as "ADMIN" | "USER"
                                )
                              }
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </Select>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {t("admin.contributionSummary", {
                              docs: u._count.documents,
                              bookmarks: u._count.bookmarks,
                              reviews: u._count.reviews,
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("admin.colUser")}</TableHead>
                        <TableHead>{t("admin.colRole")}</TableHead>
                        <TableHead>{t("admin.colContribution")}</TableHead>
                        <TableHead className="text-right">{t("common.actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((u) => {
                        const isSelf = u.id === currentUser?.id;
                        return (
                          <TableRow key={u.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-foreground">
                                  {u.name}
                                </span>
                                {isSelf && (
                                  <Badge variant="secondary" className="text-[10px]">
                                    {t("admin.selfBadge")}
                                  </Badge>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {u.email}
                                {u.nimNip ? ` · ${u.nimNip}` : ""}
                              </div>
                            </TableCell>
                            <TableCell className="w-40">
                              <Select
                                value={u.role}
                                disabled={isSelf}
                                onChange={(e) =>
                                  handleChangeRole(
                                    u.id,
                                    e.target.value as "ADMIN" | "USER"
                                  )
                                }
                              >
                                <option value="USER">USER</option>
                                <option value="ADMIN">ADMIN</option>
                              </Select>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {t("admin.contributionSummary", {
                                docs: u._count.documents,
                                bookmarks: u._count.bookmarks,
                                reviews: u._count.reviews,
                              })}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={isSelf}
                                className="text-destructive hover:text-destructive disabled:opacity-40"
                                onClick={() => handleDeleteUser(u.id)}
                                aria-label={t("common.delete")}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Footer */}
                {userPagination.totalPages > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                    <span>
                      {t("common.pageOf", {
                        page: userPagination.page,
                        total: userPagination.totalPages,
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={userPage <= 1}
                        onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        {t("common.prev")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={userPage >= userPagination.totalPages}
                        onClick={() =>
                          setUserPage((p) =>
                            Math.min(userPagination.totalPages, p + 1)
                          )
                        }
                      >
                        {t("common.next")}
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      <DocumentFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        studyPrograms={studyPrograms}
        initialDocument={editingDoc}
        onSuccess={() => {
          fetchDocuments();
          fetchStatsAndProdi();
        }}
      />
    </div>
  );
}

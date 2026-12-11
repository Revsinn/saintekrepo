"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Quote,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/contexts/toast-context";
import {
  CATEGORY_BADGE_STYLES,
  CATEGORY_DOT_STYLES,
  formatDate,
  formatFileSize,
  type DocumentItemDTO,
  type StudyProgramDTO,
} from "@/lib/format";
import { DocumentFormDialog } from "@/components/documents/document-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ReviewDTO {
  id: string;
  userId: string;
  documentId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    role: "ADMIN" | "USER";
  };
}

interface DocumentDetailDTO extends DocumentItemDTO {
  reviews: ReviewDTO[];
  averageRating: number;
  reviewCount: number;
  bookmarkCount: number;
  isBookmarked: boolean;
  userReview: ReviewDTO | null;
  canManage: boolean;
}

export function DocumentDetailClient({ documentId }: { documentId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { locale, t, getStudyProgramName } = useLanguage();
  const toast = useToast();
  const countedPreviewKeyRef = useRef<string | null>(null);

  const [doc, setDoc] = useState<DocumentDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [studyPrograms, setStudyPrograms] = useState<StudyProgramDTO[]>([]);

  const fetchDocument = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const res = await fetch(`/api/documents/${documentId}`, {
        cache: "no-store",
      });
      if (res.status === 404) {
        setNotFound(true);
        setDoc(null);
        return;
      }
      if (!res.ok) return;
      const json = await res.json();
      const loaded: DocumentDetailDTO = json.document;
      setDoc(loaded);
      if (loaded.userReview) {
        setRating(loaded.userReview.rating);
        setComment(loaded.userReview.comment);
      } else {
        setRating(5);
        setComment("");
      }
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  useEffect(() => {
    if (!doc?.canManage) return;
    fetch("/api/study-programs")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) setStudyPrograms(json.data);
      })
      .catch(() => {});
  }, [doc?.canManage]);

  const handleToggleBookmark = async () => {
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/documents/${documentId}`)}`
      );
      return;
    }

    setBookmarkLoading(true);
    try {
      const res = await fetch(`/api/documents/${documentId}/bookmark`, {
        method: "POST",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(json.error || t("common.errorGeneric"));
        return;
      }
      setDoc((prev) =>
        prev
          ? {
              ...prev,
              isBookmarked: json.bookmarked,
              bookmarkCount: json.bookmarkCount,
            }
          : prev
      );
      toast.success(
        json.bookmarked ? t("toast.bookmarkAdded") : t("toast.bookmarkRemoved")
      );
    } catch {
      toast.error(t("common.errorGeneric"));
    } finally {
      setBookmarkLoading(false);
    }
  };

  const handleCopyCitation = async () => {
    if (!doc) return;
    const prodiName = getStudyProgramName(doc.studyProgram);
    const citation = `${doc.authors} (${doc.year}). ${doc.title}. ${t(
      `categories.${doc.category}`
    )}, ${prodiName}, ${t("common.facultyFull")} — SaintekRepo.`;

    try {
      await navigator.clipboard.writeText(citation);
      setCopiedCitation(true);
      toast.success(t("detail.citationCopied"));
      window.setTimeout(() => setCopiedCitation(false), 2000);
    } catch {
      toast.error(t("common.errorGeneric"));
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setReviewError(null);
    setReviewSaving(true);

    try {
      const res = await fetch(`/api/documents/${documentId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || t("common.errorGeneric");
        setReviewError(msg);
        toast.error(msg);
        return;
      }

      toast.success(t("toast.reviewSaved"));
      await fetchDocument();
    } catch {
      setReviewError(t("common.errorGeneric"));
      toast.error(t("common.errorGeneric"));
    } finally {
      setReviewSaving(false);
    }
  };

  const handleDeleteReview = async (reviewId?: string) => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const query = reviewId ? `?reviewId=${encodeURIComponent(reviewId)}` : "";
    const res = await fetch(`/api/documents/${documentId}/reviews${query}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(t("toast.reviewDeleted"));
      await fetchDocument();
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  const handleDeleteDocument = async () => {
    if (!window.confirm(t("common.confirmDelete"))) return;
    const res = await fetch(`/api/documents/${documentId}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast.success(t("toast.docDeleted"));
      router.push("/");
      router.refresh();
    } else {
      toast.error(data.error || t("common.errorGeneric"));
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-7 w-40" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-[520px] w-full rounded-xl" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-52 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !doc) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/60" />
        <h1 className="mt-4 font-serif text-2xl font-semibold">
          {t("detail.notFound")}
        </h1>
        <Button className="mt-6" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            {t("detail.backToCatalog")}
          </Link>
        </Button>
      </div>
    );
  }

  const keywordList = doc.keywords
    .split(",")
    .map((kw) => kw.trim())
    .filter(Boolean);

  const previewVersionKey = `${doc.id}:${doc.updatedAt}`;
  const previewUrl = `/api/documents/${doc.id}/file?mode=preview&v=${encodeURIComponent(doc.updatedAt)}`;
  const downloadUrl = `/api/documents/${doc.id}/file?mode=download`;

  const handlePreviewLoad = () => {
    if (countedPreviewKeyRef.current === previewVersionKey) return;
    countedPreviewKeyRef.current = previewVersionKey;
    setDoc((prev) =>
      prev ? { ...prev, viewCount: prev.viewCount + 1 } : prev
    );
  };

  const actionButtons = (
    <div className="space-y-2">
      <Button className="h-10 w-full sm:h-9" asChild>
        <a
          href={downloadUrl}
          onClick={() => {
            setDoc((prev) =>
              prev ? { ...prev, downloadCount: prev.downloadCount + 1 } : prev
            );
          }}
        >
          <Download className="h-4 w-4" />
          {t("detail.downloadPdf")}
        </a>
      </Button>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant={doc.isBookmarked ? "secondary" : "outline"}
          className="h-10 w-full sm:h-9"
          onClick={handleToggleBookmark}
          disabled={bookmarkLoading}
        >
          <Bookmark
            className={cn(
              "h-4 w-4 shrink-0",
              doc.isBookmarked && "fill-primary text-primary"
            )}
          />
          <span className="truncate">
            {doc.isBookmarked
              ? t("detail.bookmarkSaved")
              : t("detail.bookmarkAdd")}
          </span>
          <span className="font-mono text-[11px] opacity-75">
            ({doc.bookmarkCount})
          </span>
        </Button>

        <Button variant="outline" className="h-10 w-full sm:h-9" asChild>
          <a href={previewUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span className="truncate">{t("detail.openNewTab")}</span>
          </a>
        </Button>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-9 w-full border border-border/70 text-muted-foreground hover:text-foreground"
        onClick={handleCopyCitation}
      >
        {copiedCitation ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <Quote className="h-3.5 w-3.5" />
        )}
        {t("detail.copyCitation")}
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Top Breadcrumb Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 text-muted-foreground hover:text-foreground"
          asChild
        >
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            {t("detail.backToCatalog")}
          </Link>
        </Button>

        {doc.canManage && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-3.5 w-3.5" />
              {t("common.edit")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDeleteDocument}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("common.delete")}
            </Button>
          </div>
        )}
      </div>

      {/* 2-Column Academic Reader Layout */}
      <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12">
        {/* Main Column (68%) */}
        <div className="min-w-0 space-y-6 sm:space-y-7 lg:col-span-8">
          {/* Editorial Article Header */}
          <article className="min-w-0 space-y-3.5 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] sm:text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium",
                  CATEGORY_BADGE_STYLES[doc.category]
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    CATEGORY_DOT_STYLES[doc.category]
                  )}
                />
                {t(`categories.${doc.category}`)}
              </span>
              <span className="rounded-md bg-muted px-2 py-0.5 font-semibold text-foreground/85">
                {doc.studyProgram.code}
              </span>
              <span className="text-muted-foreground">
                {getStudyProgramName(doc.studyProgram)}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{doc.year}</span>
            </div>

            <h1 className="break-words font-serif text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-3xl lg:text-[2.15rem] lg:leading-[1.2]">
              {doc.title}
            </h1>

            <p className="text-sm font-medium text-muted-foreground sm:text-base">
              {doc.authors}
            </p>

            {/* Mobile-only Primary Actions */}
            <div className="pt-2 lg:hidden">{actionButtons}</div>

            {/* Abstract Section */}
            <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t("detail.abstract")}
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
                {doc.abstract}
              </p>
            </div>
          </article>

          {/* Embedded PDF Reader */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col gap-3 border-b border-border bg-muted/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <CardTitle className="text-sm font-semibold">
                  {t("detail.previewTitle")}
                </CardTitle>
                <CardDescription className="truncate font-mono text-[11px]">
                  {doc.fileName} · {formatFileSize(doc.fileSize)}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full shrink-0 sm:w-auto"
                asChild
              >
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t("detail.openFullScreen")}
                </a>
              </Button>
            </CardHeader>
            <div className="border-b border-border bg-primary/5 px-4 py-2 text-xs text-muted-foreground sm:hidden">
              {t("detail.mobilePdfHint")}
            </div>
            <div className="bg-muted/20">
              <iframe
                key={previewVersionKey}
                src={previewUrl}
                title={doc.title}
                loading="lazy"
                onLoad={handlePreviewLoad}
                className="h-[400px] w-full border-0 sm:h-[580px] lg:h-[680px]"
              />
            </div>
          </Card>

          {/* Rating & Reviews Section */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="font-serif text-xl font-semibold">
                    {t("detail.reviewsTitle")}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {doc.averageRating > 0
                      ? `${doc.averageRating.toFixed(1)} / 5.0 · ${t(
                          "detail.reviewsCount",
                          { count: doc.reviewCount }
                        )}`
                      : t("detail.reviewsCount", { count: doc.reviewCount })}
                  </CardDescription>
                </div>
                {doc.averageRating > 0 && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 font-mono text-sm font-semibold">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                    {doc.averageRating.toFixed(1)}
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {user ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="space-y-4 rounded-xl border border-border bg-muted/25 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {t("detail.yourReview")}
                    </h3>
                    {doc.userReview && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteReview()}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t("detail.deleteReview")}
                      </Button>
                    )}
                  </div>

                  {reviewError && (
                    <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                      {reviewError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label>{t("detail.selectRating")}</Label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          aria-label={`${starValue} stars`}
                          className="rounded p-1 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={cn(
                              "h-5 w-5",
                              starValue <= rating
                                ? "fill-amber-400 text-amber-500"
                                : "text-muted-foreground/35"
                            )}
                          />
                        </button>
                      ))}
                      <span className="ml-2 font-mono text-xs font-semibold text-foreground">
                        {rating}/5
                      </span>
                    </div>
                  </div>

                  <Textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t("detail.commentPlaceholder")}
                    required
                    minLength={3}
                  />

                  <Button type="submit" size="sm" disabled={reviewSaving}>
                    {reviewSaving
                      ? t("common.saving")
                      : doc.userReview
                        ? t("detail.updateReview")
                        : t("detail.submitReview")}
                  </Button>
                </form>
              ) : (
                <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border bg-muted/25 p-4 sm:flex-row sm:items-center">
                  <p className="text-sm text-muted-foreground">
                    {t("detail.loginToReview")}
                  </p>
                  <Button size="sm" asChild>
                    <Link
                      href={`/login?redirect=${encodeURIComponent(
                        `/documents/${doc.id}`
                      )}`}
                    >
                      {t("nav.login")}
                    </Link>
                  </Button>
                </div>
              )}

              {doc.reviews.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  {t("detail.noReviews")}
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {doc.reviews.map((rev) => (
                    <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {rev.user.name}
                            </span>
                            <Badge variant="secondary" className="font-mono text-[10px]">
                              {rev.user.role}
                            </Badge>
                          </div>
                          <div className="mt-1 flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={cn(
                                  "h-3.5 w-3.5",
                                  s <= rev.rating
                                    ? "fill-amber-400 text-amber-500"
                                    : "text-muted-foreground/30"
                                )}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {formatDate(rev.createdAt, locale)}
                          </span>
                          {user?.role === "ADMIN" && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteReview(rev.id)}
                              aria-label={t("detail.deleteReview")}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sticky Right Academic Sidebar (32%) */}
        <aside className="space-y-5 lg:sticky lg:top-20 lg:col-span-4">
          {/* Desktop Access Actions */}
          <Card className="hidden lg:block">
            <CardHeader className="pb-3">
              <CardTitle className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t("detail.actionsTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent>{actionButtons}</CardContent>
          </Card>

          {/* Bibliographic Metadata Spec Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t("detail.metadataTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="divide-y divide-border/80 text-sm">
                <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.studyProgram")}
                  </dt>
                  <dd className="text-right font-medium text-foreground">
                    <span className="font-mono text-xs text-primary">
                      {doc.studyProgram.code}
                    </span>{" "}
                    · {getStudyProgramName(doc.studyProgram)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.category")}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {t(`categories.${doc.category}`)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.year")}
                  </dt>
                  <dd className="font-mono font-medium text-foreground">
                    {doc.year}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.uploadedBy")}
                  </dt>
                  <dd className="truncate font-medium text-foreground">
                    {doc.uploadedBy?.name ?? "-"}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.fileInfo")}
                  </dt>
                  <dd className="font-mono text-xs font-medium text-foreground">
                    PDF · {formatFileSize(doc.fileSize)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-2.5 last:pb-0">
                  <dt className="text-xs text-muted-foreground">
                    {t("detail.views")} / {t("detail.downloads")}
                  </dt>
                  <dd className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums text-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      {doc.viewCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      {doc.downloadCount}
                    </span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* Keywords */}
          {keywordList.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <Tag className="h-3.5 w-3.5" />
                  {t("detail.keywords")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {keywordList.map((kw) => (
                    <Badge
                      key={kw}
                      variant="outline"
                      className="rounded-full bg-muted/40 font-normal text-foreground/85"
                    >
                      {kw}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      {/* Edit Dialog for Owner / Admin */}
      {doc.canManage && (
        <DocumentFormDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          studyPrograms={studyPrograms}
          initialDocument={doc}
          onSuccess={fetchDocument}
        />
      )}
    </div>
  );
}

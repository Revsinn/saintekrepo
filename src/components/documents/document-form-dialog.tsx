"use client";

import React, { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { useLanguage } from "@/contexts/language-context";
import { useToast } from "@/contexts/toast-context";
import {
  formatFileSize,
  type DocumentItemDTO,
  type StudyProgramDTO,
} from "@/lib/format";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const CATEGORIES = ["JURNAL", "SKRIPSI", "PENELITIAN", "ARTIKEL", "LAPORAN"] as const;
const MAX_PDF_SIZE = 15 * 1024 * 1024;

interface DocumentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studyPrograms: StudyProgramDTO[];
  initialDocument?: DocumentItemDTO | null;
  onSuccess: () => void;
}

export function DocumentFormDialog({
  open,
  onOpenChange,
  studyPrograms,
  initialDocument = null,
  onSuccess,
}: DocumentFormDialogProps) {
  const { t, getStudyProgramName } = useLanguage();
  const toast = useToast();
  const isEdit = Boolean(initialDocument);

  const [title, setTitle] = useState("");
  const [authors, setAuthors] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [category, setCategory] = useState<string>("JURNAL");
  const [studyProgramId, setStudyProgramId] = useState("");
  const [keywords, setKeywords] = useState("");
  const [abstract, setAbstract] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setFile(null);

    if (initialDocument) {
      setTitle(initialDocument.title);
      setAuthors(initialDocument.authors);
      setYear(String(initialDocument.year));
      setCategory(initialDocument.category);
      setStudyProgramId(initialDocument.studyProgramId);
      setKeywords(initialDocument.keywords);
      setAbstract(initialDocument.abstract);
    } else {
      setTitle("");
      setAuthors("");
      setYear(String(new Date().getFullYear()));
      setCategory("JURNAL");
      setStudyProgramId(studyPrograms[0]?.id ?? "");
      setKeywords("");
      setAbstract("");
    }
  }, [open, initialDocument, studyPrograms]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) {
      setFile(null);
      return;
    }

    if (
      !selected.name.toLowerCase().endsWith(".pdf") ||
      selected.type !== "application/pdf" ||
      selected.size > MAX_PDF_SIZE
    ) {
      setError(t("form.pdfInvalid"));
      setFile(null);
      e.target.value = "";
      return;
    }

    setError(null);
    setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isEdit && !file) {
      setError(t("form.pdfInvalid"));
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("authors", authors.trim());
      formData.append("year", year.trim());
      formData.append("category", category);
      formData.append("studyProgramId", studyProgramId);
      formData.append("keywords", keywords.trim());
      formData.append("abstract", abstract.trim());
      if (file) {
        formData.append("file", file);
      }

      const url = isEdit
        ? `/api/documents/${initialDocument!.id}`
        : "/api/documents";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fieldErrors = data.details
          ? Object.values(data.details).flat().join(" ")
          : "";
        setError(fieldErrors || data.error || t("common.errorGeneric"));
        return;
      }

      toast.success(isEdit ? t("toast.docUpdated") : t("toast.docCreated"));
      onOpenChange(false);
      onSuccess();
    } catch {
      setError(t("common.errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? t("form.editTitle") : t("form.createTitle")}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="doc-title">{t("form.title")}</Label>
          <Input
            id="doc-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("form.titlePlaceholder")}
            required
            minLength={5}
            maxLength={300}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="doc-authors">{t("form.authors")}</Label>
            <Input
              id="doc-authors"
              value={authors}
              onChange={(e) => setAuthors(e.target.value)}
              placeholder={t("form.authorsPlaceholder")}
              required
              minLength={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doc-year">{t("form.year")}</Label>
            <Input
              id="doc-year"
              type="number"
              min={1950}
              max={new Date().getFullYear() + 1}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="doc-category">{t("form.category")}</Label>
            <Select
              id="doc-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`categories.${cat}`)}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doc-prodi">{t("form.studyProgram")}</Label>
            <Select
              id="doc-prodi"
              value={studyProgramId}
              onChange={(e) => setStudyProgramId(e.target.value)}
              required
            >
              {studyPrograms.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.code} — {getStudyProgramName(sp)}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="doc-keywords">{t("form.keywords")}</Label>
          <Input
            id="doc-keywords"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder={t("form.keywordsPlaceholder")}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="doc-abstract">{t("form.abstract")}</Label>
          <Textarea
            id="doc-abstract"
            rows={4}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            placeholder={t("form.abstractPlaceholder")}
            required
            minLength={20}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="doc-pdf">{t("form.pdfFile")}</Label>
          <div className="rounded-lg border border-dashed border-input bg-muted/30 p-3">
            <input
              id="doc-pdf"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              required={!isEdit}
              className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary-foreground hover:file:bg-primary/90"
            />
            {file ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary">
                <Upload className="h-3.5 w-3.5" />
                {t("form.pdfSelected", {
                  name: file.name,
                  size: formatFileSize(file.size),
                })}
              </p>
            ) : isEdit ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t("form.pdfReplaceHint")}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? t("common.saving") : t("common.save")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

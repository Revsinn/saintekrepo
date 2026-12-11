import { DocumentCategory } from "@prisma/client";
import { z } from "zod";

const CURRENT_YEAR = new Date().getFullYear();

export const DOCUMENT_CATEGORIES = Object.values(DocumentCategory) as [
  DocumentCategory,
  ...DocumentCategory[],
];

export const documentMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Judul minimal 5 karakter")
    .max(300, "Judul maksimal 300 karakter"),
  authors: z
    .string()
    .trim()
    .min(2, "Nama penulis wajib diisi")
    .max(300, "Nama penulis maksimal 300 karakter"),
  year: z.coerce
    .number()
    .int("Tahun harus berupa angka bulat")
    .min(1950, "Tahun minimal 1950")
    .max(CURRENT_YEAR + 1, `Tahun maksimal ${CURRENT_YEAR + 1}`),
  abstract: z
    .string()
    .trim()
    .min(20, "Abstrak minimal 20 karakter")
    .max(10000, "Abstrak maksimal 10.000 karakter"),
  keywords: z
    .string()
    .trim()
    .min(2, "Kata kunci wajib diisi")
    .max(500, "Kata kunci maksimal 500 karakter"),
  category: z.enum(DOCUMENT_CATEGORIES, {
    message: "Kategori harus salah satu dari JURNAL, SKRIPSI, PENELITIAN, ARTIKEL, atau LAPORAN",
  }),
  studyProgramId: z
    .string()
    .trim()
    .min(1, "Program studi wajib dipilih"),
});

export const documentUpdateSchema = documentMetadataSchema.partial();

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int("Rating harus berupa bilangan bulat 1-5")
    .min(1, "Rating minimal 1")
    .max(5, "Rating maksimal 5"),
  comment: z
    .string()
    .trim()
    .min(3, "Komentar minimal 3 karakter")
    .max(2000, "Komentar maksimal 2000 karakter"),
});

export type DocumentMetadataInput = z.infer<typeof documentMetadataSchema>;
export type DocumentUpdateInput = z.infer<typeof documentUpdateSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;

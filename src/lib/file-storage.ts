import crypto from "node:crypto";
import { createReadStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

export const MAX_PDF_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const UPLOAD_RELATIVE_DIR = "storage/uploads";

/**
 * Menentukan direktori absolut penyimpanan upload PDF:
 * - Jika `process.env.UPLOAD_DIR` diisi (mis. `/data/uploads` pada Railway/Docker Volume),
 *   path tersebut digunakan (mendukung path absolut maupun relatif terhadap project root).
 * - Jika kosong, otomatis fallback ke `<project-root>/storage/uploads` (kompatibel lokal XAMPP).
 */
export function getUploadAbsoluteDir(): string {
  const configuredDir = process.env.UPLOAD_DIR?.trim();
  if (!configuredDir) {
    return path.resolve(process.cwd(), UPLOAD_RELATIVE_DIR);
  }
  return path.isAbsolute(configuredDir)
    ? path.resolve(configuredDir)
    : path.resolve(process.cwd(), configuredDir);
}

export const UPLOAD_ABSOLUTE_DIR = getUploadAbsoluteDir();

const PDF_MAGIC_HEADER = "%PDF";

export class FileValidationError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "FileValidationError";
    this.statusCode = statusCode;
  }
}

export interface SavedPdfFile {
  fileName: string;
  filePath: string;
  fileSize: number;
}

/**
 * Membersihkan nama file asli agar aman untuk disimpan di metadata dan header Content-Disposition.
 */
export function sanitizeDisplayFileName(originalName: string): string {
  const baseName = path.basename(originalName || "document.pdf");
  const cleaned = baseName
    .replace(/[^\w.\-\s()]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 180);

  if (!cleaned) return "document.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

/**
 * Validasi ketat file PDF:
 * 1. Ukuran file > 0 dan <= 15MB
 * 2. MIME type adalah application/pdf & ekstensi .pdf
 * 3. Magic bytes 4 byte pertama adalah "%PDF" (0x25 0x50 0x44 0x46)
 */
export async function validatePdfFile(file: File): Promise<Buffer> {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new FileValidationError("File PDF wajib diunggah.");
  }

  if (file.size <= 0) {
    throw new FileValidationError("File PDF tidak boleh kosong.");
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new FileValidationError("Ukuran file PDF maksimal adalah 15MB.", 413);
  }

  const lowerName = (file.name || "").toLowerCase();
  if (!lowerName.endsWith(".pdf")) {
    throw new FileValidationError("Ekstensi file harus .pdf.");
  }

  if (file.type !== "application/pdf") {
    throw new FileValidationError(
      "Tipe MIME tidak valid. Hanya file application/pdf yang diperbolehkan."
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_PDF_SIZE_BYTES) {
    throw new FileValidationError("Ukuran file PDF maksimal adalah 15MB.", 413);
  }

  if (
    buffer.length < PDF_MAGIC_HEADER.length ||
    buffer.subarray(0, 4).toString("ascii") !== PDF_MAGIC_HEADER
  ) {
    throw new FileValidationError(
      "File tidak valid. Header magic bytes %PDF tidak ditemukan."
    );
  }

  return buffer;
}

/**
 * Memastikan path absolut file berada di dalam direktori upload aktif (`UPLOAD_DIR` / `storage/uploads`)
 * dan menolak upaya path traversal (`..`).
 * Path portabel dari DB (`storage/uploads/<file>.pdf`) otomatis dipetakan ke direktori upload aktif.
 */
export function resolveSafeUploadPath(storedFilePath: string): string {
  const uploadDir = getUploadAbsoluteDir();
  const normalizedPosix = storedFilePath.replace(/\\/g, "/").trim();

  if (!normalizedPosix || normalizedPosix.includes("\0")) {
    throw new FileValidationError("Path file tidak valid.", 400);
  }

  const segments = normalizedPosix.split("/").filter(Boolean);
  if (segments.includes("..")) {
    throw new FileValidationError("Path file tidak valid.", 400);
  }

  let relativeInsideUploads: string;
  if (
    normalizedPosix.startsWith(`${UPLOAD_RELATIVE_DIR}/`) ||
    normalizedPosix.startsWith(`./${UPLOAD_RELATIVE_DIR}/`)
  ) {
    relativeInsideUploads = normalizedPosix.replace(
      new RegExp(`^(\\.\\/)?${UPLOAD_RELATIVE_DIR}/`),
      ""
    );
  } else if (path.isAbsolute(storedFilePath)) {
    const resolvedInput = path.resolve(storedFilePath);
    const uploadsPrefix = `${uploadDir}${path.sep}`;
    if (!resolvedInput.startsWith(uploadsPrefix)) {
      throw new FileValidationError("Path file tidak valid.", 400);
    }
    relativeInsideUploads = path.relative(uploadDir, resolvedInput);
  } else {
    relativeInsideUploads = normalizedPosix.replace(/^\.\//, "");
  }

  const absolutePath = path.resolve(uploadDir, relativeInsideUploads);
  const uploadsPrefix = `${uploadDir}${path.sep}`;

  if (!absolutePath.startsWith(uploadsPrefix)) {
    throw new FileValidationError("Path file tidak valid.", 400);
  }

  return absolutePath;
}

/**
 * Memvalidasi dan menyimpan file PDF ke `<UPLOAD_DIR>/<uuid>.pdf`
 * sambil menyimpan path portabel `storage/uploads/<uuid>.pdf` di database.
 */
export async function savePdfFile(file: File): Promise<SavedPdfFile> {
  const buffer = await validatePdfFile(file);
  const uploadDir = getUploadAbsoluteDir();

  await fs.mkdir(uploadDir, { recursive: true });

  const uniqueName = `${crypto.randomUUID()}.pdf`;
  const relativePath = path.posix.join(UPLOAD_RELATIVE_DIR, uniqueName);
  const absolutePath = resolveSafeUploadPath(relativePath);

  await fs.writeFile(absolutePath, buffer);

  return {
    fileName: sanitizeDisplayFileName(file.name),
    filePath: relativePath,
    fileSize: buffer.length,
  };
}

/**
 * Membaca file PDF dari penyimpanan aktif (`UPLOAD_DIR` / `storage/uploads`) secara aman.
 */
export async function readPdfFile(storedFilePath: string): Promise<Buffer | null> {
  try {
    const absolutePath = resolveSafeUploadPath(storedFilePath);
    return await fs.readFile(absolutePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

/**
 * Membuka file PDF sebagai Web ReadableStream (chunk 64 KB) agar hemat RAM
 * saat melayani banyak preview/download bersamaan hingga 15 MB.
 */
export async function openPdfReadStream(
  storedFilePath: string
): Promise<{ stream: ReadableStream<Uint8Array>; size: number } | null> {
  try {
    const absolutePath = resolveSafeUploadPath(storedFilePath);
    const stat = await fs.stat(absolutePath);
    if (!stat.isFile()) return null;

    const nodeStream = createReadStream(absolutePath, {
      highWaterMark: 64 * 1024,
    });
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;
    return { stream: webStream, size: stat.size };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

/**
 * Menghapus file fisik PDF dari penyimpanan aktif (mengabaikan jika file sudah tidak ada).
 */
export async function deletePdfFile(storedFilePath: string): Promise<void> {
  if (!storedFilePath) return;

  try {
    const absolutePath = resolveSafeUploadPath(storedFilePath);
    await fs.unlink(absolutePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      return;
    }
    console.error(`[file-storage] Gagal menghapus file ${storedFilePath}:`, error);
  }
}

import {
  AccessAction,
  DocumentCategory,
  PrismaClient,
  Role,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const LEGACY_PLACEHOLDER_IDS = [
  "seed-doc-01",
  "seed-doc-02",
  "seed-doc-03",
  "seed-doc-04",
  "seed-doc-05",
];

const LEGACY_PLACEHOLDER_FILES = [
  "storage/uploads/seed-doc-01.pdf",
  "storage/uploads/seed-doc-02.pdf",
  "storage/uploads/seed-doc-03.pdf",
  "storage/uploads/seed-doc-04.pdf",
  "storage/uploads/seed-doc-05.pdf",
  "storage/uploads/seed-doc-05-tp.pdf",
];

interface SeedStudyProgram {
  code: string;
  nameId: string;
  nameEn: string;
}

interface SeedDocument {
  id: string;
  title: string;
  authors: string;
  year: number;
  abstract: string;
  keywords: string;
  category: DocumentCategory;
  fileName: string;
  filePath: string;
  sourceFile?: string;
  viewCount?: number;
  downloadCount?: number;
  studyProgramCode: string;
  uploadedByEmail?: string;
}

interface SeedDataset {
  studyPrograms: SeedStudyProgram[];
  documents: SeedDocument[];
}

function loadSeedData(): SeedDataset {
  const jsonPath = path.join(process.cwd(), "prisma", "seed-data.json");
  const raw = fs.readFileSync(jsonPath, "utf8");
  return JSON.parse(raw) as SeedDataset;
}

function getSeedUploadDir(): string {
  const configuredDir = process.env.UPLOAD_DIR?.trim();
  if (!configuredDir) {
    return path.resolve(process.cwd(), "storage/uploads");
  }
  return path.isAbsolute(configuredDir)
    ? path.resolve(configuredDir)
    : path.resolve(process.cwd(), configuredDir);
}

function resolveSeedTargetPdfPath(storedFilePath: string): string {
  const uploadDir = getSeedUploadDir();
  const fileNameOnly = path.basename(storedFilePath);
  return path.join(uploadDir, fileNameOnly);
}

/**
 * Menyiapkan file PDF untuk dokumen seed:
 * 1. Jika `sourceFile` diisi (mis. "prisma/sample-pdfs/file.pdf") dan ada di disk,
 *    file PDF asli akan divalidasi header %PDF lalu disalin ke direktori upload aktif (`UPLOAD_DIR` / `storage/uploads`).
 * 2. Jika file target sudah ada di direktori upload aktif, file tersebut langsung dipakai.
 * 3. Jika belum ada file fisik, sistem membuat PDF valid minimal (%PDF-1.4) sebagai fallback.
 */
function ensureDocumentPdf(doc: SeedDocument): number {
  const targetAbsolutePath = resolveSeedTargetPdfPath(doc.filePath);
  fs.mkdirSync(path.dirname(targetAbsolutePath), { recursive: true });

  if (doc.sourceFile && doc.sourceFile.trim().length > 0) {
    const sourceAbsolutePath = path.join(process.cwd(), doc.sourceFile.trim());
    if (fs.existsSync(sourceAbsolutePath)) {
      const sourceBuffer = fs.readFileSync(sourceAbsolutePath);
      if (sourceBuffer.subarray(0, 4).toString("ascii") !== "%PDF") {
        throw new Error(
          `File sumber '${doc.sourceFile}' pada dokumen '${doc.id}' bukan PDF valid (%PDF).`
        );
      }
      fs.writeFileSync(targetAbsolutePath, sourceBuffer);
      return sourceBuffer.length;
    }
    console.warn(
      `[seed] Peringatan: sourceFile '${doc.sourceFile}' tidak ditemukan. Fallback ke file target/placeholder.`
    );
  }

  if (!fs.existsSync(targetAbsolutePath)) {
    const safeTitle = doc.title.replace(/[()\\]/g, "").slice(0, 75);
    const safeAuthors = doc.authors.replace(/[()\\]/g, "").slice(0, 75);
    const streamContent = [
      "BT",
      "/F1 16 Tf",
      "50 750 Td",
      "(SaintekRepo - FST Digital Repository) Tj",
      "/F1 12 Tf",
      "0 -32 Td",
      `(${safeTitle}) Tj`,
      "0 -22 Td",
      `(Authors: ${safeAuthors}) Tj`,
      "0 -22 Td",
      `(Study Program: ${doc.studyProgramCode} | Category: ${doc.category} | Year: ${doc.year}) Tj`,
      "ET",
    ].join("\n");

    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
      `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ];

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [0];

    for (const obj of objects) {
      offsets.push(Buffer.byteLength(pdf, "utf8"));
      pdf += obj;
    }

    const xrefOffset = Buffer.byteLength(pdf, "utf8");
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += "0000000000 65535 f \n";
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }

    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    fs.writeFileSync(targetAbsolutePath, Buffer.from(pdf, "utf8"));
  }

  return fs.statSync(targetAbsolutePath).size;
}

async function main() {
  console.log("Seeding database SaintekRepo (Digital Repository FST)...");

  const dataset = loadSeedData();

  // 1. Seed 1 akun Admin & 1 akun User
  const adminPasswordHash = await bcrypt.hash("AdminFST123!", 10);
  const userPasswordHash = await bcrypt.hash("UserFST123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@fst.ac.id" },
    update: {
      name: "Administrator FST",
      role: Role.ADMIN,
      nimNip: "198501012010011001",
    },
    create: {
      name: "Administrator FST",
      email: "admin@fst.ac.id",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      nimNip: "198501012010011001",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "mahasiswa@fst.ac.id" },
    update: {
      name: "Budi Santoso",
      role: Role.USER,
      nimNip: "11220910000001",
    },
    create: {
      name: "Budi Santoso",
      email: "mahasiswa@fst.ac.id",
      passwordHash: userPasswordHash,
      role: Role.USER,
      nimNip: "11220910000001",
    },
  });

  const userByEmail = new Map<string, string>([
    [admin.email, admin.id],
    [user.email, user.id],
  ]);

  // 2. Seed 8 Program Studi FST dari prisma/seed-data.json
  const studyProgramMap = new Map<string, string>();
  for (const sp of dataset.studyPrograms) {
    const record = await prisma.studyProgram.upsert({
      where: { code: sp.code },
      update: {
        nameId: sp.nameId,
        nameEn: sp.nameEn,
      },
      create: sp,
    });
    studyProgramMap.set(record.code, record.id);
  }

  // 3. Hapus 5 record dokumen placeholder lama (seed-doc-01 s.d. seed-doc-05) & file fisiknya
  const removedLegacy = await prisma.document.deleteMany({
    where: { id: { in: LEGACY_PLACEHOLDER_IDS } },
  });
  if (removedLegacy.count > 0) {
    console.log(
      `- Pembersihan: ${removedLegacy.count} dokumen placeholder lama dihapus dari database.`
    );
  }

  let removedFilesCount = 0;
  for (const relFile of LEGACY_PLACEHOLDER_FILES) {
    const absPath = resolveSeedTargetPdfPath(relFile);
    if (fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
      removedFilesCount++;
    }
  }
  if (removedFilesCount > 0) {
    console.log(
      `- Pembersihan: ${removedFilesCount} file PDF placeholder lama dihapus dari storage/uploads/.`
    );
  }

  // 4. Seed seluruh dokumen asli dari prisma/seed-data.json secara idempoten
  const validCategories = new Set<string>(Object.values(DocumentCategory));

  for (const doc of dataset.documents) {
    if (!validCategories.has(doc.category)) {
      throw new Error(
        `Kategori '${doc.category}' pada dokumen '${doc.id}' tidak valid.`
      );
    }

    const studyProgramId = studyProgramMap.get(doc.studyProgramCode);
    if (!studyProgramId) {
      throw new Error(
        `Kode program studi '${doc.studyProgramCode}' pada dokumen '${doc.id}' tidak ditemukan.`
      );
    }

    const uploadedById =
      (doc.uploadedByEmail && userByEmail.get(doc.uploadedByEmail)) || admin.id;
    const fileSize = ensureDocumentPdf(doc);

    await prisma.document.upsert({
      where: { id: doc.id },
      update: {
        title: doc.title,
        authors: doc.authors,
        year: doc.year,
        abstract: doc.abstract,
        keywords: doc.keywords,
        category: doc.category,
        fileName: doc.fileName,
        filePath: doc.filePath,
        fileSize,
        studyProgramId,
        uploadedById,
      },
      create: {
        id: doc.id,
        title: doc.title,
        authors: doc.authors,
        year: doc.year,
        abstract: doc.abstract,
        keywords: doc.keywords,
        category: doc.category,
        fileName: doc.fileName,
        filePath: doc.filePath,
        fileSize,
        viewCount: doc.viewCount ?? 0,
        downloadCount: doc.downloadCount ?? 0,
        studyProgramId,
        uploadedById,
      },
    });
  }

  // 5. Bersihkan prodi lama "TL" jika masih ada dan tidak memiliki dokumen
  const legacyTl = await prisma.studyProgram.findUnique({
    where: { code: "TL" },
    include: { _count: { select: { documents: true } } },
  });
  if (legacyTl && legacyTl._count.documents === 0) {
    await prisma.studyProgram.delete({ where: { id: legacyTl.id } });
    console.log("- Migrasi: Program Studi lama 'TL' dihapus (digantikan 'TP').");
  }

  // 6. Seed interaksi awal (Bookmark, Review, AccessHistory) menunjuk ke ID dokumen asli baru
  const primaryDocId = dataset.documents[17]?.id ?? dataset.documents[0]?.id; // doc-fst-18 (Skripsi TI LSTM)
  const secondaryDocId = dataset.documents[4]?.id ?? dataset.documents[0]?.id; // doc-fst-05 (Jurnal AGR 2025)
  const tertiaryDocId = dataset.documents[18]?.id ?? dataset.documents[0]?.id; // doc-fst-19 (Skripsi TP Bukit Asam)

  if (primaryDocId) {
    await prisma.bookmark.upsert({
      where: {
        userId_documentId: {
          userId: user.id,
          documentId: primaryDocId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        documentId: primaryDocId,
      },
    });

    if (secondaryDocId && secondaryDocId !== primaryDocId) {
      await prisma.bookmark.upsert({
        where: {
          userId_documentId: {
            userId: user.id,
            documentId: secondaryDocId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          documentId: secondaryDocId,
        },
      });
    }

    await prisma.review.upsert({
      where: {
        userId_documentId: {
          userId: user.id,
          documentId: primaryDocId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        documentId: primaryDocId,
        rating: 5,
        comment:
          "Metodologi rolling windows pada LSTM dijelaskan dengan runtut dan sangat membantu sebagai referensi penelitian time series.",
      },
    });

    if (tertiaryDocId && tertiaryDocId !== primaryDocId) {
      await prisma.review.upsert({
        where: {
          userId_documentId: {
            userId: user.id,
            documentId: tertiaryDocId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          documentId: tertiaryDocId,
          rating: 5,
          comment:
            "Studi kasus match factor alat muat-angkut di PT Bukit Asam sangat aplikatif dan datanya lengkap.",
        },
      });
    }

    const existingHistoryCount = await prisma.accessHistory.count({
      where: { userId: user.id },
    });
    if (existingHistoryCount === 0) {
      await prisma.accessHistory.createMany({
        data: [
          {
            userId: user.id,
            documentId: primaryDocId,
            action: AccessAction.VIEW,
          },
          {
            userId: user.id,
            documentId: secondaryDocId ?? primaryDocId,
            action: AccessAction.DOWNLOAD,
          },
          {
            userId: user.id,
            documentId: tertiaryDocId ?? primaryDocId,
            action: AccessAction.VIEW,
          },
        ],
      });
    }
  }

  console.log("Seeding selesai:");
  console.log("- Admin  : admin@fst.ac.id / AdminFST123!");
  console.log("- User   : mahasiswa@fst.ac.id / UserFST123!");
  console.log(
    `- Prodi  : ${dataset.studyPrograms.map((s) => s.code).join(", ")} (${dataset.studyPrograms.length} Program Studi FST)`
  );
  console.log(
    `- Dokumen: ${dataset.documents.length} dokumen asli dari prisma/seed-data.json`
  );
}

main()
  .catch((error) => {
    console.error("Gagal menjalankan seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

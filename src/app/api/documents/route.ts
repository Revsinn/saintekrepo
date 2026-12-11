import { DocumentCategory, type Prisma } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import { getSession, requireAuth } from "@/lib/auth";
import {
  deletePdfFile,
  FileValidationError,
  savePdfFile,
} from "@/lib/file-storage";
import { prisma } from "@/lib/prisma";
import {
  DOCUMENT_CATEGORIES,
  documentMetadataSchema,
} from "@/lib/validations/document";

function resolveSortOrder(sort: string | null): Prisma.DocumentOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" }];
    case "popular":
      return [{ viewCount: "desc" }, { createdAt: "desc" }];
    case "most_downloaded":
      return [{ downloadCount: "desc" }, { createdAt: "desc" }];
    case "title_asc":
      return [{ title: "asc" }];
    case "title_desc":
      return [{ title: "desc" }];
    case "year_desc":
      return [{ year: "desc" }, { createdAt: "desc" }];
    case "year_asc":
      return [{ year: "asc" }, { createdAt: "desc" }];
    case "newest":
    default:
      return [{ createdAt: "desc" }];
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim() ?? "";
    const categoryParam = searchParams.get("category")?.trim().toUpperCase() ?? "";
    const studyProgramId = searchParams.get("studyProgramId")?.trim() ?? "";
    const yearParam = searchParams.get("year")?.trim() ?? "";
    const mine = searchParams.get("mine") === "true";
    const sort = searchParams.get("sort");

    const rawPage = Number(searchParams.get("page") ?? "1");
    const rawLimit = Number(searchParams.get("limit") ?? "9");
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(Math.floor(rawLimit), 50)
        : 9;

    const session = await getSession();
    const where: Prisma.DocumentWhereInput = {};

    if (q) {
      const orConditions: Prisma.DocumentWhereInput[] = [
        { title: { contains: q } },
        { authors: { contains: q } },
        { keywords: { contains: q } },
      ];

      if (/^\d{4}$/.test(q)) {
        orConditions.push({ year: Number(q) });
      }

      where.OR = orConditions;
    }

    if (
      categoryParam &&
      DOCUMENT_CATEGORIES.includes(categoryParam as DocumentCategory)
    ) {
      where.category = categoryParam as DocumentCategory;
    }

    if (studyProgramId) {
      where.studyProgramId = studyProgramId;
    }

    if (yearParam && /^\d{4}$/.test(yearParam)) {
      where.year = Number(yearParam);
    }

    if (mine) {
      if (!session) {
        return NextResponse.json(
          { error: "Autentikasi diperlukan untuk melihat dokumen milik Anda." },
          { status: 401 }
        );
      }
      where.uploadedById = session.sub;
    }

    const [total, documents] = await Promise.all([
      prisma.document.count({ where }),
      prisma.document.findMany({
        where,
        orderBy: resolveSortOrder(sort),
        skip: (page - 1) * limit,
        take: limit,
        include: {
          studyProgram: {
            select: {
              id: true,
              code: true,
              nameId: true,
              nameEn: true,
            },
          },
          uploadedBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
          _count: {
            select: {
              bookmarks: true,
              reviews: true,
            },
          },
        },
      }),
    ]);

    const documentIds = documents.map((d) => d.id);

    const [ratingAggregates, userBookmarks] = await Promise.all([
      documentIds.length > 0
        ? prisma.review.groupBy({
            by: ["documentId"],
            where: { documentId: { in: documentIds } },
            _avg: { rating: true },
          })
        : Promise.resolve([]),
      session && documentIds.length > 0
        ? prisma.bookmark.findMany({
            where: {
              userId: session.sub,
              documentId: { in: documentIds },
            },
            select: { documentId: true },
          })
        : Promise.resolve([]),
    ]);

    const ratingMap = new Map<string, number>();
    for (const item of ratingAggregates) {
      ratingMap.set(
        item.documentId,
        item._avg.rating ? Number(item._avg.rating.toFixed(1)) : 0
      );
    }

    const bookmarkedSet = new Set(userBookmarks.map((b) => b.documentId));

    const data = documents.map((doc) => ({
      ...doc,
      averageRating: ratingMap.get(doc.id) ?? 0,
      isBookmarked: bookmarkedSet.has(doc.id),
    }));

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return NextResponse.json(
      {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/documents]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil daftar dokumen." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let savedFilePath: string | null = null;

  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Request harus menggunakan multipart/form-data." },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const rawFile = formData.get("file");

    if (!(rawFile instanceof File)) {
      return NextResponse.json(
        { error: "File PDF wajib diunggah pada field 'file'." },
        { status: 400 }
      );
    }

    const parsedMetadata = documentMetadataSchema.safeParse({
      title: formData.get("title"),
      authors: formData.get("authors"),
      year: formData.get("year"),
      abstract: formData.get("abstract"),
      keywords: formData.get("keywords"),
      category: String(formData.get("category") ?? "").toUpperCase(),
      studyProgramId: formData.get("studyProgramId"),
    });

    if (!parsedMetadata.success) {
      return NextResponse.json(
        {
          error: "Validasi metadata dokumen gagal.",
          details: parsedMetadata.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const studyProgram = await prisma.studyProgram.findUnique({
      where: { id: parsedMetadata.data.studyProgramId },
      select: { id: true },
    });

    if (!studyProgram) {
      return NextResponse.json(
        { error: "Program studi yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }

    const savedPdf = await savePdfFile(rawFile);
    savedFilePath = savedPdf.filePath;

    const createdDocument = await prisma.document.create({
      data: {
        title: parsedMetadata.data.title,
        authors: parsedMetadata.data.authors,
        year: parsedMetadata.data.year,
        abstract: parsedMetadata.data.abstract,
        keywords: parsedMetadata.data.keywords,
        category: parsedMetadata.data.category,
        studyProgramId: parsedMetadata.data.studyProgramId,
        fileName: savedPdf.fileName,
        filePath: savedPdf.filePath,
        fileSize: savedPdf.fileSize,
        uploadedById: auth.user.id,
      },
      include: {
        studyProgram: {
          select: {
            id: true,
            code: true,
            nameId: true,
            nameEn: true,
          },
        },
        uploadedBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Dokumen berhasil diunggah.",
        document: createdDocument,
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedFilePath) {
      await deletePdfFile(savedFilePath);
    }

    if (error instanceof FileValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error("[POST /api/documents]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengunggah dokumen." },
      { status: 500 }
    );
  }
}

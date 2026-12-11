import { NextResponse } from "next/server";
import { getSession, requireAuth } from "@/lib/auth";
import {
  deletePdfFile,
  FileValidationError,
  savePdfFile,
} from "@/lib/file-storage";
import { prisma } from "@/lib/prisma";
import { documentUpdateSchema } from "@/lib/validations/document";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const session = await getSession();

    const document = await prisma.document.findUnique({
      where: { id },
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
            email: true,
            role: true,
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          },
        },
        _count: {
          select: {
            bookmarks: true,
            reviews: true,
          },
        },
      },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const totalRating = document.reviews.reduce((acc, rev) => acc + rev.rating, 0);
    const averageRating =
      document.reviews.length > 0
        ? Number((totalRating / document.reviews.length).toFixed(1))
        : 0;

    let isBookmarked = false;
    if (session) {
      const existingBookmark = await prisma.bookmark.findUnique({
        where: {
          userId_documentId: {
            userId: session.sub,
            documentId: document.id,
          },
        },
        select: { id: true },
      });
      isBookmarked = Boolean(existingBookmark);
    }

    const userReview = session
      ? document.reviews.find((r) => r.userId === session.sub) ?? null
      : null;

    const canManage = Boolean(
      session && (session.role === "ADMIN" || session.sub === document.uploadedById)
    );

    return NextResponse.json(
      {
        document: {
          ...document,
          averageRating,
          reviewCount: document._count.reviews,
          bookmarkCount: document._count.bookmarks,
          isBookmarked,
          userReview,
          canManage,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/documents/[id]]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil detail dokumen." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  let newlySavedFilePath: string | null = null;

  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const isOwnerOrAdmin =
      auth.user.role === "ADMIN" || existing.uploadedById === auth.user.id;
    if (!isOwnerOrAdmin) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk mengubah dokumen ini." },
        { status: 403 }
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    let rawPayload: Record<string, unknown> = {};
    let replacementFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const fields = [
        "title",
        "authors",
        "year",
        "abstract",
        "keywords",
        "category",
        "studyProgramId",
      ] as const;

      for (const field of fields) {
        const value = formData.get(field);
        if (value !== null && value !== "") {
          rawPayload[field] =
            field === "category" ? String(value).toUpperCase() : value;
        }
      }

      const fileEntry = formData.get("file");
      if (fileEntry instanceof File && fileEntry.size > 0) {
        replacementFile = fileEntry;
      }
    } else {
      const jsonBody = await request.json().catch(() => null);
      if (!jsonBody || typeof jsonBody !== "object") {
        return NextResponse.json(
          { error: "Body request tidak valid." },
          { status: 400 }
        );
      }
      rawPayload = { ...jsonBody };
      if (typeof rawPayload.category === "string") {
        rawPayload.category = rawPayload.category.toUpperCase();
      }
    }

    const parsed = documentUpdateSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validasi pembaruan dokumen gagal.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (parsed.data.studyProgramId) {
      const sp = await prisma.studyProgram.findUnique({
        where: { id: parsed.data.studyProgramId },
        select: { id: true },
      });
      if (!sp) {
        return NextResponse.json(
          { error: "Program studi yang dipilih tidak ditemukan." },
          { status: 400 }
        );
      }
    }

    let fileUpdateData: {
      fileName?: string;
      filePath?: string;
      fileSize?: number;
    } = {};

    if (replacementFile) {
      const savedPdf = await savePdfFile(replacementFile);
      newlySavedFilePath = savedPdf.filePath;
      fileUpdateData = {
        fileName: savedPdf.fileName,
        filePath: savedPdf.filePath,
        fileSize: savedPdf.fileSize,
      };
    }

    if (Object.keys(parsed.data).length === 0 && !replacementFile) {
      return NextResponse.json(
        { error: "Tidak ada data yang diperbarui." },
        { status: 400 }
      );
    }

    const updated = await prisma.document.update({
      where: { id },
      data: {
        ...parsed.data,
        ...fileUpdateData,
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

    if (newlySavedFilePath && existing.filePath !== newlySavedFilePath) {
      await deletePdfFile(existing.filePath);
    }

    return NextResponse.json(
      {
        message: "Dokumen berhasil diperbarui.",
        document: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    if (newlySavedFilePath) {
      await deletePdfFile(newlySavedFilePath);
    }

    if (error instanceof FileValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    console.error("[PATCH /api/documents/[id]]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui dokumen." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({
      where: { id },
      select: {
        id: true,
        filePath: true,
        uploadedById: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const isOwnerOrAdmin =
      auth.user.role === "ADMIN" || existing.uploadedById === auth.user.id;
    if (!isOwnerOrAdmin) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk menghapus dokumen ini." },
        { status: 403 }
      );
    }

    await prisma.document.delete({
      where: { id: existing.id },
    });

    await deletePdfFile(existing.filePath);

    return NextResponse.json(
      { message: "Dokumen dan file fisik berhasil dihapus." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/documents/[id]]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus dokumen." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id: documentId } = await context.params;

    const [bookmark, bookmarkCount] = await Promise.all([
      prisma.bookmark.findUnique({
        where: {
          userId_documentId: {
            userId: auth.user.id,
            documentId,
          },
        },
        select: { id: true },
      }),
      prisma.bookmark.count({ where: { documentId } }),
    ]);

    return NextResponse.json(
      {
        bookmarked: Boolean(bookmark),
        bookmarkCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/documents/[id]/bookmark]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memeriksa status bookmark." },
      { status: 500 }
    );
  }
}

/**
 * Toggle bookmark (tambah jika belum ada, hapus jika sudah ada).
 */
export async function POST(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id: documentId } = await context.params;

    const document = await prisma.document.findUnique({
      where: { id: documentId },
      select: { id: true },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_documentId: {
          userId: auth.user.id,
          documentId,
        },
      },
      select: { id: true },
    });

    let bookmarked: boolean;

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } });
      bookmarked = false;
    } else {
      await prisma.bookmark.create({
        data: {
          userId: auth.user.id,
          documentId,
        },
      });
      bookmarked = true;
    }

    const bookmarkCount = await prisma.bookmark.count({ where: { documentId } });

    return NextResponse.json(
      {
        message: bookmarked
          ? "Dokumen ditambahkan ke bookmark."
          : "Dokumen dihapus dari bookmark.",
        bookmarked,
        bookmarkCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/documents/[id]/bookmark]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengubah status bookmark." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id: documentId } = await context.params;

    await prisma.bookmark.deleteMany({
      where: {
        userId: auth.user.id,
        documentId,
      },
    });

    const bookmarkCount = await prisma.bookmark.count({ where: { documentId } });

    return NextResponse.json(
      {
        message: "Bookmark berhasil dihapus.",
        bookmarked: false,
        bookmarkCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/documents/[id]/bookmark]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus bookmark." },
      { status: 500 }
    );
  }
}

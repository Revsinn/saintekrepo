import { NextResponse, type NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations/document";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getRatingSummary(documentId: string) {
  const aggregate = await prisma.review.aggregate({
    where: { documentId },
    _avg: { rating: true },
    _count: { id: true },
  });

  return {
    averageRating: aggregate._avg.rating
      ? Number(aggregate._avg.rating.toFixed(1))
      : 0,
    totalReviews: aggregate._count.id,
  };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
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

    const [reviews, summary] = await Promise.all([
      prisma.review.findMany({
        where: { documentId },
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
      }),
      getRatingSummary(documentId),
    ]);

    return NextResponse.json(
      {
        data: reviews,
        ...summary,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/documents/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil ulasan dokumen." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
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

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request harus berupa JSON yang valid." },
        { status: 400 }
      );
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validasi ulasan gagal.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const review = await prisma.review.upsert({
      where: {
        userId_documentId: {
          userId: auth.user.id,
          documentId,
        },
      },
      update: {
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
      create: {
        userId: auth.user.id,
        documentId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    const summary = await getRatingSummary(documentId);

    return NextResponse.json(
      {
        message: "Ulasan berhasil disimpan.",
        review,
        ...summary,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/documents/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan ulasan." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { id: documentId } = await context.params;
    const reviewIdParam = request.nextUrl.searchParams.get("reviewId");

    if (reviewIdParam && auth.user.role === "ADMIN") {
      const target = await prisma.review.findFirst({
        where: { id: reviewIdParam, documentId },
        select: { id: true },
      });
      if (!target) {
        return NextResponse.json(
          { error: "Ulasan tidak ditemukan." },
          { status: 404 }
        );
      }
      await prisma.review.delete({ where: { id: target.id } });
    } else {
      const deleted = await prisma.review.deleteMany({
        where: {
          userId: auth.user.id,
          documentId,
        },
      });
      if (deleted.count === 0) {
        return NextResponse.json(
          { error: "Ulasan Anda pada dokumen ini tidak ditemukan." },
          { status: 404 }
        );
      }
    }

    const summary = await getRatingSummary(documentId);

    return NextResponse.json(
      {
        message: "Ulasan berhasil dihapus.",
        ...summary,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/documents/[id]/reviews]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus ulasan." },
      { status: 500 }
    );
  }
}

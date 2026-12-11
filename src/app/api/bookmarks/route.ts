import { NextResponse, type NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const rawPage = Number(request.nextUrl.searchParams.get("page") ?? "1");
    const rawLimit = Number(request.nextUrl.searchParams.get("limit") ?? "12");
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(Math.floor(rawLimit), 50)
        : 12;

    const where = { userId: auth.user.id };

    const [total, bookmarks] = await Promise.all([
      prisma.bookmark.count({ where }),
      prisma.bookmark.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          document: {
            include: {
              studyProgram: {
                select: {
                  id: true,
                  code: true,
                  nameId: true,
                  nameEn: true,
                },
              },
              _count: {
                select: {
                  bookmarks: true,
                  reviews: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        data: bookmarks,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[GET /api/bookmarks]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil daftar bookmark." },
      { status: 500 }
    );
  }
}

import { AccessAction, type Prisma } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = request.nextUrl;
    const actionParam = searchParams.get("action")?.trim().toUpperCase();
    const rawPage = Number(searchParams.get("page") ?? "1");
    const rawLimit = Number(searchParams.get("limit") ?? "15");

    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(Math.floor(rawLimit), 50)
        : 15;

    const where: Prisma.AccessHistoryWhereInput = {
      userId: auth.user.id,
    };

    if (
      actionParam === AccessAction.VIEW ||
      actionParam === AccessAction.DOWNLOAD
    ) {
      where.action = actionParam;
    }

    const [total, histories] = await Promise.all([
      prisma.accessHistory.count({ where }),
      prisma.accessHistory.findMany({
        where,
        orderBy: { accessedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          document: {
            select: {
              id: true,
              title: true,
              authors: true,
              year: true,
              category: true,
              fileName: true,
              fileSize: true,
              viewCount: true,
              downloadCount: true,
              studyProgram: {
                select: {
                  id: true,
                  code: true,
                  nameId: true,
                  nameEn: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        data: histories,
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
    console.error("[GET /api/history]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil riwayat akses." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    await prisma.accessHistory.deleteMany({
      where: { userId: auth.user.id },
    });

    return NextResponse.json(
      { message: "Riwayat akses berhasil dibersihkan." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/history]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membersihkan riwayat akses." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const studyPrograms = await prisma.studyProgram.findMany({
      orderBy: { code: "asc" },
      include: {
        _count: {
          select: { documents: true },
        },
      },
    });

    return NextResponse.json(
      { data: studyPrograms },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("[GET /api/study-programs]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil daftar program studi." },
      { status: 500 }
    );
  }
}

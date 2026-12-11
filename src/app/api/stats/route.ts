import { DocumentCategory } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALL_CATEGORIES: DocumentCategory[] = [
  DocumentCategory.JURNAL,
  DocumentCategory.SKRIPSI,
  DocumentCategory.PENELITIAN,
  DocumentCategory.ARTIKEL,
  DocumentCategory.LAPORAN,
];

export async function GET() {
  try {
    const [
      documentAggregates,
      totalUsers,
      totalReviews,
      totalBookmarks,
      categoryGroups,
      studyPrograms,
      yearGroups,
      topDocuments,
    ] = await Promise.all([
      prisma.document.aggregate({
        _count: { id: true },
        _sum: { viewCount: true, downloadCount: true },
      }),
      prisma.user.count(),
      prisma.review.count(),
      prisma.bookmark.count(),
      prisma.document.groupBy({
        by: ["category"],
        _count: { id: true },
        _sum: { viewCount: true, downloadCount: true },
      }),
      prisma.studyProgram.findMany({
        orderBy: { code: "asc" },
        include: {
          _count: {
            select: { documents: true },
          },
        },
      }),
      prisma.document.groupBy({
        by: ["year"],
        _count: { id: true },
        orderBy: { year: "asc" },
      }),
      prisma.document.findMany({
        orderBy: [{ viewCount: "desc" }, { downloadCount: "desc" }],
        take: 5,
        select: {
          id: true,
          title: true,
          authors: true,
          year: true,
          category: true,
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
      }),
    ]);

    const categoryMap = new Map(
      categoryGroups.map((item) => [
        item.category,
        {
          count: item._count.id,
          views: item._sum.viewCount ?? 0,
          downloads: item._sum.downloadCount ?? 0,
        },
      ])
    );

    const byCategory = ALL_CATEGORIES.map((category) => {
      const stats = categoryMap.get(category);
      return {
        category,
        count: stats?.count ?? 0,
        views: stats?.views ?? 0,
        downloads: stats?.downloads ?? 0,
      };
    });

    const byStudyProgram = studyPrograms.map((sp) => ({
      id: sp.id,
      code: sp.code,
      nameId: sp.nameId,
      nameEn: sp.nameEn,
      count: sp._count.documents,
    }));

    const byYear = yearGroups.map((item) => ({
      year: item.year,
      count: item._count.id,
    }));

    return NextResponse.json(
      {
        summary: {
          totalDocuments: documentAggregates._count.id,
          totalViews: documentAggregates._sum.viewCount ?? 0,
          totalDownloads: documentAggregates._sum.downloadCount ?? 0,
          totalUsers,
          totalReviews,
          totalBookmarks,
          totalStudyPrograms: studyPrograms.length,
        },
        byCategory,
        byStudyProgram,
        byYear,
        topDocuments,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=15, stale-while-revalidate=30",
        },
      }
    );
  } catch (error) {
    console.error("[GET /api/stats]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil statistik repositori." },
      { status: 500 }
    );
  }
}

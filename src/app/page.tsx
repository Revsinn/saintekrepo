import { prisma } from "@/lib/prisma";
import { CatalogClient } from "@/components/catalog/catalog-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let studyPrograms: {
    id: string;
    code: string;
    nameId: string;
    nameEn: string;
  }[] = [];

  let summary = {
    totalDocuments: 0,
    totalStudyPrograms: 0,
    totalViews: 0,
    totalDownloads: 0,
  };

  try {
    const [spList, agg] = await Promise.all([
      prisma.studyProgram.findMany({
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          nameId: true,
          nameEn: true,
        },
      }),
      prisma.document.aggregate({
        _count: { id: true },
        _sum: { viewCount: true, downloadCount: true },
      }),
    ]);

    studyPrograms = spList;
    summary = {
      totalDocuments: agg._count.id,
      totalStudyPrograms: spList.length,
      totalViews: agg._sum.viewCount ?? 0,
      totalDownloads: agg._sum.downloadCount ?? 0,
    };
  } catch (error) {
    console.error("[HomePage] Gagal memuat data awal:", error);
  }

  return (
    <CatalogClient
      initialStudyPrograms={studyPrograms}
      initialSummary={summary}
    />
  );
}

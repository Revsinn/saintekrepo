import { getSession } from "@/lib/auth";
import type { DocumentItemDTO } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { CatalogClient } from "@/components/catalog/catalog-client";

export const dynamic = "force-dynamic";

const INITIAL_PAGE_LIMIT = 9;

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

  let initialDocuments: DocumentItemDTO[] = [];
  let initialPagination = {
    page: 1,
    limit: INITIAL_PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  };

  try {
    const [session, spList, agg, firstPageDocs] = await Promise.all([
      getSession(),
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
      prisma.document.findMany({
        orderBy: [{ createdAt: "desc" }],
        take: INITIAL_PAGE_LIMIT,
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

    const docIds = firstPageDocs.map((d) => d.id);
    const [ratingAggregates, userBookmarks] = await Promise.all([
      docIds.length > 0
        ? prisma.review.groupBy({
            by: ["documentId"],
            where: { documentId: { in: docIds } },
            _avg: { rating: true },
          })
        : Promise.resolve([]),
      session && docIds.length > 0
        ? prisma.bookmark.findMany({
            where: { userId: session.sub, documentId: { in: docIds } },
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

    studyPrograms = spList;
    const total = agg._count.id;
    summary = {
      totalDocuments: total,
      totalStudyPrograms: spList.length,
      totalViews: agg._sum.viewCount ?? 0,
      totalDownloads: agg._sum.downloadCount ?? 0,
    };

    initialDocuments = firstPageDocs.map((doc) => ({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      averageRating: ratingMap.get(doc.id) ?? 0,
      isBookmarked: bookmarkedSet.has(doc.id),
    }));

    initialPagination = {
      page: 1,
      limit: INITIAL_PAGE_LIMIT,
      total,
      totalPages: Math.max(1, Math.ceil(total / INITIAL_PAGE_LIMIT)),
    };
  } catch (error) {
    console.error("[HomePage] Gagal memuat data awal:", error);
  }

  return (
    <CatalogClient
      initialStudyPrograms={studyPrograms}
      initialSummary={summary}
      initialDocuments={initialDocuments}
      initialPagination={initialPagination}
    />
  );
}

import { AccessAction } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { openPdfReadStream, sanitizeDisplayFileName } from "@/lib/file-storage";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const modeParam = request.nextUrl.searchParams.get("mode")?.toLowerCase();
    const isDownload = modeParam === "download";
    const action = isDownload ? AccessAction.DOWNLOAD : AccessAction.VIEW;

    const document = await prisma.document.findUnique({
      where: { id },
      select: {
        id: true,
        fileName: true,
        filePath: true,
      },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Dokumen tidak ditemukan." },
        { status: 404 }
      );
    }

    const pdfStreamResult = await openPdfReadStream(document.filePath);
    if (!pdfStreamResult) {
      return NextResponse.json(
        { error: "File fisik PDF tidak ditemukan di server." },
        { status: 404 }
      );
    }

    const session = await getSession();

    // Validasi userId masih ada di DB sebelum dicatat agar tidak melanggar FK jika sesi lama
    let validUserId: string | null = null;
    if (session?.sub) {
      const existingUser = await prisma.user.findUnique({
        where: { id: session.sub },
        select: { id: true },
      });
      validUserId = existingUser?.id ?? null;
    }

    await prisma.$transaction([
      prisma.document.update({
        where: { id: document.id },
        data: isDownload
          ? { downloadCount: { increment: 1 } }
          : { viewCount: { increment: 1 } },
      }),
      prisma.accessHistory.create({
        data: {
          userId: validUserId,
          documentId: document.id,
          action,
        },
      }),
    ]);

    const safeFileName = sanitizeDisplayFileName(document.fileName);
    const encodedFileName = encodeURIComponent(safeFileName);
    const disposition = isDownload ? "attachment" : "inline";

    return new NextResponse(pdfStreamResult.stream, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdfStreamResult.size),
        "Content-Disposition": `${disposition}; filename="${safeFileName}"; filename*=UTF-8''${encodedFileName}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[GET /api/documents/[id]/file]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses file PDF." },
      { status: 500 }
    );
  }
}

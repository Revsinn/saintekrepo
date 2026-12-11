import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { deletePdfFile } from "@/lib/file-storage";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(150).optional(),
  role: z.enum([Role.ADMIN, Role.USER]).optional(),
  nimNip: z
    .string()
    .trim()
    .max(50)
    .nullable()
    .optional(),
});

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Body request harus berupa JSON yang valid." },
        { status: 400 }
      );
    }

    const parsed = adminUpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validasi pembaruan pengguna gagal.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (id === auth.user.id && parsed.data.role && parsed.data.role !== Role.ADMIN) {
      return NextResponse.json(
        { error: "Anda tidak dapat menurunkan role akun Anda sendiri." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nimNip: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        message: "Data pengguna berhasil diperbarui.",
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[PATCH /api/admin/users/[id]]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memperbarui pengguna." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;

    const { id } = await context.params;

    if (id === auth.user.id) {
      return NextResponse.json(
        { error: "Anda tidak dapat menghapus akun Anda sendiri." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        documents: {
          select: { filePath: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.user.delete({ where: { id: existing.id } });

    await Promise.all(
      existing.documents.map((doc) => deletePdfFile(doc.filePath))
    );

    return NextResponse.json(
      { message: "Pengguna berhasil dihapus." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[DELETE /api/admin/users/[id]]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghapus pengguna." },
      { status: 500 }
    );
  }
}

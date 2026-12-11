import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser, getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { user: null, error: "Belum terautentikasi." },
        { status: 401 }
      );
    }

    const user = await getCurrentUser();
    if (!user) {
      await clearSessionCookie();
      return NextResponse.json(
        { user: null, error: "Sesi tidak valid atau pengguna tidak ditemukan." },
        { status: 401 }
      );
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/auth/me]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat mengambil sesi pengguna." },
      { status: 500 }
    );
  }
}

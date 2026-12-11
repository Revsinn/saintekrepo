import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    await clearSessionCookie();
    return NextResponse.json(
      { message: "Logout berhasil." },
      { status: 200 }
    );
  } catch (error) {
    console.error("[POST /api/auth/logout]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal saat memproses logout." },
      { status: 500 }
    );
  }
}

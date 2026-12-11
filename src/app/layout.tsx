import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { AuthProvider } from "@/contexts/auth-context";
import { ToastProvider } from "@/contexts/toast-context";
import {
  LanguageProvider,
  LOCALE_COOKIE_NAME,
  type Locale,
} from "@/contexts/language-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "SaintekRepo — FST Digital Repository",
    template: "%s | SaintekRepo",
  },
  description:
    "SaintekRepo — Repositori Digital Karya Ilmiah Fakultas Sains dan Teknologi (FST): Jurnal, Skripsi, Penelitian, Artikel, dan Laporan.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const initialLocale: Locale = rawLocale === "en" ? "en" : "id";

  let initialUser = null;
  try {
    const user = await getCurrentUser();
    if (user) {
      initialUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        nimNip: user.nimNip,
      };
    }
  } catch {
    initialUser = null;
  }

  return (
    <html lang={initialLocale}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} flex min-h-screen flex-col font-sans antialiased`}
      >
        <LanguageProvider initialLocale={initialLocale}>
          <AuthProvider initialUser={initialUser}>
            <ToastProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </ToastProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

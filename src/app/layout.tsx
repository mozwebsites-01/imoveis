import type { Metadata } from "next";
import { Inter, Manrope, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", style: ["italic", "normal"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(url),
    title: { default: s.seoTitle, template: `%s | ${s.companyName}` },
    description: s.seoDescription,
    openGraph: { type: "website", locale: "pt_MZ", siteName: s.companyName, title: s.seoTitle, description: s.seoDescription },
    icons: { icon: "/images/branding/icon.svg" },
    alternates: { canonical: "/" },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-MZ" className={`${inter.variable} ${manrope.variable} ${playfair.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-right" toastOptions={{ style: { borderRadius: 3 } }} />
      </body>
    </html>
  );
}

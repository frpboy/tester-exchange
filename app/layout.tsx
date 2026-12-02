import type { Metadata, Viewport } from "next";
import { Fraunces, Archivo } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import PwaRegister from "@/components/PwaRegister";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600", "700", "900"] });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "TesterCircle - India-first free test-for-test exchange for Google Play closed testing and iOS TestFlight",
  description: "TesterCircle is an India-first free test-for-test exchange for Google Play closed testing and iOS TestFlight feedback. No paid testers.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "TesterCircle" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192" }, { url: "/icons/icon-512.png", sizes: "512x512" }],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = { themeColor: "#201A15" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${archivo.variable}`}>
        <PwaRegister />
        <Nav />
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="rule-double mx-auto max-w-5xl px-4 py-6 text-center">
          <p className="micro text-ink/60">TesterCircle · Est. 2026 · India first</p>
          <p className="mt-2 text-sm text-inksoft">Free forever. No paid testers, real feedback only.</p>
        </footer>
      </body>
    </html>
  );
}

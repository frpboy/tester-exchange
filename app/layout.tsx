import type { Metadata, Viewport } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import PwaRegister from "@/components/PwaRegister";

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

export const viewport: Viewport = { themeColor: "#059669" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        <Nav />
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="border-t py-6 text-center text-sm text-neutral-500">TesterCircle. Free forever. No paid testers, real feedback only.</footer>
      </body>
    </html>
  );
}

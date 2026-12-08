import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "Mother Care", manifest: "/manifest.json", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0F5C63" };

const nav = [["/", "Today"], ["/meds", "Medications"], ["/trends", "Trends"], ["/profile", "Profile"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div role="alert" className="bg-red-700 px-4 py-3 text-center text-base font-semibold text-white">
          For sudden confusion, breathing difficulty, choking, stroke signs, or serious falls — call emergency services immediately.
        </div>
        <nav className="sticky top-0 z-10 flex border-b border-line bg-white">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className="flex min-h-[52px] flex-1 items-center justify-center text-base font-medium active:bg-slate-100">{label}</Link>
          ))}
        </nav>
        <main className="mx-auto max-w-3xl p-4">{children}</main>
      </body>
    </html>
  );
}

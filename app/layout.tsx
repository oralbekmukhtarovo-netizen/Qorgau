import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QALQAN KYZYLORDA — Заң мен Тәртіп AI",
  description:
    "INNOFEST QYZYLORDA 2026: Кибер-алаяқтықтан қорғау, Қызылорда қауіпсіздік картасы және заңгер-көмекші AI платформасы",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="kk">
      <body className="antialiased bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}

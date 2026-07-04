import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI EduControl Platform",
  description: "Automated educational content platform — AI generation, media automation, code review, and analytics.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-200 antialiased">{children}</body>
    </html>
  );
}
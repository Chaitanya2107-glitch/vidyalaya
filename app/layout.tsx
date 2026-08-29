import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tech Crystals",
  description:
    "AI-powered personalized learning platform — transform educational text into presentations and track student mastery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

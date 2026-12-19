import "@josefinaestevez/ui/fonts.css";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "@josefinaestevez/ui fixture" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-surface font-text text-text">{children}</body>
    </html>
  );
}

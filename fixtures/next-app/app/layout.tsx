import "@josefinaestevez/ui/fonts.css";
import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "@josefinaestevez/ui fixture" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-arcana-ink font-sans text-arcana-parchment">
        {children}
      </body>
    </html>
  );
}

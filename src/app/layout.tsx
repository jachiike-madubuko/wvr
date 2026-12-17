import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { DemoTourPill } from "@/components/demo/DemoTourPill";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weavr — Room 204",
  description: "Calendar-first, standards-aware, interest-personalized teacher room.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#05070e] text-[#f6f1ea] antialiased">
        {children}
        <Suspense fallback={null}>
          <DemoTourPill />
        </Suspense>
      </body>
    </html>
  );
}

// Copyright (c) 2026 ZOLU Technologies Ltd. All rights reserved.

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClientGuard } from "./client-guard";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZOLU Developer Hub",
  description: "Developer console for testing ZOLU Driver, Rider, and Admin apps",
};

interface LayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <ClientGuard>{children}</ClientGuard>
      </body>
    </html>
  );
}

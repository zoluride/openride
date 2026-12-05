// Copyright (c) 2026 ZOLU Technologies Ltd. All rights reserved.

import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'ZoluRide Admin',
  description: 'Operator dispatch and compliance console',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

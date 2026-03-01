import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RENTAL PS MAHKOTA - Billing System",
  description: "Sistem billing rental PlayStation - Sidoarjo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}

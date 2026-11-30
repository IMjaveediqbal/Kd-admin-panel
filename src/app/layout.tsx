import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KDA Admin Panel",
  description: "Secure administration for the Khowar Dataset platform."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
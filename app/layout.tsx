import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Code Dashboard",
  description: "Track how many problems you solve each day.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

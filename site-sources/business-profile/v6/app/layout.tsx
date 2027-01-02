import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Last Bench — Master Business Profile",
  description:
    "Last Bench ONENESS: develop people, build businesses and connect intelligence through CLASS[Λ], Co.Lab and co.rtex.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/brand/logo-icon.png",
    shortcut: "/brand/logo-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

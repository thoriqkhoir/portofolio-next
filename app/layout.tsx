import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const atypDisplay = localFont({
  // Only the weights the site uses (italic text uses Georgia), subset to
  // Latin and compressed as WOFF2: ~220 KB total instead of ~3.7 MB of TTF.
  src: [
    { path: "./fonts/AtypDisplay-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/AtypDisplay-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/AtypDisplay-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/AtypDisplay-Semibold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/AtypDisplay-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-atyp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thoriq Khoir — Web Developer",
  description:
    "Portfolio of Thoriq Khoir — a web developer from Indonesia building modern, functional, and detail-focused digital experiences.",
  openGraph: {
    title: "Thoriq Khoir — Web Developer",
    description:
      "Web developer from Indonesia building modern, functional, and detail-focused digital experiences.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={atypDisplay.variable}>
      <body>{children}</body>
    </html>
  );
}

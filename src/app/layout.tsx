import type { Metadata } from "next";
import { Amiri, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const amiri = Amiri({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
});

export const metadata: Metadata = {
  title: "Khatam Quran Planner",
  description: "Build a personalized Quran khatam schedule and track daily progress.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${amiri.variable} ${plexSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}

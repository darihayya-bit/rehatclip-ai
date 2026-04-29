import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RehatClip — AI Video Clipper",
  description:
    "Turn long-form videos into viral short clips with AI-powered highlight detection, smart subtitles, and automatic reframing.",
  keywords: [
    "AI video clipper",
    "video highlights",
    "TikTok clips",
    "YouTube Shorts",
    "Reels",
    "auto subtitle",
    "viral clips",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

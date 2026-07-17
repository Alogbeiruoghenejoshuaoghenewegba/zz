import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LinkUp — You Don't Have to Go Through Life Alone",
  description: "LinkUp is a Team 300 initiative — a community for teenagers and young adults finding friendship, hope, and belonging.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Manrope:wght@600;700;800&family=DM+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

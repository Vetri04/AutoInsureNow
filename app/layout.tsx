import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AutoInsureNow — Shell-Strong Auto Insurance Protection",
  description:
    "Compare real quotes from 50+ top auto insurers in 60 seconds. Save an average of $847/year with AutoInsureNow.",
  keywords: "auto insurance, car insurance quotes, compare insurance, cheap car insurance",
  openGraph: {
    title: "AutoInsureNow — Shell-Strong Protection",
    description: "Compare 50+ auto insurers in 60 seconds. Avg savings $847/yr.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

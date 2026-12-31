import type { Metadata } from "next";
import { APP_CONFIG } from "@/config/safety";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_CONFIG.neutralName,
  description: APP_CONFIG.neutralDescription,
  manifest: "/manifest.webmanifest",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className="min-h-screen bg-stone-50 text-stone-900 antialiased"
      >
        {children}
      </body>
    </html>
  );
}

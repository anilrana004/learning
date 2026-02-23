import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ClientProviders from "@/components/layout/ClientProviders";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "NexusCore — Full-Stack Interactive Learning Platform",
  description: "A real, deployable full-stack web app that teaches how it was built. Click any section to see the exact code behind it: frontend, backend, database schemas, data flow, and more.",
  keywords: ["full-stack", "learning platform", "react", "nextjs", "express", "mongodb"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}

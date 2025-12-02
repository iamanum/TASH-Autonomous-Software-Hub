import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google"; // Hacker Font import kar rahe hain
import "./globals.css";

// Font Configuration
const jetbrainsMono = JetBrains_Mono({ 
  subsets: ["latin"],
  weight: ["400", "700"], // Normal aur Bold weights
  variable: "--font-mono", // Tailwind variable
  display: "swap",
});

export const metadata: Metadata = {
  title: "T.A.S.H. | The Autonomous Software House",
  description: "We don't write code; we orchestrate intelligence. Vibe Coding Edition.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jetbrainsMono.className} antialiased bg-[#050505] text-[#00ff41]`}>
        {/* Main Application Wrap */}
        {children}
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import { Libre_Caslon_Text, Work_Sans } from "next/font/google";
import { AuthProvider } from "./components/AuthProvider";
import "./globals.css";

const libreCaslonText = Libre_Caslon_Text({
  variable: "--font-serif-display",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const workSans = Work_Sans({
  variable: "--font-sans-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LandscapeAI — AI-Powered Landscape Design Platform",
  description: "Visualize your yard before spending a single dollar. Get photorealistic 3D plans, climate-proven plant picks, and transparent contractor quotes in seconds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${libreCaslonText.variable} ${workSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-background selection:bg-primary/20 selection:text-primary">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

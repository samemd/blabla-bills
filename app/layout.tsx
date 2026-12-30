import { Analytics } from "@/components/analytics";
import { ConvexClientProvider } from "@/components/convex-client-provider";
import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BlablaBills - What is this meeting costing you?",
  description: "Adds up what everyone's time costs while you talk",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} font-sans antialiased`}>
        <ConvexClientProvider>
          {children}
          <Analytics />
          <Toaster />
        </ConvexClientProvider>
      </body>
    </html>
  );
}

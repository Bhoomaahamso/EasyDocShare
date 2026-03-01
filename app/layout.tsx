import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Wix_Madefor_Text } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const wix = Wix_Madefor_Text({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "EasyDocShare",
  description: "Securely share and collect documents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${wix.className} min-h-screen bg-surface`}>
          {children}
          <Toaster richColors expand closeButton />
        </body>
      </html>
    </ClerkProvider>
  );
}

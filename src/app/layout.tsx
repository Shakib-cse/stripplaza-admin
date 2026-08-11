import type { Metadata } from "next";
import { StoreProvider } from "@/for-redux/StoreProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stripplaza Admin Dashboard",
  description: "Stripplaza Admin Dashboard — Manage news, events, users, and content.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}

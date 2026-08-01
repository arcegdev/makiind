"use client";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import CardDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import Toast from "@/components/Toast";
import MenuDrawer from "@/components/MenuDrawer";
import { usePathname } from "next/navigation";
import React from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const href = usePathname();
  const hideGlobalHeader = href === "/success" || href === "/login" || href === "/producto/add";

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {hideGlobalHeader ? null : (
          <>
            {/* <Header /> */}
            <Toast />
            <MenuDrawer />
            <CardDrawer />
            <CheckoutModal />
          </>
        )}
        {children}
      </body>
    </html>
  );
}

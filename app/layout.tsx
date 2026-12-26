import type { Metadata } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "./component/global/Navbar";
import { Analytics } from "@vercel/analytics/next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Footer from "./component/global/Footer";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import SideBar from "./component/global/SideBar";
import Script from "next/script";
import InstallAppButton from "./component/buttons/InstallAppButton";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(`${process.env.WEBSITE_URL}`),
  title: {
    default:
      "Buat CV Menarik dalam Hitungan Menit – Gratis, Mudah, dan Siap Kirim!",
    template: `%s | Buat CV Menarik dalam Hitungan Menit – Gratis, Mudah, dan Siap Kirim!`,
  },
  description:
    "Cukup isi data atau upload file, Buat CV profesional Anda langsung jadi dalam 5 menit. Tanpa desain ribet, tanpa biaya. Cocok untuk fresh graduate hingga profesional.",
  openGraph: {
    title:
      "Buat CV Menarik dalam Hitungan Menit – Gratis, Mudah, dan Siap Kirim!",
    description:
      "Cukup isi data atau upload file, Buat CV profesional Anda langsung jadi dalam 5 menit. Tanpa desain ribet, tanpa biaya. Cocok untuk fresh graduate hingga profesional.",
    type: "website",
    locale: "id_ID",
    url: process.env.WEBSITE_URL,
    siteName: "BuatCV.id",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      {process.env.NEXT_PUBLIC_GTM_ID && (
        <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      )}
      <head>
        <meta
          name="google-site-verification"
          content="sWKKEh-OTQGoUeA4XF90Z-Dg0GWmxPBreOdTe6iDQSc"
        />
        {/* google adsens */}
        <meta name="google-adsense-account" content="ca-pub-6428415696823215" />
      </head>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased bg-[#FBFBFB] font-sans relative selection:bg-[#6EE7B7] selection:text-white`}
      >
        <Script
          id="google-adsense"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6428415696823215"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <Analytics />
        <Navbar />
        <div className="flex">
          <SideBar />
          {children}
        </div>
        <Footer />
        <InstallAppButton />

        {/* Google Analytics */}
        <GoogleAnalytics gaId={process.env.GOOGLE_ANALYTICS || ""} />
      </body>
    </html>
  );
}

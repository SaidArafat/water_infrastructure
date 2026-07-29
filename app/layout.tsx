import type { Metadata } from "next";
import { Tajawal, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "نظام إدارة البنية التحتية للمياه — لوحة معلومات الأصول",
  description: "لوحة معلومات مبنية على بيانات GeoServer الحية لأصول شبكة المياه الوطنية",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        {/* ArcGIS API for JavaScript — dark theme CSS to match the map component */}
        <link rel="stylesheet" href="https://js.arcgis.com/4.30/esri/themes/dark/main.css" />
      </head>
      <body
        className={`${tajawal.variable} ${ibmPlexArabic.variable} ${jetbrainsMono.variable} font-body bg-bg text-text`}
      >
        {children}
      </body>
    </html>
  );
}

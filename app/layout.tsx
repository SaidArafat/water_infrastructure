import type { Metadata } from "next";
import { Tajawal, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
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
    <html lang="ar" dir="rtl" className="calcite-mode-light">
      <head>
        {/* ArcGIS API for JavaScript theme CSS — id'd so ThemeProvider can
            swap it between light/dark to match the app theme; defaults to
            light here since that's the app's default theme. */}
        <link id="esri-theme-css" rel="stylesheet" href="https://js.arcgis.com/4.30/esri/themes/light/main.css" />
        {/* Set the theme class (and matching Esri/Calcite theme) before
            first paint so a saved dark preference doesn't flash light
            first (ThemeProvider's effect runs after paint). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{
  if(localStorage.getItem('water-dashboard-theme')==='dark'){
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('calcite-mode-light');
    document.documentElement.classList.add('calcite-mode-dark');
    var l=document.getElementById('esri-theme-css');
    if(l){l.href='https://js.arcgis.com/4.30/esri/themes/dark/main.css';}
  }
}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${tajawal.variable} ${ibmPlexArabic.variable} ${jetbrainsMono.variable} font-body bg-bg text-text`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

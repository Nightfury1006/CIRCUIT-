import type { Metadata } from "next";
import { Manrope, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Providers } from "@/components/layout/Providers";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CIRCUIT — Building a Circular Future",
  description:
    "Circular Construction & Demolition Waste Management Platform connecting Indian construction sites, recyclers, and buyers.",
};

// Default to warm ivory light theme on first visit; persist user choice
const THEME_INIT_SCRIPT = `
(function(){
  try {
    var saved = localStorage.getItem('circuit-theme');
    var theme = (saved === 'dark' || saved === 'light') ? saved : 'light';
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-paper text-basalt font-sans antialiased selection:bg-moss-soft selection:text-basalt">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

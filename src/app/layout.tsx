import type { Metadata, Viewport } from "next";
import { getBaseUrl } from "@/lib/base-url";
import "./globals.css";

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "ONETAP — Digital Identity",
    template: "%s | ONETAP",
  },
  description:
    "ONETAP — все ваши контакты в одном касании. Премиальная цифровая визитка для NFC-карт.",
  applicationName: "ONETAP",
  keywords: ["ONETAP", "digital business card", "NFC", "digital identity", "визитка"],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "ONETAP",
    title: "ONETAP — ONE TAP. YOUR WORLD.",
    description: "All your contacts in one tap.",
    url: baseUrl,
  },
  twitter: {
    card: "summary",
    title: "ONETAP — ONE TAP. YOUR WORLD.",
    description: "All your contacts in one tap.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#f6f6f5" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('ot-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}

import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layouts/header/page";
import Footer from "@/components/layouts/footers/page";
import { cn } from "@/lib/utils";
import Wrapper from "@/components/wrapper";
import SmoothScroll from "@/components/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";

// import DevToolsBlocker from "@/components/block-devtools";
// import ContextMenuComponent from "@/components/context-menus/context-menu";
// import LightPillar from "@/components/lightpillar";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vercel.app';

/** @type {import('next').Viewport} */
export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/** @type {import('next').Metadata} */
export const metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'Persona',
  title: {
    default: 'Persona',
    template: '%s — Persona',
  },
  description: 'Everything that makes you, you.',
  authors: [{ name: 'Asliddin Eshquvvatov', url: siteUrl }],
  creator: 'Asliddin Eshquvvatov',
  publisher: 'Asliddin Eshquvvatov',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [{ url: '/Logo.png', type: 'image/png' }],
    shortcut: '/Logo.png',
    apple: [{ url: '/Logo.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Persona',
    title: 'Persona',
    description: 'Everything that makes you, you.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Persona — Everything that makes you, you.',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Persona',
    description: 'Everything that makes you, you.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  verification: {
    google: 'gygTLvMkM34E-yqwGSuWre_7JsVP4-QjLgAi8NM2QjU',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn("font-sans", inter.variable)} suppressHydrationWarning>
        <Wrapper>
          {/* <ContextMenuComponent> */}
          {/* <DevToolsBlocker> */}
          <SmoothScroll>
            <Toaster position="top-center" duration={3000} />
            <Header />
            <main>
              {children}
            </main>
            <Footer />
          </SmoothScroll>
          {/* </DevToolsBlocker> */}
          {/* </ContextMenuComponent> */}
        </Wrapper>
      </body>
    </html>
  );
}

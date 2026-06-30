import { Open_Sans } from 'next/font/google';
import "./globals.css";
import { AuthProvider } from "../contexts/CentralAuthContext";
import ConsentGuard from "../components/ConsentGuard";

const openSans = Open_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-open-sans',
});

export const metadata = {
  title: "Mátyás Király Nyomában",
  description: "Ez egy interaktív történelmi játék, kb 30 percet fog igénybe venni, aminek során sétálnod kell a várban, eljutni érdekes helyekre és válaszolni a kérdésekre.",
  openGraph: {
    title: "Mátyás Király Nyomában",
    description: "Ez egy interaktív történelmi játék, kb 30 percet fog igénybe venni, aminek során sétálnod kell a várban, eljutni érdekes helyekre és válaszolni a kérdésekre.",
    images: [
      {
        url: "/images/mathias.jpg",
        width: 1200,
        height: 630,
        alt: "Mátyás Király Nyomában - Interaktív történelmi játék",
      },
    ],
    locale: "hu_HU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mátyás Király Nyomában",
    description: "Ez egy interaktív történelmi játék, kb 30 percet fog igénybe venni, aminek során sétálnod kell a várban, eljutni érdekes helyekre és válaszolni a kérdésekre.",
    images: ["/images/mathias.jpg"],
  },
  icons: {
    icon: [
      { url: '/icon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon/favicon.ico', sizes: 'any' }
    ],
    apple: [
      { url: '/icon/apple-icon-57x57.png', sizes: '57x57' },
      { url: '/icon/apple-icon-60x60.png', sizes: '60x60' },
      { url: '/icon/apple-icon-72x72.png', sizes: '72x72' },
      { url: '/icon/apple-icon-76x76.png', sizes: '76x76' },
      { url: '/icon/apple-icon-114x114.png', sizes: '114x114' },
      { url: '/icon/apple-icon-120x120.png', sizes: '120x120' },
      { url: '/icon/apple-icon-144x144.png', sizes: '144x144' },
      { url: '/icon/apple-icon-152x152.png', sizes: '152x152' },
      { url: '/icon/apple-icon-180x180.png', sizes: '180x180' }
    ],
    other: [
      { url: '/icon/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
    ]
  },
  manifest: '/icon/site.webmanifest'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${openSans.variable} antialiased`} suppressHydrationWarning
      >
        <AuthProvider>
          <ConsentGuard>
            {children}
          </ConsentGuard>
        </AuthProvider>
      </body>
    </html>
  );
}

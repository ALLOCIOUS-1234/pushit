import type { Metadata } from 'next'
import './globals.css'
import 'leaflet/dist/leaflet.css'

export const metadata: Metadata = {
  title: {
    default: 'Fixithub – Smarter, Cleaner, Safer Konza',
    template: '%s | Fixithub'
  },
  description: 'Report issues in Konza City and see them resolved with Fixithub.',
  keywords: 'Konza, city issues, reporting, maintenance, Fixithub',
  authors: [{ name: 'Fixithub Team' }],
  creator: 'Fixithub Team',
  publisher: 'Fixithub',
  viewport: 'width=device-width, initial-scale=1.0',
  robots: 'index, follow',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico'
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://fixithub.vercel.app',
    title: 'Fixithub – Smarter, Cleaner, Safer Konza',
    description: 'Report issues in Konza City and see them resolved with Fixithub.',
    siteName: 'Fixithub',
    images: [
      {
        url: '/logo.png',
        width: 512,
        height: 512,
        alt: 'Fixithub Logo'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fixithub – Smarter, Cleaner, Safer Konza',
    description: 'Report issues in Konza City and see them resolved with Fixithub.',
    images: ['/logo.png']
  },
  verification: {
    google: 'YOUR_GOOGLE_SITE_VERIFICATION_CODE'
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

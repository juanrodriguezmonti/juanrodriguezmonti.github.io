import type React from "react"
import type { Metadata } from "next"
import { JetBrains_Mono, Gelasio } from "next/font/google"
import "./globals.css"
import Header from "@/components/header"
import Footer from "@/components/footer"
import GoogleAnalytics from "@/components/google-analytics"

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const gelasio = Gelasio({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
})

export const metadata: Metadata = {
  title: "Juan Rodriguez Monti - Engineering Leader",
  description:
    "Software Engineering Manager with 20+ years leading high-impact teams, cloud architecture, and scalable systems. Currently at RELP leading 10 engineers.",
  metadataBase: new URL(process.env.NODE_ENV === 'production' ? 'https://juanrodriguezmonti.github.io' : 'http://localhost:3000'),
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
  icons: {
    icon: process.env.NODE_ENV === 'production' ? '/favicon.ico' : '/favicon.ico',
  },
  keywords: [
    "Engineering Leadership",
    "Cloud Architecture",
    "AWS",
    "FastAPI",
    "Python",
    "Team Management",
    "Software Engineering Manager",
  ],
  authors: [{ name: "Juan Rodriguez Monti" }],
  openGraph: {
    title: "Juan Rodriguez Monti - Engineering Leader",
    description: "Software Engineering Manager with 20+ years leading high-impact teams and cloud architecture",
    url: process.env.NODE_ENV === 'production' ? 'https://juanrodriguezmonti.github.io' : 'http://localhost:3000',
    siteName: "Juan Rodriguez Monti",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Juan Rodriguez Monti - Engineering Leader",
    description: "Software Engineering Manager with 20+ years leading high-impact teams and cloud architecture",
    images: ["/og-image.png"],
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${gelasio.variable}`}>
      <body className="font-serif text-[1.0625rem] leading-relaxed">
        <GoogleAnalytics />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}

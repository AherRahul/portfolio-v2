import { Geist, Geist_Mono, Space_Grotesk, Dancing_Script } from "next/font/google";
import "./globals.css";
import { SITE_URL } from '@/lib/siteConfig';
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Rahul Aher | Senior Software Engineer',
    template: '%s | Rahul Aher',
  },
  description:
    'Senior Software Engineer & AI developer with 7+ years building scalable web, enterprise, and AI-powered applications using Vue, React, Node.js, and Spring Boot. Available worldwide for collaborations.',
  keywords: [
    'Rahul Aher',
    'Full Stack Developer',
    'Software Engineer',
    'AI Architect',
    'AI Development',
    'Vue.js Developer',
    'Next.js Developer',
    'React Developer',
    'Node.js',
    'Spring Boot',
    'Microservices',
    'Portfolio',
    'India',
  ],
  authors: [{ name: 'Rahul Aher', url: SITE_URL }],
  creator: 'Rahul Aher',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'Rahul Aher',
    title: 'Rahul Aher | Senior Software Engineer',
    description:
      'Senior Software Engineer & AI developer with 7+ years building scalable web, enterprise, and AI-powered applications using Vue, React, Node.js, and Spring Boot. Available worldwide for collaborations.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Rahul Aher | Senior Software Engineer Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rahul Aher | Senior Software Engineer',
    description:
      'Senior Software Engineer & AI developer with 7+ years building scalable web, enterprise, and AI-powered applications using Vue, React, Node.js, and Spring Boot. Available worldwide for collaborations.',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
  manifest: '/favicons/manifest.webmanifest',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${dancing.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${dancing.variable} h-full antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Rahul Aher',
              url: SITE_URL,
              email: 'rahulvijayaher@gmail.com',
              jobTitle: 'Senior Software Engineer',
              sameAs: [
                'https://github.com/AherRahul',
                'https://www.linkedin.com/in/rahul-aher',
                'https://medium.com/@rahulaher',
                'https://www.instagram.com/rahul.create',
                'https://www.youtube.com/@rahul.create',
              ],
            }),
          }}
        />

        {children}
        <Analytics />
      </body>
    </html>
  );
}

import { Geist, Geist_Mono, Space_Grotesk, Dancing_Script } from "next/font/google";
import "./globals.css";
import { SITE_URL } from '@/lib/siteConfig';
import { Analytics } from "@vercel/analytics/next";
import profile from '@/data/profile.json';
import content from '@/data/content.json';

// Search and share text comes from the same data as the page, so the
// title and description always match what the site itself says
const NAME = profile.name.full;
const TITLE = `${NAME} | ${profile.roles.short}`;
const DESCRIPTION = content.site.metaDescription;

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
    default: TITLE,
    template: `%s | ${NAME}`,
  },
  description: DESCRIPTION,
  keywords: [
    NAME,
    'AlgoInsight',
    'Full Stack Developer',
    'Software Engineer',
    'AI Engineer',
    'AI Development',
    'Mentor',
    'Vue.js Developer',
    'Next.js Developer',
    'React Developer',
    'Node.js',
    'Spring Boot',
    'Microservices',
    'Portfolio',
    'India',
  ],
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: `${TITLE} - portfolio`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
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
              name: NAME,
              url: SITE_URL,
              email: profile.email,
              jobTitle: profile.roles.short,
              description: DESCRIPTION,
              // Every profile the footer links to
              sameAs: profile.socials.map((s) => s.href),
            }),
          }}
        />

        {children}
        <Analytics />
      </body>
    </html>
  );
}

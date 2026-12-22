import type { Metadata, Viewport } from "next";
import { Host_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Providers } from "@/components/layout/providers";
import { getProfile, getSkills } from "@/lib/content";
import { metaDescription } from "@/lib/seo";
import { brand, siteUrlObject } from "@/lib/site";
import "./globals.css";

/** Display and interface type. Weight axis only. */
const hostGrotesk = Host_Grotesk({
  variable: "--font-host-grotesk",
  subsets: ["latin"],
  display: "swap",
});

/** Technical labels, code and test output. */
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  // Only the coding challenge uses it, so it loads when that opens.
  preload: false,
});

/**
 * Metadata is derived from the CMS rather than hard-coded, so editing the
 * profile in the Studio updates the title, the description and the shared
 * card too — otherwise the page says one thing and the search result another.
 *
 * `getProfile` and `getSkills` are memoised, so the page body reuses these
 * fetches instead of repeating them.
 */
export async function generateMetadata(): Promise<Metadata> {
  const [profile, skills] = await Promise.all([getProfile(), getSkills()]);

  const title = `${profile.name} — ${profile.title}`;
  const description = metaDescription(profile);

  const keywords = [
    profile.name,
    profile.title,
    ...skills.flatMap((group) => group.items),
  ];

  return {
    metadataBase: siteUrlObject,
    title: {
      default: title,
      template: `%s — ${profile.name}`,
    },
    description,
    keywords,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: siteUrlObject.toString() }],
    creator: profile.name,
    publisher: profile.name,
    // The homepage; every other page sets its own. An address with a query
    // string still points back to the plain one.
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: "/",
      siteName: profile.name,
      type: "profile",
      locale: "en_PH",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(profile.googleVerification && {
      verification: { google: profile.googleVerification },
    }),
    // The page prints an email address; leave it as text rather than letting
    // iOS turn it into a tappable link it styles itself.
    formatDetection: { email: false, address: false, telephone: false },
  };
}

/**
 * `themeColor` moved out of `metadata` in Next 14. Both schemes are declared
 * so the browser chrome matches whichever theme `next-themes` resolves to.
 */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: brand.backgroundLight },
    { media: "(prefers-color-scheme: dark)", color: brand.background },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${hostGrotesk.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>{children}</Providers>
        {/*
          Page views and real-user Core Web Vitals. Both render nothing and
          ship their own Suspense boundary, so they sit in the server layout
          as-is. Both only report on Vercel — a no-op locally, and each has to
          be enabled separately in the project dashboard.
        */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Gilda_Display, Inter, Overpass, Playfair_Display, Sansation } from "next/font/google";
import HashScroll from "@/components/HashScroll";
import { CONTACT } from "@/data/contact";
import { SITE_URL } from "@/data/site";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-playfair-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const overpass = Overpass({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-overpass",
  display: "swap",
});

const gilda = Gilda_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gilda",
  display: "swap",
});

const sansation = Sansation({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sansation",
  display: "swap",
});

const DESCRIPTION =
  "A heritage boutique hotel on the Kochi waterfront in Fort Kochi, Kerala. Antique-filled rooms & suites, an in-house restaurant, Ayurveda & spa, and Jew Town on the doorstep.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ginger House Museum Hotel | A Heritage Retreat by the Waterfront, Fort Kochi",
  description: DESCRIPTION,
  applicationName: "Ginger House Museum Hotel",
  keywords: [
    "Ginger House Museum Hotel",
    "heritage hotel Kochi",
    "Fort Kochi hotel",
    "Mattancherry hotel",
    "boutique hotel Kerala",
    "museum hotel Cochin",
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    type: "website",
    siteName: "Ginger House Museum Hotel",
    title: "Ginger House Museum Hotel — Fort Kochi",
    description: DESCRIPTION,
    url: "/",
    locale: "en_IN",
    images: [{ url: "/images/hero.jpg", width: 1708, height: 921, alt: "Ginger House Museum Hotel, Fort Kochi" }],
  },
  twitter: { card: "summary_large_image", title: "Ginger House Museum Hotel — Fort Kochi", description: DESCRIPTION, images: ["/images/hero.jpg"] },
};

/* Structured data so search engines understand this is a hotel: name, location, contact and price band. */
const HOTEL_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Hotel",
  name: "Ginger House Museum Hotel",
  description: DESCRIPTION,
  url: SITE_URL,
  telephone: CONTACT.phone,
  email: CONTACT.email,
  image: `${SITE_URL}/images/hero.jpg`,
  priceRange: "₹₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "The Ginger House Building, Jew Street, Mattancherry",
    addressLocality: "Kochi",
    addressRegion: "Kerala",
    postalCode: "682 002",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: 9.9577, longitude: 76.2593 },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${inter.variable} ${overpass.variable} ${gilda.variable} ${sansation.variable}`}
    >
      <head>
        {/* Enables the scroll-reveal start states only when JS runs, before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add(\"js\")" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(HOTEL_JSONLD) }} />
      </head>
      <body>
        {children}
        <HashScroll />
      </body>
    </html>
  );
}

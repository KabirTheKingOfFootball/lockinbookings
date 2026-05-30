import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lock-in Bookings | Sports Venue Booking Website",
  description:
    "Find and request slots at verified sports venues in Bengaluru. Discover football turfs, cricket nets, box cricket, badminton courts, and more.",
  applicationName: "Lock-in Bookings",
  metadataBase: new URL("https://lockinbookings.in"),
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Lock-in Bookings | Sports Venue Booking Website",
    description:
      "Find and request slots at verified sports venues in Bengaluru. Discover football turfs, cricket nets, box cricket, badminton courts, and more.",
    url: "https://lockinbookings.in",
    siteName: "Lock-in Bookings",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lock-in Bookings | Sports Venue Booking Website",
    description:
      "Find and request slots at verified sports venues in Bengaluru with clear rules, policies, and owner-managed availability.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}

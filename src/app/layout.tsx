import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

const siteDescription =
  "A curated library of practical AI workflows for knowledge workers—ready-to-use plays for projects, productivity, ops, and more.";

const ogImage = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "FlowFoundry — Practical AI workflows for how you work",
};

export const viewport: Viewport = {
  themeColor: "#0C0B12",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://goflowfoundry.com"),
  title: {
    default: "FlowFoundry — Practical AI workflows for how you work",
    template: "%s | FlowFoundry",
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    siteName: "FlowFoundry",
    title: "FlowFoundry — Practical AI workflows for how you work",
    description: siteDescription,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "FlowFoundry — Practical AI workflows for how you work",
    description: siteDescription,
    images: [ogImage.url],
  },
  alternates: {
    canonical: "https://goflowfoundry.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="ff-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Effects from "@/components/Effects";

export const metadata: Metadata = {
  title: { default: "Radiant Youth International · Raising teenagers who shine", template: "%s · Radiant Youth International" },
  description: "Radiant Youth International helps teenagers discover who they are and shine. Discover Me fellowship, SHINE Conference, mentorship, school outreach and more.",
  icons: { icon: "/logo-mark.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <Effects />
      </body>
    </html>
  );
}

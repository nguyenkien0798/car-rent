import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "@/styles/custom.css";
import { i18n, type Locale } from "../../i18n-config";
import { ReduxProvider } from "@/redux/provider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getDictionary } from "@/get-dictionary";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Favicon from "../../public/images/icon_car.png";
import ScropToTop from "@/components/ScrollToTop";
import CompareBar from "@/components/CompareBar";
import FloatingSupport from "@/components/FloatingSupport";
import MuiEmotionRegistry from "@/components/MuiEmotionRegistry";
import NavigationProgress from "@/components/NavigationProgress";

const inter = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://rentgo.vn",
  ),
  title: {
    default: "RentGo | Premium Car Rental",
    template: "%s | RentGo",
  },
  description:
    "RentGo is a modern car rental platform in Vietnam, offering daily and long-term vehicle rental with easy booking and trusted service.",
  keywords: [
    "car rental Vietnam",
    "rent car",
    "daily car rental",
    "RentGo",
    "vehicle rental",
    "car booking",
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "RentGo",
    title: "RentGo | Premium Car Rental",
    description:
      "Book the right car for your trip with RentGo. Flexible rental packages, trusted vehicles, and fast booking in Vietnam.",
    images: [
      {
        url: "/images/icon_car.png",
        width: 1200,
        height: 630,
        alt: "RentGo car rental",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RentGo | Premium Car Rental",
    description: "Book a reliable car rental in Vietnam with RentGo.",
    images: ["/images/icon_car.png"],
  },
  icons: {
    icon: `${Favicon.src}`,
  },
};

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {
  const dictionary = await getDictionary(params.lang);

  return (
    <html lang={params.lang}>
      <body className={inter.className}>
        <MuiEmotionRegistry>
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          <ReduxProvider>
            <Header dictionary={dictionary} lang={params.lang} />
            <div className="bg-[var(--color-bg-page)]">{children}</div>
            <ScropToTop />
            <FloatingSupport lang={params.lang} />
            <CompareBar dictionary={dictionary.common} lang={params.lang} />
            <Footer dictionary={dictionary.footer} lang={params.lang} />
            <ToastContainer />
          </ReduxProvider>
        </MuiEmotionRegistry>
      </body>
    </html>
  );
}


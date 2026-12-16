import type { Metadata } from "next";
import React from "react";
import CouponsAdmin from "@/components/Admin/CouponsAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - Coupons",
  robots: { index: false, follow: false },
};

export default function AdminCouponsPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <CouponsAdmin lang={params.lang} />
    </div>
  );
}

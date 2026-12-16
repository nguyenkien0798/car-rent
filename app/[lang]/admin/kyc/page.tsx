import type { Metadata } from "next";
import React from "react";
import KycAdmin from "@/components/Admin/KycAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - KYC",
  robots: { index: false, follow: false },
};

export default function AdminKycPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <KycAdmin lang={params.lang} />
    </div>
  );
}

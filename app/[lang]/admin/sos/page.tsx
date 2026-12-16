import type { Metadata } from "next";
import React from "react";
import SosAdmin from "@/components/Admin/SosAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - SOS Rescue",
  robots: { index: false, follow: false },
};

export default function AdminSosPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <SosAdmin lang={params.lang} />
    </div>
  );
}

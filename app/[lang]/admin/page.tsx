import type { Metadata } from "next";
import React from "react";
import AdminDashboard from "@/components/Admin/Dashboard";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <AdminDashboard lang={params.lang} />
    </div>
  );
}

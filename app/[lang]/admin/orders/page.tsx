import type { Metadata } from "next";
import React from "react";
import OrdersAdmin from "@/components/Admin/OrdersAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - Orders",
  robots: { index: false, follow: false },
};

export default function AdminOrdersPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <OrdersAdmin lang={params.lang} />
    </div>
  );
}

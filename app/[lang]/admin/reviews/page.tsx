import type { Metadata } from "next";
import React from "react";
import ReviewsAdmin from "@/components/Admin/ReviewsAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - Reviews",
  robots: { index: false, follow: false },
};

export default function AdminReviewsPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <ReviewsAdmin lang={params.lang} />
    </div>
  );
}

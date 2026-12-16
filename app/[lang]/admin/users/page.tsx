import type { Metadata } from "next";
import React from "react";
import UsersAdmin from "@/components/Admin/UsersAdmin";
import { Locale } from "@/i18n-config";

export const metadata: Metadata = {
  title: "Admin - Users",
  robots: { index: false, follow: false },
};

export default function AdminUsersPage({
  params,
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1440px] mx-auto py-8 xs:px-6 sm:px-8">
      <UsersAdmin lang={params.lang} />
    </div>
  );
}

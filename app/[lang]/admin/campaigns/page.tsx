import React from "react";
import { Locale } from "@/i18n-config";
import CampaignsAdmin from "@/components/Admin/CampaignsAdmin";

export default function AdminCampaignsPage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  return (
    <div className="max-w-[1312px] mx-auto px-4 sm:px-6 1xl:px-0 py-8">
      <CampaignsAdmin lang={lang} />
    </div>
  );
}

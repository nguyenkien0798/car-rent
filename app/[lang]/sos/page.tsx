import React, { Suspense } from "react";
import { Locale } from "@/i18n-config";
import SosCenterPage from "@/components/SosCenterPage";

export default function SosPage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SosCenterPage lang={lang} />
    </Suspense>
  );
}

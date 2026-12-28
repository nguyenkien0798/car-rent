import React, { Suspense } from "react";
import { Locale } from "@/i18n-config";
import SupportChatPage from "@/components/SupportChatPage";

export default function MessagesPage({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SupportChatPage lang={lang} />
    </Suspense>
  );
}

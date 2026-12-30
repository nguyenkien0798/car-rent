import Login from "@/components/Login";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { Metadata } from "next";
import React, { Suspense } from "react";

export const metadata: Metadata = {
  title: "Login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  params,
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);

  return (
    <div className="py-[32px]">
      <Suspense fallback={null}>
        <Login dictionary={dictionary.login} lang={params.lang} />
      </Suspense>
    </div>
  );
}

import ResetPassword from "@/components/ResetPassword";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { Metadata } from "next";
import React, { Suspense } from "react";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: { lang: Locale };
  searchParams: { token?: string };
}) {
  const dictionary = await getDictionary(params.lang);

  return (
    <div className="py-8">
      <Suspense>
        <ResetPassword
          dictionary={dictionary.forgotPassword}
          profileDict={dictionary.profile}
          lang={params.lang}
          initialToken={searchParams?.token || ""}
        />
      </Suspense>
    </div>
  );
}

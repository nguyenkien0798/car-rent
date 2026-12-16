import ForgotPassword from "@/components/ForgotPassword";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Forgot Password",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage({
  params,
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);

  return (
    <div className="py-8">
      <ForgotPassword
        dictionary={dictionary.forgotPassword}
        lang={params.lang}
      />
    </div>
  );
}

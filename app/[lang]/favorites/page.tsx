import FavoriteCars from "@/components/FavoriteCars";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Favorite Cars",
  robots: { index: false, follow: false },
};

export default async function FavoriteCarsPage({
  params,
}: {
  params: { lang: Locale };
}) {
  const dictionary = await getDictionary(params.lang);

  return <FavoriteCars dictionary={dictionary} lang={params.lang} />;
}

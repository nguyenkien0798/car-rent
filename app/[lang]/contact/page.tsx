import type { Metadata } from "next";
import { Locale } from "@/i18n-config";
import ContactClient from "./ContactClient";

export async function generateMetadata({
  params,
}: {
  params: { lang: Locale };
}): Promise<Metadata> {
  const isVi = params.lang === "vi";
  return {
    title: isVi ? "Liên hệ & Hỗ trợ | RentGo" : "Contact & Support | RentGo",
    description: isVi
      ? "Liên hệ đội ngũ hỗ trợ RentGo 24/7 qua hotline, email hoặc biểu mẫu trực tuyến."
      : "Reach RentGo 24/7 customer support via hotline, email, or our online form.",
  };
}

export default function ContactPage({ params }: { params: { lang: Locale } }) {
  return <ContactClient lang={params.lang} />;
}

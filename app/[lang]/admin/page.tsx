import { redirect } from "next/navigation";
import { Locale } from "@/i18n-config";

export default function AdminIndexPage({
  params,
}: {
  params: { lang: Locale };
}) {
  redirect(`/${params.lang}/admin/cars`);
}

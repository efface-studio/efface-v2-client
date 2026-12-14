import { setRequestLocale } from "next-intl/server";
import ProfilePanel from "@/components/ProfilePanel";
import StructuredData from "@/components/StructuredData";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, "profile");
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <StructuredData page="profile" />
      <ProfilePanel standalone />
    </>
  );
}

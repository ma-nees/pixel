import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellerDashboardView } from "@/components/dovan/role-views";
import { sellerSections, titleOf } from "@/lib/dovan/management";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return pageMetadata(
    `Seller · ${titleOf(section)}`,
    "Manage your Dovan seller catalog, inventory, and performance.",
  );
}

export default async function SellerSectionPage({ params }: Props) {
  const { section } = await params;
  if (!sellerSections.includes(section)) {
    notFound();
  }
  return <SellerDashboardView section={section} />;
}

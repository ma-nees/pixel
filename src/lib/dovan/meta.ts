import type { Metadata } from "next";

export const accountSectionLabels: Record<string, string> = {
  profile: "My profile",
  "profile-details": "Profile Details",
  addresses: "Saved Addresses",
  payments: "Payment Methods",
  orders: "Order History",
  reviews: "My Reviews",
  favorites: "Wishlist",
  products: "Product Management",
  promotions: "Promotions & Offers",
  notifications: "Notifications",
  support: "Help & Support",
  settings: "Settings",
};

export function pageMetadata(title: string, description: string): Metadata {
  const fullTitle = `${title} | Dovan`;
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

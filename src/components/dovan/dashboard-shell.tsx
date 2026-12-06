"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Package,
  Layers,
  CheckSquare,
  ShoppingBag,
  UsersRound,
  Truck,
  Tag,
  Image,
  FileText,
  Gift,
  ArrowLeftRight,
  LifeBuoy,
  Bell,
  Megaphone,
  ClipboardList,
  PlusCircle,
  Clock3,
  Warehouse,
  Wallet,
  CalendarDays,
  Star,
  UserRound,
  Menu,
  X,
  ArrowLeft,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "./shared";
import { adminSections, sellerSections, deliverySections, titleOf } from "@/lib/dovan/management";

const sectionIcons: Record<string, typeof Package> = {
  overview: LayoutDashboard,
  products: Package,
  categories: Layers,
  subcategories: Layers,
  "seller-approvals": CheckSquare,
  orders: ShoppingBag,
  customers: UsersRound,
  "delivery-partners": Truck,
  "delivery-assignments": Truck,
  promotions: Tag,
  "home-banners": Image,
  pages: FileText,
  rewards: Gift,
  "referral-transactions": ArrowLeftRight,
  "support-tickets": LifeBuoy,
  notifications: Bell,
  announcements: Megaphone,
  "audit-logs": ClipboardList,
  "add-product": PlusCircle,
  "pending-products": Clock3,
  "approved-products": CheckSquare,
  "rejected-products": X,
  stock: Warehouse,
  "assigned-orders": ShoppingBag,
  "current-delivery": Truck,
  history: Clock3,
  earnings: Wallet,
  shifts: CalendarDays,
  reviews: Star,
  profile: UserRound,
};

export function DashboardShell({
  role,
  section,
  children,
}: {
  role: "admin" | "seller" | "delivery";
  section: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pages =
    role === "admin" ? adminSections : role === "seller" ? sellerSections : deliverySections;
  const label =
    role === "admin" ? "Admin workspace" : role === "seller" ? "Seller center" : "Delivery partner";
  const user =
    role === "delivery"
      ? "Rajan Shrestha"
      : role === "seller"
        ? "Himalayan Organics"
        : "Abishek Stha";

  return (
    <div className="dashboard">
      {open && (
        <div
          className="fixed inset-0 bg-foreground/20 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="flex justify-between items-center">
            <Brand />
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >
              <X />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">{label}</p>
          <p className="sidebar-caption">WORKSPACE</p>
        </div>
        <nav className="sidebar-nav">
          {pages.map((page) => {
            const Icon = sectionIcons[page] ?? Package;
            return (
              <Link
                href={`/${role}/${page}`}
                key={page}
                className={page === section ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                <Icon />
                {page === "stock" ? "Stock management" : titleOf(page)}
                {page === "seller-approvals" && (
                  <span className="ml-auto text-[10px] bg-warning-soft text-warning px-1.5 rounded">
                    2
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <Link href="/" className="flex gap-2 items-center text-primary">
            <ArrowLeft size={15} />
            Back to storefront
          </Link>
          <div className="flex items-center gap-2 mt-4 text-[10px] text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-warning" />
            Demo workspace · Mock data
          </div>
        </div>
      </aside>
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="flex gap-3 items-center">
            <Button
              className="mobile-menu-button"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {label} <span className="mx-2 text-border">/</span>
              <span className="text-foreground">{titleOf(section)}</span>
            </span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/account/notifications" aria-label="Notifications">
              <Bell size={18} />
            </Link>
            <div className="flex items-center gap-2">
              <span className="h-8 w-8 bg-secondary text-primary rounded-full grid place-items-center font-semibold text-[11px]">
                {role === "delivery" ? "RS" : role === "seller" ? "HO" : "AS"}
              </span>
              <span className="text-xs hidden lg:block">{user}</span>
              <ChevronDown size={12} className="hidden lg:block" />
            </div>
          </div>
        </header>
        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}

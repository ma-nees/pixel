"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Heart,
  LifeBuoy,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AddressModal } from "@/components/dovan/address-modal";
import { ProductManagement } from "@/components/dovan/product-management";
import { ProductCard, Empty, Modal } from "@/components/dovan/shared";
import {
  LiveChatContent,
  NewTicketContent,
  OrderDetailContent,
  getOrderStatusStyle,
  type ChatAttachment,
  type ChatMessage,
  type TicketDraft,
} from "@/components/dovan/live-chat-drawer";
import { accountSectionLabels } from "@/lib/dovan/meta";
import { money, type DemoOrder } from "@/lib/dovan/catalog";
import {
  useDemo,
  type SavedAddress,
  type SavedPaymentMethod,
} from "@/lib/dovan/store";

type MenuRowProps = {
  href?: string;
  onClick?: () => void;
  icon: ReactNode;
  iconBgClass: string;
  title: string;
  description: string;
  badge?: string;
  danger?: boolean;
};

function MobileMenuRow({
  href,
  onClick,
  icon,
  iconBgClass,
  title,
  description,
  badge,
  danger = false,
}: MenuRowProps) {
  const content = (
    <div className="flex items-center gap-3.5 px-4 py-3.5 active:bg-black/[0.03] transition-colors">
      <span
        className={`w-10 h-10 rounded-[12px] grid place-items-center shrink-0 ${iconBgClass}`}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span
            className={`text-[14px] font-semibold leading-tight truncate ${
              danger ? "text-destructive" : "text-foreground"
            }`}
          >
            {title}
          </span>
          {badge && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-primary text-[10px] font-bold">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[12px] text-muted-foreground mt-0.5 truncate">{description}</p>
      </div>
      <ChevronRight size={17} className="text-muted-foreground/70 shrink-0" />
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className="w-full block text-left">
      {content}
    </button>
  );
}

function MobileDetailHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="sticky top-0 z-20 -mx-3.5 px-3.5 py-3 mb-4 bg-white/95 backdrop-blur-sm border-b border-black/[0.06] flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <Link
          href="/account/profile"
          aria-label="Back to account"
          className="w-9 h-9 rounded-full bg-[#f4f5f7] text-foreground grid place-items-center shrink-0 active:scale-95 transition-transform"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="text-[17px] font-bold text-foreground truncate">{title}</h1>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function MobileAccountView({ section }: { section: string }) {
  const router = useRouter();
  const {
    products,
    favorites,
    orders,
    profile,
    setProfile,
    addresses,
    setAddresses,
    paymentMethods,
    setPaymentMethods,
    reviews,
    setReviews,
    location,
    setLocation,
    points,
    setIsLoggedIn,
    add,
  } = useDemo();

  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";

  // Profile Details state
  const [draftProfile, setDraftProfile] = useState(profile);
  const [draftLocation, setDraftLocation] = useState(location);
  const [editingProfile, setEditingProfile] = useState(false);

  // Password state
  const [editingPassword, setEditingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  // Addresses state
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);

  // Payment Methods state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [newPayType, setNewPayType] = useState<SavedPaymentMethod["type"]>("esewa");
  const [newPayLabel, setNewPayLabel] = useState("");
  const [newPayDetail, setNewPayDetail] = useState("");

  // Orders state
  const [orderTab, setOrderTab] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<DemoOrder | null>(null);

  // Reviews state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProductId, setReviewProductId] = useState(products[0]?.id ?? "");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Notifications & Settings state
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Your fresh finds have arrived",
      text: "Order DV-10482 was delivered. We hope you enjoy every bite.",
      read: false,
    },
    {
      id: 2,
      title: "A little thank you: 50 reward points",
      text: "Your last order earned you 50 Dovan points.",
      read: false,
    },
    {
      id: 3,
      title: "Fresh deals, just for you",
      text: "Save up to 25% on this week’s seasonal produce.",
      read: true,
    },
  ]);
  const [preference, setPreference] = useState({
    email: true,
    sms: false,
    offers: true,
  });

  // Support state
  const [supportPanel, setSupportPanel] = useState<"chat" | "ticket" | null>(null);
  const [tickets, setTickets] = useState([
    {
      id: "TK-102",
      subject: "Delivery timing for my order",
      status: "Resolved",
      date: "Nov 25, 2026",
      message: "Can I update my delivery time?",
    },
  ]);
  const [ticketDraft, setTicketDraft] = useState<TicketDraft>({
    subject: "",
    relatedOrder: "General question",
    message: "",
  });
  const [chatTyping, setChatTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: "support",
      text: "Hi! Welcome to Dovan support. How can we help you today?",
      time: "Just now",
    },
  ]);
  const chatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const sendChatMessage = (rawText: string, images?: ChatAttachment[]) => {
    const text = rawText.trim();
    if (!text && (!images || images.length === 0)) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "user",
        text,
        time: now,
        ...(images && images.length > 0 ? { images } : {}),
      },
    ]);
    setChatTyping(true);
    if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    chatTimerRef.current = window.setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "support",
          text: "Thanks for reaching out! Our team has noted your message and you can also submit a ticket anytime.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setChatTyping(false);
    }, 450);
  };

  // 1. Mobile Account Homepage
  if (section === "profile") {
    return (
      <div className="mobile-account-page mobile-account-enter">
        {/* Top Profile Header */}
        <header className="flex items-center justify-between gap-3 pt-2 pb-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-full bg-primary/10 border-2 border-primary/20 text-primary grid place-items-center text-lg font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-[17px] font-bold text-foreground truncate leading-tight">
                {profile.name}
              </h1>
              <p className="text-[12.5px] text-muted-foreground truncate mt-0.5">
                {profile.email}
              </p>
            </div>
          </div>
        </header>

        {/* My Account Heading + View Profile */}
        <div className="flex items-center justify-between mb-2.5 px-1">
          <h2 className="text-[15px] font-bold text-foreground">My Account</h2>
          <Link
            href="/account/profile-details"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary active:opacity-75"
          >
            View Profile
            <ChevronRight size={15} />
          </Link>
        </div>

        {/* Section 1: Main Account Menu */}
        <div className="mobile-account-card divide-y divide-black/[0.05] mb-4">
          <MobileMenuRow
            href="/account/addresses"
            icon={<MapPin size={18} />}
            iconBgClass="bg-emerald-50 text-emerald-700"
            title="Saved Addresses"
            description={
              addresses.length > 0
                ? `${addresses.length} saved · ${addresses[0]?.label ?? "Default"}`
                : "Add a delivery location"
            }
          />
          <MobileMenuRow
            href="/account/payments"
            icon={<CreditCard size={18} />}
            iconBgClass="bg-sky-50 text-sky-600"
            title="Payment Methods"
            description={
              paymentMethods.find((p) => p.isDefault)?.label ?? "Manage payment options"
            }
          />
          <MobileMenuRow
            href="/account/orders"
            icon={<ShoppingBag size={18} />}
            iconBgClass="bg-amber-50 text-amber-600"
            title="Order History"
            description={`${orders.length} ${orders.length === 1 ? "order" : "orders"} placed`}
          />
          <MobileMenuRow
            href="/account/reviews"
            icon={<Star size={18} />}
            iconBgClass="bg-orange-50 text-orange-600"
            title="My Reviews"
            description={
              reviews.length > 0
                ? `${reviews.length} product ${reviews.length === 1 ? "review" : "reviews"}`
                : "Rate your delivered items"
            }
          />
          <MobileMenuRow
            href="/account/favorites"
            icon={<Heart size={18} />}
            iconBgClass="bg-rose-50 text-rose-600"
            title="Wishlist"
            description={
              favorites.length > 0
                ? `${favorites.length} saved ${favorites.length === 1 ? "item" : "items"}`
                : "Save products for later"
            }
          />
          <MobileMenuRow
            href="/account/products"
            icon={<Package size={18} />}
            iconBgClass="bg-violet-50 text-violet-600"
            title="Product Management"
            description="Manage listings, pricing & stock"
          />
        </div>

        {/* Section 2: Promotions & Offers */}
        <div className="mobile-account-card mb-4">
          <MobileMenuRow
            href="/account/promotions"
            icon={<Tag size={18} />}
            iconBgClass="bg-teal-50 text-teal-600"
            title="Promotions & Offers"
            description={`${points} reward points · Active deals`}
            badge="Offers"
          />
        </div>

        {/* Section 3: Help, Settings & Log Out */}
        <div className="mobile-account-card divide-y divide-black/[0.05] mb-4">
          <MobileMenuRow
            href="/account/support"
            icon={<LifeBuoy size={18} />}
            iconBgClass="bg-indigo-50 text-indigo-600"
            title="Help & Support"
            description="Live chat & support tickets"
          />
          <MobileMenuRow
            href="/account/settings"
            icon={<Settings size={18} />}
            iconBgClass="bg-slate-100 text-slate-700"
            title="Settings"
            description="Notifications, city & password"
          />
          <MobileMenuRow
            onClick={() => {
              setIsLoggedIn(false);
              toast.success("You have been logged out.");
              router.push("/login");
            }}
            icon={<LogOut size={18} />}
            iconBgClass="bg-red-50 text-red-600"
            title="Log Out"
            description="Sign out of this device"
            danger
          />
        </div>

        {/* Privacy Information Banner */}
        <div className="rounded-[20px] bg-emerald-50/75 border border-emerald-200/70 p-4 flex items-start gap-3">
          <span className="w-9 h-9 rounded-[10px] bg-white text-primary grid place-items-center shrink-0 shadow-xs">
            <ShieldCheck size={18} />
          </span>
          <div className="min-w-0 text-[12px] leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground text-[13px] mb-0.5">
              Your privacy is protected
            </p>
            <p>
              DOVAN keeps your profile, addresses, and payment preferences secure.{" "}
              <Link
                href="/pages/privacy-policy"
                className="font-semibold text-primary underline underline-offset-2"
              >
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pageTitle = accountSectionLabels[section] ?? "Account";

  // 2. Mobile Detail Screens
  return (
    <div className="mobile-account-page mobile-account-enter">
      {/* Detail Header */}
      {section === "addresses" ? (
        <MobileDetailHeader
          title={pageTitle}
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditingAddress(null);
                setAddressModalOpen(true);
              }}
            >
              <Plus size={15} />
              Add
            </Button>
          }
        />
      ) : section === "payments" ? (
        <MobileDetailHeader
          title={pageTitle}
          action={
            <Button size="sm" onClick={() => setPaymentModalOpen(true)}>
              <Plus size={15} />
              Add
            </Button>
          }
        />
      ) : section === "reviews" ? (
        <MobileDetailHeader
          title={pageTitle}
          action={
            <Button size="sm" onClick={() => setReviewModalOpen(true)}>
              <Plus size={15} />
              Write
            </Button>
          }
        />
      ) : (
        <MobileDetailHeader title={pageTitle} />
      )}

      {/* Profile Details */}
      {section === "profile-details" && (
        <div className="space-y-4">
          <div className="mobile-account-card p-4 flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-full bg-primary/10 text-primary grid place-items-center text-lg font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-bold text-foreground truncate">{profile.name}</p>
              <p className="text-[12.5px] text-muted-foreground truncate">{profile.email}</p>
              <p className="text-[11.5px] font-semibold text-primary mt-0.5">
                {points} Dovan Reward Points
              </p>
            </div>
          </div>

          <div className="mobile-account-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold text-foreground">Personal Information</h2>
              {!editingProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftProfile(profile);
                    setDraftLocation(location);
                    setEditingProfile(true);
                  }}
                  className="text-[12.5px] font-semibold text-primary inline-flex items-center gap-1"
                >
                  <Pencil size={13} />
                  Edit
                </button>
              )}
            </div>

            {!editingProfile ? (
              <dl className="divide-y divide-black/[0.06] text-[13.5px]">
                {[
                  ["Full name", profile.name],
                  ["Email address", profile.email],
                  ["Phone number", profile.phone],
                  ["Delivery city", location],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-3">
                    <dt className="text-foreground font-bold">{label}</dt>
                    <dd className="text-muted-foreground font-medium text-right truncate">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setProfile(draftProfile);
                  setLocation(draftLocation);
                  setEditingProfile(false);
                  toast.success("Profile updated.");
                }}
              >
                <label className="form-field">
                  Full name
                  <input
                    required
                    value={draftProfile.name}
                    onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
                  />
                </label>
                <label className="form-field">
                  Email address
                  <input
                    required
                    type="email"
                    value={draftProfile.email}
                    onChange={(e) => setDraftProfile({ ...draftProfile, email: e.target.value })}
                  />
                </label>
                <label className="form-field">
                  Phone number
                  <input
                    required
                    value={draftProfile.phone}
                    onChange={(e) => setDraftProfile({ ...draftProfile, phone: e.target.value })}
                  />
                </label>
                <label className="form-field">
                  Delivery city
                  <input
                    required
                    value={draftLocation}
                    onChange={(e) => setDraftLocation(e.target.value)}
                  />
                </label>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" size="sm" className="flex-1">
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingProfile(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Saved Addresses */}
      {section === "addresses" && (
        <div className="space-y-3">
          {addresses.length === 0 ? (
            <div className="mobile-account-card p-6 text-center">
              <MapPin size={28} className="mx-auto text-primary mb-2" />
              <h2 className="text-[15px] font-bold text-foreground">No saved addresses</h2>
              <p className="text-[12.5px] text-muted-foreground mt-1 mb-4">
                Add a delivery address for faster checkout.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingAddress(null);
                  setAddressModalOpen(true);
                }}
              >
                <Plus size={15} />
                Add New Address
              </Button>
            </div>
          ) : (
            addresses.map((a, idx) => {
              const isDefault = idx === 0;
              return (
                <div
                  key={a.id}
                  className={`mobile-account-card p-4 ${
                    isDefault ? "ring-1 ring-primary/40" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[14px] text-foreground">{a.label}</span>
                      {isDefault && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-primary text-[10.5px] font-bold">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${a.label}`}
                        onClick={() => {
                          setEditingAddress(a);
                          setAddressModalOpen(true);
                        }}
                        className="w-8 h-8 rounded-full grid place-items-center text-muted-foreground hover:text-foreground"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${a.label}`}
                        onClick={() => {
                          setAddresses((old) => old.filter((x) => x.id !== a.id));
                          toast.success(`${a.label} address removed.`);
                        }}
                        className="w-8 h-8 rounded-full grid place-items-center text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-[13px] font-medium text-foreground mt-1">
                    {a.name} · {a.phone}
                  </p>
                  <p className="text-[12.5px] text-muted-foreground mt-0.5">{a.address}</p>
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddresses((old) => [a, ...old.filter((x) => x.id !== a.id)]);
                        toast.success(`${a.label} set as default.`);
                      }}
                      className="mt-2.5 text-[12px] font-semibold text-primary"
                    >
                      Set as default
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Payment Methods */}
      {section === "payments" && (
        <div className="space-y-3">
          {paymentMethods.length === 0 ? (
            <div className="mobile-account-card p-6 text-center">
              <CreditCard size={28} className="mx-auto text-primary mb-2" />
              <h2 className="text-[15px] font-bold text-foreground">No payment methods</h2>
              <p className="text-[12.5px] text-muted-foreground mt-1 mb-4">
                Add eSewa, Khalti, or a card for quick checkout.
              </p>
              <Button size="sm" onClick={() => setPaymentModalOpen(true)}>
                <Plus size={15} />
                Add Payment Method
              </Button>
            </div>
          ) : (
            paymentMethods.map((pm) => (
              <div
                key={pm.id}
                className={`mobile-account-card p-4 ${
                  pm.isDefault ? "ring-1 ring-primary/40" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-[12px] bg-sky-50 text-sky-600 grid place-items-center shrink-0">
                      <CreditCard size={18} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[14px] text-foreground truncate">
                          {pm.label}
                        </span>
                        {pm.isDefault && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-primary text-[10.5px] font-bold">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-[12.5px] text-muted-foreground mt-0.5">{pm.detail}</p>
                    </div>
                  </div>
                  {pm.id !== "pm-cod" && (
                    <button
                      type="button"
                      aria-label={`Remove ${pm.label}`}
                      onClick={() => {
                        setPaymentMethods((old) => old.filter((x) => x.id !== pm.id));
                        toast.success(`${pm.label} removed.`);
                      }}
                      className="w-8 h-8 rounded-full grid place-items-center text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                {!pm.isDefault && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethods((old) =>
                        old.map((x) => ({ ...x, isDefault: x.id === pm.id })),
                      );
                      toast.success(`${pm.label} set as default payment method.`);
                    }}
                    className="mt-2.5 text-[12px] font-semibold text-primary"
                  >
                    Set as default
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Order History */}
      {section === "orders" && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["All", "Processing", "Shipped", "Delivered", "Cancelled"].map((t) => {
              const active = orderTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOrderTab(t)}
                  className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-white"
                      : "bg-white text-muted-foreground border border-black/[0.06]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {(() => {
            const list = orders.filter(
              (o) => orderTab === "All" || o.status === orderTab,
            );
            if (list.length === 0) {
              return (
                <div className="mobile-account-card p-6 text-center">
                  <Empty
                    title="No orders found"
                    text="Orders you place will appear here."
                  />
                  <div className="mt-4 flex justify-center">
                    <Button asChild size="sm">
                      <Link href="/shop">Start Shopping</Link>
                    </Button>
                  </div>
                </div>
              );
            }
            return list.map((o) => {
              const st = getOrderStatusStyle(o.status);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedOrder(o)}
                  className="mobile-account-card p-4 w-full text-left active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[14px] text-foreground">{o.id}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/[0.04] ${st.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {st.label}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-muted-foreground mt-1">
                    {o.date} · {o.items.length} {o.items.length === 1 ? "item" : "items"}
                  </p>
                  <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-black/[0.05]">
                    <span className="text-[14px] font-bold text-foreground">
                      {money(o.total)}
                    </span>
                    <span className="text-[12.5px] font-semibold text-primary inline-flex items-center gap-0.5">
                      View Details
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </button>
              );
            });
          })()}
        </div>
      )}

      {/* My Reviews */}
      {section === "reviews" && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="mobile-account-card p-6 text-center">
              <Star size={28} className="mx-auto text-amber-500 mb-2" />
              <h2 className="text-[15px] font-bold text-foreground">No reviews yet</h2>
              <p className="text-[12.5px] text-muted-foreground mt-1 mb-4">
                Share feedback on items you have ordered from Dovan.
              </p>
              <Button size="sm" onClick={() => setReviewModalOpen(true)}>
                <Plus size={15} />
                Write a Review
              </Button>
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="mobile-account-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[14px] text-foreground">{r.productName}</p>
                    <div className="flex items-center gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={
                            i < r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/30"
                          }
                        />
                      ))}
                      <span className="text-[11px] text-muted-foreground ml-1.5">
                        {r.createdAt}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete review"
                    onClick={() => {
                      setReviews((old) => old.filter((x) => x.id !== r.id));
                      toast.success("Review deleted.");
                    }}
                    className="w-8 h-8 rounded-full grid place-items-center text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="text-[13px] text-foreground/90 mt-2 leading-relaxed">
                  {r.comment}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Wishlist */}
      {section === "favorites" && (
        <div>
          {(() => {
            const saved = products.filter((p) => favorites.includes(p.id));
            if (saved.length === 0) {
              return (
                <div className="mobile-account-card p-6 text-center">
                  <Empty
                    title="Your wishlist is empty"
                    text="Tap the heart icon on any item to save it here."
                  />
                  <div className="mt-4 flex justify-center">
                    <Button asChild size="sm">
                      <Link href="/shop">Browse Products</Link>
                    </Button>
                  </div>
                </div>
              );
            }
            return (
              <div className="grid grid-cols-2 gap-3">
                {saved.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* Product Management */}
      {section === "products" && (
        <div className="mobile-account-card p-3.5 overflow-x-hidden">
          <ProductManagement role="seller" section="products" />
        </div>
      )}

      {/* Promotions & Offers */}
      {section === "promotions" && (
        <div className="space-y-3.5">
          <div className="rounded-[20px] bg-gradient-to-br from-emerald-600 to-emerald-800 text-white p-4 shadow-sm">
            <p className="text-[11.5px] font-semibold uppercase tracking-wider text-emerald-100">
              Dovan Rewards
            </p>
            <p className="text-2xl font-bold mt-1">{points} Points</p>
            <p className="text-[12.5px] text-emerald-100 mt-1">
              Earn points on every fresh grocery order and redeem on checkout.
            </p>
          </div>

          <div className="mobile-account-card p-4 space-y-3">
            <h2 className="text-[14px] font-bold text-foreground">Available Promo Codes</h2>
            {[
              {
                code: "DOVAN10",
                title: "10% off fresh produce",
                note: "Valid on orders above Rs. 1,000",
              },
              {
                code: "FREESHIP",
                title: "Free doorstep delivery",
                note: "Available inside Kathmandu Valley",
              },
            ].map((promo) => (
              <div
                key={promo.code}
                className="flex items-center justify-between gap-3 p-3 rounded-[14px] bg-[#f6f7f8] border border-black/[0.05]"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[13.5px] text-foreground">{promo.title}</p>
                  <p className="text-[11.5px] text-muted-foreground">{promo.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText?.(promo.code);
                    toast.success(`Copied ${promo.code}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-primary/30 text-primary text-[12px] font-bold shrink-0"
                >
                  {promo.code}
                  <Copy size={12} />
                </button>
              </div>
            ))}
          </div>

          <Button asChild className="w-full">
            <Link href="/shop?deals=true">Browse Weekly Deals</Link>
          </Button>
        </div>
      )}

      {/* Notifications */}
      {section === "notifications" && (
        <div className="space-y-3">
          {unreadCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setNotifications((old) => old.map((n) => ({ ...n, read: true })))
                }
                className="text-[12.5px] font-semibold text-primary"
              >
                Mark all as read
              </button>
            </div>
          )}
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`mobile-account-card p-4 ${
                !n.read ? "ring-1 ring-primary/30" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-[14px] text-foreground">{n.title}</p>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                )}
              </div>
              <p className="text-[12.5px] text-muted-foreground mt-1">{n.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Help & Support */}
      {section === "support" && (
        <div className="space-y-3.5">
          {!supportPanel ? (
            <>
              <div className="mobile-account-card divide-y divide-black/[0.05]">
                <MobileMenuRow
                  onClick={() => setSupportPanel("chat")}
                  icon={<MessageCircle size={18} />}
                  iconBgClass="bg-emerald-50 text-emerald-700"
                  title="Live Chat Support"
                  description="Chat instantly with Dovan care"
                />
                <MobileMenuRow
                  onClick={() => setSupportPanel("ticket")}
                  icon={<LifeBuoy size={18} />}
                  iconBgClass="bg-indigo-50 text-indigo-600"
                  title="Open Support Ticket"
                  description="Report an issue or order question"
                />
              </div>

              <div className="mobile-account-card p-4 space-y-2.5">
                <h2 className="text-[14px] font-bold text-foreground">Recent Tickets</h2>
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-[14px] bg-[#f6f7f8] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-foreground truncate">
                        {t.subject}
                      </p>
                      <p className="text-[11.5px] text-muted-foreground">
                        {t.id} · {t.date}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-primary text-[11px] font-semibold shrink-0">
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : supportPanel === "chat" ? (
            <div className="mobile-account-card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-black/[0.06] flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-foreground">Live Chat</span>
                <button
                  type="button"
                  onClick={() => setSupportPanel(null)}
                  className="text-[12px] font-semibold text-primary"
                >
                  Close
                </button>
              </div>
              <div className="h-[420px]">
                <LiveChatContent
                  messages={chatMessages}
                  typing={chatTyping}
                  onSend={sendChatMessage}
                  onClose={() => setSupportPanel(null)}
                />
              </div>
            </div>
          ) : (
            <div className="mobile-account-card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-black/[0.06] flex items-center justify-between">
                <span className="text-[13.5px] font-bold text-foreground">New Ticket</span>
                <button
                  type="button"
                  onClick={() => setSupportPanel(null)}
                  className="text-[12px] font-semibold text-primary"
                >
                  Close
                </button>
              </div>
              <NewTicketContent
                orders={orders}
                draft={ticketDraft}
                onChangeDraft={setTicketDraft}
                onClose={() => setSupportPanel(null)}
                onSubmitTicket={(submittedDraft) => {
                  const next = {
                    id: `TK-${103 + tickets.length}`,
                    subject: submittedDraft.subject.trim(),
                    status: "Open",
                    date: "Today",
                    message: submittedDraft.message.trim(),
                  };
                  setTickets((old) => [next, ...old]);
                  setTicketDraft({
                    subject: "",
                    relatedOrder: "General question",
                    message: "",
                  });
                  setSupportPanel(null);
                  toast.success(`Ticket ${next.id} submitted.`);
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Settings */}
      {section === "settings" && (
        <div className="space-y-4">
          <div className="mobile-account-card p-4 space-y-3">
            <h2 className="text-[14px] font-bold text-foreground">Notification Preferences</h2>
            {(
              [
                ["email", "Order updates by email"],
                ["sms", "Delivery SMS alerts"],
                ["offers", "Weekly fresh offers & deals"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 py-1.5 text-[13.5px] text-foreground"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={preference[key]}
                  onChange={() =>
                    setPreference((old) => ({ ...old, [key]: !old[key] }))
                  }
                  className="w-4 h-4 accent-primary"
                />
              </label>
            ))}
          </div>

          <div className="mobile-account-card p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Lock size={15} className="text-primary" />
                <h2 className="text-[14px] font-bold text-foreground">Password & Security</h2>
              </div>
              {!editingPassword && (
                <button
                  type="button"
                  onClick={() => setEditingPassword(true)}
                  className="text-[12.5px] font-semibold text-primary"
                >
                  Change
                </button>
              )}
            </div>

            {!editingPassword ? (
              <p className="text-[12.5px] text-muted-foreground">
                Password is set and active on your account.
              </p>
            ) : (
              <form
                className="space-y-3 mt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newPassword.length < 8) {
                    toast.error("Password must be at least 8 characters.");
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    toast.error("Passwords do not match.");
                    return;
                  }
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setEditingPassword(false);
                  toast.success("Password updated.");
                }}
              >
                <label className="form-field">
                  Current password
                  <input
                    required
                    type={showPasswords ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </label>
                <label className="form-field">
                  New password
                  <input
                    required
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </label>
                <label className="form-field">
                  Confirm new password
                  <input
                    required
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowPasswords((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground"
                >
                  {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showPasswords ? "Hide passwords" : "Show passwords"}
                </button>
                <div className="flex gap-2">
                  <Button type="submit" size="sm" className="flex-1">
                    Update Password
                    <Check size={14} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingPassword(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {addressModalOpen && (
        <AddressModal
          initialAddress={editingAddress}
          defaultName={profile.name}
          defaultPhone={profile.phone}
          onClose={() => {
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
          onSave={(data, existingId) => {
            if (existingId !== undefined) {
              setAddresses((old) =>
                old.map((item) =>
                  item.id === existingId ? { ...data, id: existingId } : item,
                ),
              );
              toast.success("Address updated.");
            } else {
              setAddresses((old) => [{ ...data, id: Date.now() }, ...old]);
              toast.success("Address saved.");
            }
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
        />
      )}

      {paymentModalOpen && (
        <Modal title="Add Payment Method" close={() => setPaymentModalOpen(false)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPayDetail.trim()) {
                toast.error("Please enter account or card details.");
                return;
              }
              const defaultLabels: Record<SavedPaymentMethod["type"], string> = {
                esewa: "eSewa Wallet",
                khalti: "Khalti Wallet",
                card: "Debit / Credit Card",
                cod: "Cash on Delivery",
              };
              const item: SavedPaymentMethod = {
                id: `pm-${Date.now()}`,
                type: newPayType,
                label: newPayLabel.trim() || defaultLabels[newPayType],
                detail: newPayDetail.trim(),
                isDefault: false,
              };
              setPaymentMethods((old) => [...old, item]);
              setNewPayLabel("");
              setNewPayDetail("");
              setPaymentModalOpen(false);
              toast.success("Payment method added.");
            }}
          >
            <label className="form-field">
              Method Type
              <select
                value={newPayType}
                onChange={(e) =>
                  setNewPayType(e.target.value as SavedPaymentMethod["type"])
                }
              >
                <option value="esewa">eSewa Wallet</option>
                <option value="khalti">Khalti Wallet</option>
                <option value="card">Debit / Credit Card</option>
              </select>
            </label>
            <label className="form-field">
              Nickname (Optional)
              <input
                value={newPayLabel}
                onChange={(e) => setNewPayLabel(e.target.value)}
                placeholder="e.g. Personal eSewa"
              />
            </label>
            <label className="form-field">
              Wallet ID / Last 4 digits
              <input
                required
                value={newPayDetail}
                onChange={(e) => setNewPayDetail(e.target.value)}
                placeholder="98XXXXXXXX or •••• 4242"
              />
            </label>
            <Button type="submit" className="w-full">
              Save Payment Method
            </Button>
          </form>
        </Modal>
      )}

      {reviewModalOpen && (
        <Modal title="Write a Review" close={() => setReviewModalOpen(false)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const prod = products.find((p) => p.id === reviewProductId);
              if (!prod || !reviewComment.trim()) {
                toast.error("Please select a product and write your review.");
                return;
              }
              setReviews((old) => [
                {
                  id: `rev-${Date.now()}`,
                  productId: prod.id,
                  productName: prod.name,
                  rating: reviewRating,
                  comment: reviewComment.trim(),
                  createdAt: "Today",
                },
                ...old,
              ]);
              setReviewComment("");
              setReviewRating(5);
              setReviewModalOpen(false);
              toast.success("Thank you for your review!");
            }}
          >
            <label className="form-field">
              Product
              <select
                value={reviewProductId}
                onChange={(e) => setReviewProductId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-field">
              <span>Rating</span>
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                    aria-label={`${star} stars`}
                  >
                    <Star
                      size={22}
                      className={
                        star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
            <label className="form-field">
              Your Review
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share quality, freshness, or delivery experience..."
              />
            </label>
            <Button type="submit" className="w-full">
              Submit Review
            </Button>
          </form>
        </Modal>
      )}

      {selectedOrder && (
        <Modal
          title={`Order ${selectedOrder.id}`}
          close={() => setSelectedOrder(null)}
        >
          <OrderDetailContent
            order={selectedOrder}
            products={products}
            onClose={() => setSelectedOrder(null)}
            onReorder={(o) => {
              o.items.forEach((item) => add(item.id, item.quantity));
              toast.success("Items added to cart.");
              setSelectedOrder(null);
            }}
            onDownloadReceipt={(o) => {
              toast.success(`Receipt for ${o.id} prepared.`);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

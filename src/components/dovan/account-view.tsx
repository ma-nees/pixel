"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  MapPin,
  ShoppingBag,
  Heart,
  Bell,
  LifeBuoy,
  Settings,
  Plus,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AnimatePresence } from "framer-motion";
import { ProductGrid, Empty, Modal, Status } from "@/components/dovan/shared";
import { AddressModal } from "@/components/dovan/address-modal";
import { MobileAccountView } from "@/components/dovan/mobile-account-view";
import {
  LiveChatContent,
  NewTicketContent,
  OrderDetailContent,
  RightSupportPanel,
  getOrderStatusStyle,
  type ChatAttachment,
  type ChatMessage,
  type TicketDraft,
} from "@/components/dovan/live-chat-drawer";
import { productImages } from "@/components/dovan/images";
import { useDemo, type SavedAddress } from "@/lib/dovan/store";
import { money, type DemoOrder } from "@/lib/dovan/catalog";

export const accountPages = [
  ["profile", "My profile", UserRound],
  ["favorites", "Favorites", Heart],
  ["addresses", "Saved addresses", MapPin],
  ["orders", "My orders", ShoppingBag],
  ["notifications", "Notifications", Bell],
  ["support", "Help & support", LifeBuoy],
  ["settings", "Settings", Settings],
] as const;

export function AccountView({ section }: { section: string }) {
  const {
    products,
    favorites,
    orders,
    profile,
    setProfile,
    addresses,
    setAddresses,
    location,
    setLocation,
    add,
  } = useDemo();
  const [draftProfile, setDraftProfile] = useState(profile);
  const [draftLocation, setDraftLocation] = useState(location);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [passwordUpdatedAt, setPasswordUpdatedAt] = useState("Nov 2026");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [tab, setTab] = useState("All Orders");
  const [visibleOrderCount, setVisibleOrderCount] = useState(8);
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
      text: "Your last order earned you 50 Dovan points. Keep the goodness going.",
      read: false,
    },
    {
      id: 3,
      title: "Fresh deals, just for you",
      text: "Save up to 25% on this week’s seasonal produce.",
      read: true,
    },
  ]);
  const [tickets, setTickets] = useState([
    {
      id: "TK-102",
      subject: "Delivery timing for my order",
      status: "Resolved",
      date: "Nov 25, 2026",
      message: "Can I update my delivery time?",
    },
  ]);
  const [ticketDetail, setTicketDetail] = useState<(typeof tickets)[number] | null>(null);
  const [activeSupportPanel, setActiveSupportPanel] = useState<"chat" | "ticket" | "order" | null>(
    null,
  );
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
      text: "Hi! Welcome to our store. How can we help you today?",
      time: "Just now",
    },
  ]);
  const chatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    };
  }, []);

  const sendChatMessage = (rawText: string, images?: ChatAttachment[]) => {
    const text = rawText.trim();
    if (!text && (!images || images.length === 0)) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: "user",
      text,
      time: now,
      ...(images && images.length > 0 ? { images } : {}),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatTyping(true);

    const lower = text.toLowerCase();
    const latestOrder = orders[0];
    let reply =
      "Thanks for reaching out in this demo preview! You can also open a support ticket anytime for follow-up.";
    if (images && images.length > 0 && !text) {
      reply =
        "Thanks for sharing the photo! Tell us a little more about what happened or include your order ID so we can help.";
    } else if (lower.includes("order") || lower.includes("track")) {
      reply = latestOrder
        ? `Your latest demo order ${latestOrder.id} (${latestOrder.status}) is scheduled for ${latestOrder.address}. You can view full details in My orders.`
        : "You don't have any active orders yet. Once you place an order, you can track it under My orders.";
    } else if (lower.includes("address") || lower.includes("delivery")) {
      reply =
        "You can update or add a GPS-verified delivery address under Saved addresses.";
    } else if (lower.includes("refund") || lower.includes("missing") || lower.includes("item")) {
      reply =
        "We're sorry for any inconvenience. Please open a support ticket with your order ID so we can help.";
    } else if (images && images.length > 0) {
      reply =
        "We've received your message and attached image in this demo preview. Feel free to open a support ticket if you'd like to attach it to a case.";
    }

    if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    chatTimerRef.current = window.setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "support",
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setChatTyping(false);
    }, 500);
  };
  const [preference, setPreference] = useState({ email: true, sms: false, offers: true });

  return (
    <main className="container-dovan">
      <div className="md:hidden">
        <MobileAccountView section={section} />
      </div>
      <div className="hidden md:block">
      <div className={`support-split-shell ${activeSupportPanel ? "is-chat-open" : ""}`}>
        <div className="support-split-main">
          <div className="account-layout">
        <aside>
          <div className="hidden md:flex gap-3.5 items-center pb-5 mb-4 border-b border-border">
            <span className="w-12 h-12 rounded-full bg-secondary text-primary grid place-items-center text-base font-bold shrink-0">
              {initials}
            </span>
            <div>
              <strong className="text-base font-bold text-foreground block">{profile.name}</strong>
              <p className="text-xs text-muted-foreground mt-0.5">Dovan community member</p>
            </div>
          </div>
          <nav className="account-nav" aria-label="Account sections">
            {accountPages.map(([id, label, Icon]) => (
              <Link href={`/account/${id}`} className={section === id ? "active" : ""} key={id}>
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>
        </aside>

        <section>
          {section === "addresses" ? (
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h1 className="page-title">My Addresses</h1>
                <p className="page-subtitle">Manage your delivery locations</p>
              </div>
              <Button
                size="sm"
                className="shrink-0"
                onClick={() => {
                  setEditingAddress(null);
                  setAddressModalOpen(true);
                }}
              >
                <Plus size={15} />
                Add New Address
              </Button>
            </div>
          ) : section === "orders" ? (
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4">
              <div>
                <h1 className="page-title">My Orders</h1>
                <p className="page-subtitle">Track and manage your purchases.</p>
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>
          ) : (
            <>
              <h1 className="page-title">
                {accountPages.find((p) => p[0] === section)?.[1] ?? "My account"}
              </h1>
              <p className="page-subtitle mb-4">
                {section === "favorites"
                  ? "A little collection of the things you love."
                  : "Your everyday details, all in one place."}
              </p>
            </>
          )}

          {section === "orders" && (
            <nav
              aria-label="Order status filters"
              className="flex items-center gap-6 border-b border-border mb-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0"
            >
              {["All Orders", "Processing", "Shipped", "Delivered", "Cancelled"].map((t) => {
                const active = tab === t;
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => {
                      setTab(t);
                      setVisibleOrderCount(8);
                    }}
                    className={`pb-2.5 text-xs font-medium whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                      active
                        ? "border-primary text-primary font-semibold"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="account-scroll">
            {section === "profile" ? (
            <div className="profile-dashboard">
              <div className="profile-header-row">
                <div className="profile-identity">
                  <span className="profile-avatar">{initials}</span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-foreground leading-tight">
                        {profile.name}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-semibold whitespace-nowrap">
                        Member since Nov 2026
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 break-words">
                      {profile.email} · {profile.phone}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" className="shrink-0">
                  <Link href="/account/settings">
                    <Pencil size={13} />
                    Edit profile
                  </Link>
                </Button>
              </div>

              <div className="profile-stat-row">
                <div className="flex flex-wrap items-center gap-6">
                  <Link href="/account/orders" className="inline-flex items-center gap-2.5 group">
                    <ShoppingBag size={17} className="text-primary shrink-0" />
                    <strong className="text-lg font-bold text-foreground leading-none">
                      {orders.length}
                    </strong>
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">
                      Total orders
                    </span>
                  </Link>
                  <Link href="/account/favorites" className="inline-flex items-center gap-2.5 group">
                    <Heart size={17} className="text-primary shrink-0" />
                    <strong className="text-lg font-bold text-foreground leading-none">
                      {favorites.length}
                    </strong>
                    <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">
                      Favorites
                    </span>
                  </Link>
                </div>
                <Link
                  href="/account/orders"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
                >
                  View order history <ArrowRight size={13} />
                </Link>
              </div>

              <div className="profile-grid">
                <div className="profile-section-col">
                  <div className="profile-panel-head">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">Latest order</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Your most recent delivery status
                      </p>
                    </div>
                    <Link
                      href="/account/orders"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                    >
                      All orders <ArrowRight size={13} />
                    </Link>
                  </div>

                  {orders[0] ? (
                    <div className="profile-order-body">
                      <div className="flex items-start justify-between gap-3 py-3 border-y border-border">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-sm font-bold text-foreground">
                              {orders[0].id}
                            </strong>
                            <Status value={orders[0].status} />
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            Placed on {orders[0].date} · {orders[0].items.length}{" "}
                            {orders[0].items.length === 1 ? "item" : "items"} · {orders[0].payment}
                          </p>
                        </div>
                        <strong className="text-sm font-bold text-foreground shrink-0">
                          {money(orders[0].total)}
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground pt-3 mt-3 border-t border-border">
                      You haven&apos;t placed an order yet.
                    </p>
                  )}
                </div>

                <div className="profile-section-col">
                  <div className="profile-panel-head">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">Delivery &amp; contact</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Default shipping details
                      </p>
                    </div>
                    <Link
                      href="/account/addresses"
                      className="text-xs font-semibold text-primary hover:underline shrink-0"
                    >
                      Manage
                    </Link>
                  </div>

                  <dl className="divide-y divide-border border-t border-border text-xs mt-3">
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-muted-foreground shrink-0">Default city</dt>
                      <dd className="font-semibold text-foreground text-right">{location}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4 py-2.5">
                      <dt className="text-muted-foreground shrink-0">Primary address</dt>
                      <dd className="font-semibold text-foreground text-right max-w-[230px]">
                        {addresses[0]?.address ?? "Not set"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="text-muted-foreground shrink-0">Contact phone</dt>
                      <dd className="font-semibold text-foreground text-right">{profile.phone}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          ) : section === "addresses" ? (
            addresses.length ? (
              <div className="address-directory">
                {addresses.map((a, idx) => {
                  const isDefault = idx === 0;
                  const numberLabel = String(idx + 1).padStart(2, "0");
                  const structuredLocation = [a.tole, a.municipality, a.district, a.province]
                    .filter(Boolean)
                    .join(" · ");
                  const hasGps =
                    typeof a.latitude === "number" && typeof a.longitude === "number";

                  return (
                    <div
                      key={a.id}
                      className={`address-entry ${isDefault ? "is-default" : ""}`}
                    >
                      <div className="address-entry-main">
                        <span className="address-index" aria-hidden="true">
                          {numberLabel}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <MapPin size={14} className="text-primary shrink-0" />
                            <span
                              className={`address-type-label ${isDefault ? "is-default" : ""}`}
                            >
                              {a.label}
                            </span>
                            {isDefault && <span className="address-default-tag">Default</span>}
                            {hasGps && (
                              <span className="text-[11px] text-muted-foreground">
                                · GPS verified
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-foreground mt-1.5">
                            {a.name}
                          </p>
                          <p className="text-xs text-foreground/85 mt-1 break-words">
                            {a.address}
                          </p>
                          {structuredLocation && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 break-words">
                              {structuredLocation}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">{a.phone}</p>
                        </div>
                      </div>

                      <div className="address-entry-actions">
                        {!isDefault && (
                          <Button
                            type="button"
                            size="sm"
                            className="h-8 px-3 text-xs"
                            onClick={() => {
                              setAddresses([a, ...addresses.filter((x) => x.id !== a.id)]);
                              toast.success(`${a.label} set as default address`);
                            }}
                          >
                            Set as Default
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          aria-label="Edit address"
                          title="Edit address"
                          onClick={() => {
                            setEditingAddress(a);
                            setAddressModalOpen(true);
                          }}
                        >
                          <Pencil size={15} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          aria-label="Delete address"
                          title="Delete address"
                          onClick={() => {
                            setAddresses(addresses.filter((x) => x.id !== a.id));
                            toast.success("Address removed");
                          }}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="address-empty">
                <span className="address-empty-icon">
                  <MapPin size={20} />
                </span>
                <h2 className="text-base font-bold text-foreground mt-3">
                  No saved addresses yet
                </h2>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
                  Add your delivery location to make checkout faster.
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setEditingAddress(null);
                    setAddressModalOpen(true);
                  }}
                >
                  <Plus size={15} />
                  Add Your First Address
                </Button>
              </div>
            )
          ) : section === "favorites" ? (
            favorites.length ? (
              <ProductGrid products={products.filter((p) => favorites.includes(p.id))} />
            ) : (
              <Empty
                title="Your favorites are waiting"
                text="Tap the heart on a product to keep your favorite fresh finds here."
                icon={Heart}
              />
            )
          ) : section === "orders" ? (
            (() => {
              const filteredOrders = orders.filter((o) => {
                if (tab === "All Orders") return true;
                const s = o.status.toLowerCase();
                if (tab === "Processing") return s === "processing" || s === "preparing";
                return s === tab.toLowerCase();
              });
              const visibleOrders = filteredOrders.slice(0, visibleOrderCount);

              if (filteredOrders.length === 0) {
                return (
                  <Empty
                    title="No matching orders"
                    text="Orders matching this status will appear here."
                    icon={ShoppingBag}
                  />
                );
              }

              return (
                <div>
                  <div className="divide-y divide-border border-b border-border">
                    {visibleOrders.map((o) => {
                      const active = activeSupportPanel === "order" && order?.id === o.id;
                      const statusInfo = getOrderStatusStyle(o.status);
                      const lowerStatus = o.status.toLowerCase();
                      const canTrack = lowerStatus !== "delivered" && lowerStatus !== "cancelled";
                      const resolvedItems = o.items
                        .map((item) => {
                          const p = products.find((prod) => prod.id === item.id);
                          return p ? { product: p, quantity: item.quantity } : null;
                        })
                        .filter(Boolean) as { product: (typeof products)[number]; quantity: number }[];

                      return (
                        <div
                          key={o.id}
                          className={`grid grid-cols-1 md:grid-cols-12 gap-4 py-4 items-center transition-colors ${
                            active ? "bg-secondary/25" : ""
                          }`}
                        >
                          {/* Left: Order meta & status */}
                          <div className="md:col-span-4 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <strong className="text-sm font-bold text-foreground">{o.id}</strong>
                              <span
                                className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${statusInfo.text}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                                {statusInfo.label}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {o.date} · {o.items.length}{" "}
                              {o.items.length === 1 ? "item" : "items"} · {o.payment}
                            </p>
                          </div>

                          {/* Middle: Product thumbnails, names & quantities */}
                          <div className="md:col-span-5 min-w-0 space-y-2">
                            {resolvedItems.slice(0, 2).map(({ product: p, quantity }) => (
                              <div key={p.id} className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={productImages[p.image]}
                                  alt={p.name}
                                  width={36}
                                  height={36}
                                  className="w-9 h-9 object-contain shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-medium text-foreground truncate">
                                    {p.name}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground">
                                    {p.unit} × {quantity}
                                  </p>
                                </div>
                              </div>
                            ))}
                            {resolvedItems.length > 2 && (
                              <p className="text-[11px] text-muted-foreground">
                                +{resolvedItems.length - 2} more{" "}
                                {resolvedItems.length - 2 === 1 ? "item" : "items"}
                              </p>
                            )}
                          </div>

                          {/* Right: Total & actions */}
                          <div className="md:col-span-3 flex flex-wrap md:flex-col md:items-end justify-between gap-2">
                            <strong className="text-sm font-bold text-foreground">
                              {money(o.total)}
                            </strong>
                            <div className="flex items-center gap-3 text-xs font-semibold">
                              {canTrack && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOrder(o);
                                    setActiveSupportPanel("order");
                                  }}
                                  className="text-foreground hover:text-primary transition-colors cursor-pointer"
                                >
                                  Track Order
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setOrder(o);
                                  setActiveSupportPanel("order");
                                }}
                                className="inline-flex items-center gap-1 text-primary hover:underline cursor-pointer"
                              >
                                View Details
                                <ArrowRight size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {filteredOrders.length > visibleOrderCount && (
                    <div className="pt-4 text-center">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setVisibleOrderCount((prev) => prev + 8)}
                      >
                        Load more orders
                      </Button>
                    </div>
                  )}
                </div>
              );
            })()
          ) : section === "notifications" ? (
            <>
              <div className="flex justify-end mb-3">
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => {
                    setNotifications(notifications.map((n) => ({ ...n, read: true })));
                    toast.success("All notifications marked as read.");
                  }}
                >
                  Mark all as read
                  <Check />
                </Button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`record-card flex items-start gap-4 ${!n.read ? "bg-secondary" : ""}`}
                >
                  <Bell size={19} className="text-primary flex-shrink-0" />
                  <div className="flex-1">
                    <h3>{n.title}</h3>
                    <p className="text-xs text-muted-foreground mt-2 leading-6">{n.text}</p>
                    {!n.read && (
                      <Button
                        variant="link"
                        size="sm"
                        className="px-0 mt-2"
                        onClick={() =>
                          setNotifications(
                            notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                          )
                        }
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Dismiss notification"
                    onClick={() => setNotifications(notifications.filter((x) => x.id !== n.id))}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </>
          ) : section === "support" ? (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <p className="text-sm text-muted-foreground">
                  A little help, whenever you need it.
                </p>
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="outline"
                    className="shadow-none"
                    onClick={() => setActiveSupportPanel("chat")}
                  >
                    <MessageCircle />
                    Live chat
                  </Button>
                  <Button onClick={() => setActiveSupportPanel("ticket")}>
                    <Plus />
                    New ticket
                  </Button>
                </div>
              </div>
              {tickets.map((t) => (
                <div
                  className="record-card flex flex-wrap items-center justify-between gap-4 hover:border-primary/50 transition-colors"
                  key={t.id}
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-semibold text-foreground">{t.subject}</h3>
                      <Status value={t.status} />
                    </div>
                    <p className="text-xs text-muted-foreground truncate max-w-xl">
                      {t.message}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {t.id} · {t.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                    onClick={() => setTicketDetail(t)}
                  >
                    Open ticket
                    <ArrowRight size={13} />
                  </button>
                </div>
              ))}
              <h3 className="text-lg mt-8 mb-4">Common questions</h3>
              {[
                [
                  "When will my order arrive?",
                  "Select your preferred delivery window during checkout. You can see the status of your order under My orders.",
                ],
                [
                  "Can I change my delivery address?",
                  "Your saved addresses can be managed in your account. Contact us about any changes to an order already placed.",
                ],
                [
                  "What if something isn’t fresh?",
                  "We care about your experience. Open a support ticket with the order number and our demo support team will help.",
                ],
              ].map(([q, a]) => (
                <details key={q} className="py-4 border-b border-border">
                  <summary className="text-sm cursor-pointer font-medium">{q}</summary>
                  <p className="text-xs text-muted-foreground leading-6 mt-3">{a}</p>
                </details>
              ))}
            </>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
              <div className="xl:col-span-7 space-y-8">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-base font-bold text-foreground">Personal information</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Your account identity and default delivery city.
                      </p>
                    </div>
                    {!editingProfile && (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                        onClick={() => {
                          setDraftProfile(profile);
                          setDraftLocation(location);
                          setEditingProfile(true);
                        }}
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                    )}
                  </div>

                {!editingProfile ? (
                  <dl className="divide-y divide-border border-y border-border text-sm">
                    {[
                      ["Full name", profile.name],
                      ["Email address", profile.email],
                      ["Phone number", profile.phone],
                      ["Delivery city", location],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 py-3.5">
                        <dt className="text-foreground font-bold">{label}</dt>
                        <dd className="font-semibold text-foreground text-right">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfile(draftProfile);
                      setLocation(draftLocation);
                      setEditingProfile(false);
                      toast.success("Personal information updated.");
                    }}
                  >
                    <div className="form-grid">
                      {(
                        [
                          ["name", "Full name", "text"],
                          ["email", "Email address", "email"],
                          ["phone", "Phone number", "text"],
                        ] as const
                      ).map(([key, label, type]) => (
                        <label key={key} className="form-field">
                          {label}
                          <input
                            required
                            type={type}
                            value={draftProfile[key]}
                            onChange={(e) =>
                              setDraftProfile({ ...draftProfile, [key]: e.target.value })
                            }
                            {...(key === "phone" ? { pattern: "[0-9]{10}" } : { minLength: 2 })}
                          />
                        </label>
                      ))}
                      <label className="form-field">
                        Delivery city
                        <select
                          value={draftLocation}
                          onChange={(e) => setDraftLocation(e.target.value)}
                        >
                          {["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"].map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-border">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setDraftProfile(profile);
                          setDraftLocation(location);
                          setEditingProfile(false);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={
                          draftProfile.name === profile.name &&
                          draftProfile.email === profile.email &&
                          draftProfile.phone === profile.phone &&
                          draftLocation === location
                        }
                      >
                        Save changes
                        <Check size={15} />
                      </Button>
                    </div>
                  </form>
                )}
              </div>

                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-base font-bold text-foreground">
                        Password &amp; security
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Keep your demo account password updated.
                      </p>
                    </div>
                    {!editingPassword && (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                        onClick={() => setEditingPassword(true)}
                      >
                        <Lock size={13} />
                        Change password
                      </button>
                    )}
                  </div>

                  {!editingPassword ? (
                    <dl className="divide-y divide-border border-y border-border text-sm">
                      <div className="flex justify-between gap-4 py-3.5">
                        <dt className="text-foreground font-bold">Password</dt>
                        <dd className="font-semibold text-foreground tracking-widest">
                          ••••••••••••
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3.5">
                        <dt className="text-foreground font-bold">Last updated</dt>
                        <dd className="font-semibold text-foreground">{passwordUpdatedAt}</dd>
                      </div>
                    </dl>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newPassword.length < 8) {
                          toast.error("New password must be at least 8 characters.");
                          return;
                        }
                        if (newPassword !== confirmPassword) {
                          toast.error("New passwords do not match.");
                          return;
                        }
                        setCurrentPassword("");
                        setNewPassword("");
                        setConfirmPassword("");
                        setShowPasswords(false);
                        setEditingPassword(false);
                        setPasswordUpdatedAt("Just now");
                        toast.success("Password updated.");
                      }}
                    >
                      <div className="space-y-4">
                        <label className="form-field">
                          Current password
                          <input
                            required
                            type={showPasswords ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                          />
                        </label>
                        <div className="form-grid">
                          <label className="form-field">
                            New password
                            <input
                              required
                              minLength={8}
                              type={showPasswords ? "text" : "password"}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimum 8 characters"
                            />
                          </label>
                          <label className="form-field">
                            Confirm new password
                            <input
                              required
                              minLength={8}
                              type={showPasswords ? "text" : "password"}
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Re-enter new password"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                          onClick={() => setShowPasswords(!showPasswords)}
                        >
                          {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                          {showPasswords ? "Hide passwords" : "Show passwords"}
                        </button>
                        {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                          <p className="text-xs text-destructive">Passwords do not match.</p>
                        )}
                      </div>
                      <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-border">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setCurrentPassword("");
                            setNewPassword("");
                            setConfirmPassword("");
                            setShowPasswords(false);
                            setEditingPassword(false);
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={
                            !currentPassword ||
                            newPassword.length < 8 ||
                            newPassword !== confirmPassword
                          }
                        >
                          Update password
                          <Check size={15} />
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>

              <div className="xl:col-span-5">
                <h3 className="text-base font-bold text-foreground mb-1">
                  Notification preferences
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Changes apply immediately to your demo account.
                </p>
                {[
                  ["email", "Order updates by email"],
                  ["sms", "Delivery updates by SMS"],
                  ["offers", "Fresh deals and special offers"],
                ].map(([key, label]) => {
                  const k = key as keyof typeof preference;
                  return (
                    <label
                      className="flex items-center justify-between gap-4 border-b border-border py-4 pr-1 text-sm cursor-pointer"
                      key={key}
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        className="h-4 w-4 shrink-0 cursor-pointer"
                        checked={preference[k]}
                        onChange={(e) => {
                          setPreference({ ...preference, [k]: e.target.checked });
                          toast.success(`${label} ${e.target.checked ? "enabled" : "disabled"}`);
                        }}
                      />
                    </label>
                  );
                })}
                <p className="text-xs text-muted-foreground mt-6">
                  This is a demo account. No real personal data or authentication is used.
                </p>
              </div>
            </div>
          )}
          </div>
        </section>
      </div>
        </div>

        <AnimatePresence initial={false}>
          {activeSupportPanel && (activeSupportPanel !== "order" || order) && (
            <RightSupportPanel
              ariaLabel={
                activeSupportPanel === "chat"
                  ? "Customer Support"
                  : activeSupportPanel === "ticket"
                    ? "Create Support Ticket"
                    : "Order Details"
              }
              onClose={() => {
                setActiveSupportPanel(null);
                if (activeSupportPanel === "order") setOrder(null);
              }}
            >
              {activeSupportPanel === "chat" ? (
                <LiveChatContent
                  messages={chatMessages}
                  typing={chatTyping}
                  onClose={() => setActiveSupportPanel(null)}
                  onSend={sendChatMessage}
                />
              ) : activeSupportPanel === "ticket" ? (
                <NewTicketContent
                  draft={ticketDraft}
                  orders={orders}
                  onChangeDraft={setTicketDraft}
                  onClose={() => setActiveSupportPanel(null)}
                  onSubmitTicket={(submitted) => {
                    setTickets((prev) => [
                      {
                        id: `TK-${103 + prev.length}`,
                        subject: submitted.subject,
                        status: "Open",
                        date: new Date().toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }),
                        message:
                          submitted.relatedOrder && submitted.relatedOrder !== "General question"
                            ? `[Order ${submitted.relatedOrder}] ${submitted.message}`
                            : submitted.message,
                      },
                      ...prev,
                    ]);
                    setTicketDraft({
                      subject: "",
                      relatedOrder: "General question",
                      message: "",
                    });
                    setActiveSupportPanel(null);
                    toast.success("Your support ticket has been created.");
                  }}
                />
              ) : order ? (
                <OrderDetailContent
                  order={order}
                  products={products}
                  onClose={() => {
                    setActiveSupportPanel(null);
                    setOrder(null);
                  }}
                  onReorder={(targetOrder) => {
                    targetOrder.items.forEach((item) => add(item.id, item.quantity));
                    toast.success(`Added items from ${targetOrder.id} to your cart`);
                  }}
                  onDownloadReceipt={(targetOrder) => {
                    const lines = [
                      `DOVAN RECEIPT — ${targetOrder.id}`,
                      `Date: ${targetOrder.date}`,
                      `Status: ${targetOrder.status}`,
                      `Delivery: ${targetOrder.address}`,
                      `Payment: ${targetOrder.payment}`,
                      "",
                      "Items:",
                      ...targetOrder.items.map((item) => {
                        const p = products.find((x) => x.id === item.id);
                        return p
                          ? `- ${p.name} (${p.unit}) x${item.quantity}: ${money(p.price * item.quantity)}`
                          : `- ${item.id} x${item.quantity}`;
                      }),
                      "",
                      `Total: ${money(targetOrder.total)}`,
                    ];
                    const blob = new Blob([lines.join("\n")], {
                      type: "text/plain;charset=utf-8",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `dovan-receipt-${targetOrder.id}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success(`Receipt downloaded for ${targetOrder.id}`);
                  }}
                />
              ) : null}
            </RightSupportPanel>
          )}
        </AnimatePresence>
      </div>

      {addressModalOpen && (
        <AddressModal
          initialAddress={editingAddress}
          defaultName={profile.name}
          defaultPhone={profile.phone}
          onClose={() => {
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
          onSave={(payload, existingId) => {
            if (existingId) {
              setAddresses((prev) =>
                prev.map((item) => (item.id === existingId ? { ...payload, id: existingId } : item)),
              );
              toast.success("Delivery address updated.");
            } else {
              setAddresses((prev) => [...prev, { ...payload, id: Date.now() }]);
              toast.success("Delivery address saved.");
            }
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
        />
      )}

      {ticketDetail && (
        <Modal title={ticketDetail.subject} close={() => setTicketDetail(null)}>
          <Status value={ticketDetail.status} />
          <div className="bg-muted p-4 rounded-md my-5">
            <p className="text-xs font-semibold">You</p>
            <p className="text-sm mt-2">{ticketDetail.message}</p>
          </div>
          <p className="text-xs text-primary leading-6">
            Dovan support:{" "}
            {ticketDetail.status === "Resolved"
              ? "Your delivery window has been updated. Thank you for reaching out!"
              : "Thanks for your message. Your demo ticket is in our support queue."}
          </p>
        </Modal>
      )}
      </div>
    </main>
  );
}

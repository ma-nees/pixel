"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  UsersRound,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "./dashboard-shell";
import { RevenueChart, OrdersChart, CategoriesChart } from "./analytics";
import { ProductManagement, ProductForm } from "./product-management";
import { RecordManagement } from "./record-management";
import { HeroBannerManager, PagesManager } from "./cms-management";
import { Status } from "./shared";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";
import { titleOf } from "@/lib/dovan/management";

export function AdminDashboardView({ section }: { section: string }) {
  const { products, orders } = useDemo();
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 354000);

  return (
    <DashboardShell role="admin" section={section}>
      <div className="dashboard-title">
        <div>
          <h1>{titleOf(section)}</h1>
          <p>Storefront catalog, operations, and community management.</p>
        </div>
        {section === "overview" && (
          <Button asChild size="sm">
            <Link href="/admin/products">
              <Plus />
              Manage catalog
            </Link>
          </Button>
        )}
      </div>

      {section === "overview" ? (
        <>
          <div className="stat-grid">
            {[
              ["Weekly revenue", money(totalRevenue), "+14.2%", Wallet],
              ["Active orders", String(orders.length + 40), "+8 today", ShoppingBag],
              ["Catalog products", String(products.length), "Approved & pending", Package],
              ["Active customers", "1,284", "+36 this week", UsersRound],
            ].map(([label, value, delta, Icon]) => {
              const I = Icon as typeof Wallet;
              return (
                <div className="stat-card" key={String(label)}>
                  <div className="stat-card-label">
                    <span>{String(label)}</span>
                    <I size={17} />
                  </div>
                  <strong>{String(value)}</strong>
                  <small>
                    <span>{String(delta)}</span> vs last period
                  </small>
                </div>
              );
            })}
          </div>
          <div className="chart-grid">
            <div className="chart-panel">
              <h3>Revenue overview</h3>
              <p>Daily demo storefront sales across Kathmandu Valley</p>
              <RevenueChart />
            </div>
            <div className="chart-panel">
              <h3>Sales by category</h3>
              <p>Share of weekly order volume</p>
              <CategoriesChart />
            </div>
          </div>
          <RecordManagement section="orders" />
        </>
      ) : section === "products" ? (
        <ProductManagement role="admin" section="products" />
      ) : section === "home-banners" ? (
        <HeroBannerManager />
      ) : section === "pages" ? (
        <PagesManager />
      ) : (
        <RecordManagement section={section} />
      )}
    </DashboardShell>
  );
}

export function SellerDashboardView({ section }: { section: string }) {
  const { products } = useDemo();
  const router = useRouter();
  const approvedCount = products.filter((p) => p.status === "Approved").length;
  const pendingCount = products.filter((p) => p.status === "Pending").length;
  const lowStockCount = products.filter((p) => p.stock < 25).length;

  return (
    <DashboardShell role="seller" section={section}>
      <div className="dashboard-title">
        <div>
          <h1>
            {section === "stock"
              ? "Stock management"
              : section === "pending-products" ||
                  section === "approved-products" ||
                  section === "rejected-products"
                ? "Products"
                : titleOf(section)}
          </h1>
          <p>Himalayan Organics · Manage fresh listings, pricing, and inventory.</p>
        </div>
      </div>

      {section === "overview" ? (
        <>
          <div className="stat-grid">
            {[
              ["Weekly payouts", "Rs. 84,600", "+11.5%", Wallet],
              ["Approved listings", String(approvedCount), "Live in storefront", CheckCircle2],
              ["Pending review", String(pendingCount), "Awaiting approval", Clock3],
              ["Low stock alerts", String(lowStockCount), "Under 25 units", Package],
            ].map(([label, value, note, Icon]) => {
              const I = Icon as typeof Wallet;
              return (
                <div className="stat-card" key={String(label)}>
                  <div className="stat-card-label">
                    <span>{String(label)}</span>
                    <I size={17} />
                  </div>
                  <strong>{String(value)}</strong>
                  <small>
                    <span>{String(note)}</span>
                  </small>
                </div>
              );
            })}
          </div>
          <div className="chart-grid">
            <div className="chart-panel">
              <h3>Store revenue</h3>
              <p>Weekly fulfillment earnings</p>
              <RevenueChart />
            </div>
            <div className="chart-panel">
              <h3>Daily orders</h3>
              <p>Completed customer baskets</p>
              <OrdersChart />
            </div>
          </div>
          <ProductManagement role="seller" section="products" />
        </>
      ) : section === "add-product" ? (
        <div className="data-panel max-w-3xl">
          <ProductForm done={() => router.push("/seller/overview")} />
        </div>
      ) : (
        <ProductManagement role="seller" section={section} />
      )}
    </DashboardShell>
  );
}

export function DeliveryDashboardView({ section }: { section: string }) {
  const { orders, setOrders } = useDemo();
  const [online, setOnline] = useState(true);
  const [step, setStep] = useState(2);
  const [partner, setPartner] = useState({
    name: "Rajan Shrestha",
    phone: "9801122334",
    vehicle: "Electric Scooter · BA 2 PA 4821",
    zone: "Kathmandu Central (Lazimpat · Maharajgunj)",
  });

  const activeOrder = orders.find((o) => o.status !== "Delivered") ?? orders[0];
  const deliveredOrders = orders.filter((o) => o.status === "Delivered");

  const markDelivered = (id: string) => {
    setOrders((old) => old.map((o) => (o.id === id ? { ...o, status: "Delivered" } : o)));
    toast.success(`Order ${id} marked as delivered!`);
  };

  return (
    <DashboardShell role="delivery" section={section}>
      <div className="dashboard-title">
        <div>
          <h1>{titleOf(section)}</h1>
          <p>Rajan Shrestha · Kathmandu Central delivery operations.</p>
        </div>
        <Button
          variant={online ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setOnline(!online);
            toast.success(online ? "Switched to offline" : "You are now online for deliveries");
          }}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
          {online ? "Online · Accepting orders" : "Offline"}
        </Button>
      </div>

      {section === "overview" ? (
        <>
          <div className="stat-grid">
            {[
              ["Today’s deliveries", "8", "+2 bonus eligible", Truck],
              ["Today’s earnings", "Rs. 1,940", "+Rs. 250 tips", Wallet],
              ["On-time rate", "98.4%", "Top partner tier", Clock3],
              ["Customer rating", "4.9 ★", "148 reviews", Star],
            ].map(([label, value, note, Icon]) => {
              const I = Icon as typeof Truck;
              return (
                <div className="stat-card" key={String(label)}>
                  <div className="stat-card-label">
                    <span>{String(label)}</span>
                    <I size={17} />
                  </div>
                  <strong>{String(value)}</strong>
                  <small>
                    <span>{String(note)}</span>
                  </small>
                </div>
              );
            })}
          </div>
          {activeOrder && (
            <div className="delivery-grid">
              <div className="data-panel">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-base">Active drop-off · {activeOrder.id}</h3>
                  <Status value={activeOrder.status} />
                </div>
                <p className="text-xs text-muted-foreground">{activeOrder.address}</p>
                <div className="timeline">
                  {[
                    ["Order picked up at Dovan hub", "Lazimpat Hub · 3:45 PM"],
                    ["Quality & cold-pack verified", `${activeOrder.items.length} items checked`],
                    ["En route to customer", activeOrder.address],
                  ].map(([title, sub], idx) => (
                    <div className="timeline-item" key={String(title)}>
                      <span className="timeline-icon">
                        <Check size={14} />
                      </span>
                      <div>
                        <strong className="text-xs">{String(title)}</strong>
                        <p>{String(sub)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button asChild size="sm">
                    <Link href="/delivery/current-delivery">
                      Open route view
                      <ArrowRight />
                    </Link>
                  </Button>
                  {activeOrder.status !== "Delivered" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markDelivered(activeOrder.id)}
                    >
                      Complete delivery
                      <Check />
                    </Button>
                  )}
                </div>
              </div>
              <div className="data-panel">
                <h3 className="text-base mb-3">Live route preview</h3>
                <div className="map-panel">
                  <MapPin size={28} className="map-pin" />
                </div>
                <p className="text-xs text-muted-foreground mt-4">
                  Estimated arrival: 12 mins · {activeOrder.payment}
                </p>
              </div>
            </div>
          )}
        </>
      ) : section === "assigned-orders" ? (
        <div className="space-y-4">
          {orders.map((o) => (
            <div className="record-card bg-background" key={o.id}>
              <div className="flex justify-between items-center gap-3">
                <div>
                  <h3>{o.id} · Abishek Stha</h3>
                  <p className="text-xs text-muted-foreground mt-2">
                    {o.address} · {o.items.length} items · {money(o.total)}
                  </p>
                </div>
                <Status value={o.status} />
              </div>
              <div className="flex gap-3 mt-5">
                {o.status !== "Delivered" && (
                  <Button size="sm" onClick={() => markDelivered(o.id)}>
                    Mark delivered
                    <Check />
                  </Button>
                )}
                <Button variant="outline" size="sm" asChild>
                  <Link href="/delivery/current-delivery">
                    Route details
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : section === "current-delivery" ? (
        <div className="delivery-grid">
          <div className="data-panel">
            <div className="flex justify-between items-center">
              <h3 className="text-base">{activeOrder?.id ?? "DV-10491"} · Live delivery</h3>
              <Status value={activeOrder?.status ?? "In transit"} />
            </div>
            <div className="timeline">
              {[
                ["Assigned to partner", "Accepted at 3:35 PM"],
                ["Picked up from hub", "Cold chain verified"],
                ["Out for delivery", activeOrder?.address ?? "Lazimpat, Kathmandu"],
                ["Delivered to doorstep", "Confirm handoff with customer"],
              ].map(([label, desc], i) => (
                <div className="timeline-item" key={String(label)}>
                  <span className="timeline-icon">
                    {i <= step ? <Check size={14} /> : <Clock3 size={14} />}
                  </span>
                  <div>
                    <strong className="text-xs">{String(label)}</strong>
                    <p>{String(desc)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => {
                  if (step < 3) {
                    setStep(step + 1);
                    toast.success("Delivery milestone updated.");
                  } else if (activeOrder) {
                    markDelivered(activeOrder.id);
                  }
                }}
              >
                {step < 3 ? "Advance milestone" : "Confirm delivery"}
                <Check />
              </Button>
              <Button
                variant="outline"
                onClick={() => toast.info("Demo call initiated to customer.")}
              >
                <Phone size={14} />
                Call customer
              </Button>
            </div>
          </div>
          <div className="data-panel">
            <h3 className="text-base mb-4">Drop-off map & notes</h3>
            <div className="map-panel">
              <MapPin size={30} className="map-pin" />
            </div>
            <div className="summary-row mt-5">
              <span className="text-muted-foreground">Customer</span>
              <strong>Abishek Stha</strong>
            </div>
            <div className="summary-row">
              <span className="text-muted-foreground">Address</span>
              <span>{activeOrder?.address ?? "Lazimpat, Kathmandu"}</span>
            </div>
            <div className="summary-row">
              <span className="text-muted-foreground">Collection</span>
              <strong>{activeOrder ? money(activeOrder.total) : "Rs. 960"}</strong>
            </div>
          </div>
        </div>
      ) : section === "history" ? (
        <div className="data-panel">
          <h3 className="text-base mb-4">Completed deliveries</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>AREA</th>
                  <th>ORDER VALUE</th>
                  <th>PAYOUT</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...deliveredOrders.map((o) => [
                    o.id,
                    o.address,
                    money(o.total),
                    "Rs. 180",
                    o.date,
                  ]),
                  ["DV-10475", "Baluwatar, Kathmandu", "Rs. 2,340", "Rs. 210", "Nov 27, 2026"],
                  ["DV-10468", "Panipokhari, Kathmandu", "Rs. 1,420", "Rs. 165", "Nov 26, 2026"],
                ].map(([id, area, totalVal, fee, date]) => (
                  <tr key={String(id)}>
                    <td className="font-medium">{String(id)}</td>
                    <td>{String(area)}</td>
                    <td>{String(totalVal)}</td>
                    <td className="text-primary font-semibold">{String(fee)}</td>
                    <td className="text-muted-foreground">{String(date)}</td>
                    <td>
                      <Status value="Delivered" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : section === "earnings" ? (
        <div className="space-y-6">
          <div className="stat-grid">
            {[
              ["This week", "Rs. 12,480", "42 deliveries"],
              ["Customer tips", "Rs. 1,650", "100% yours"],
              ["Peak-hour bonus", "Rs. 1,200", "6 slots completed"],
              ["Next payout", "Tue, Dec 1", "Direct bank transfer"],
            ].map(([label, val, sub]) => (
              <div className="stat-card" key={String(label)}>
                <div className="stat-card-label">
                  <span>{String(label)}</span>
                  <Wallet size={17} />
                </div>
                <strong>{String(val)}</strong>
                <small>
                  <span>{String(sub)}</span>
                </small>
              </div>
            ))}
          </div>
          <div className="chart-panel">
            <h3>Weekly delivery volume</h3>
            <p>Completed drop-offs by day</p>
            <OrdersChart />
          </div>
        </div>
      ) : section === "shifts" ? (
        <div className="data-panel">
          <h3 className="text-base mb-5">Upcoming delivery shifts</h3>
          <div className="space-y-3">
            {[
              ["Today · Evening Fresh Slot", "4:00 PM – 8:00 PM", "Kathmandu Central", "Active"],
              [
                "Tomorrow · Morning Harvest",
                "7:00 AM – 11:00 AM",
                "Lazimpat & Baluwatar",
                "Assigned",
              ],
              ["Sun, Nov 29 · Afternoon Express", "1:00 PM – 5:00 PM", "Maharajgunj", "Assigned"],
            ].map(([title, hours, zone, st]) => (
              <div
                className="record-card flex justify-between items-center gap-3"
                key={String(title)}
              >
                <div className="flex items-center gap-3">
                  <CalendarDays size={18} className="text-primary" />
                  <div>
                    <h3>{String(title)}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {String(hours)} · {String(zone)}
                    </p>
                  </div>
                </div>
                <Status value={String(st)} />
              </div>
            ))}
          </div>
        </div>
      ) : section === "reviews" ? (
        <div className="data-panel space-y-4">
          <h3 className="text-base">Customer feedback (4.9 ★)</h3>
          {[
            [
              "Abishek S.",
              "Right on time and super polite. Produce arrived cool and intact!",
              "Nov 28",
            ],
            ["Sita K.", "Careful handling of eggs and bakery items. Thank you!", "Nov 27"],
            ["Aarav S.", "Quick delivery even during evening traffic.", "Nov 25"],
          ].map(([name, comment, date]) => (
            <div className="record-card" key={String(name)}>
              <div className="flex justify-between items-center">
                <strong className="text-sm">{String(name)}</strong>
                <span className="text-warning text-xs">★★★★★</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-6">{String(comment)}</p>
              <span className="block text-[10px] text-muted-foreground mt-2">
                {String(date)}, 2026
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="data-panel max-w-xl">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Partner profile saved.");
            }}
          >
            {[
              ["name", "Partner name"],
              ["phone", "Phone number"],
              ["vehicle", "Vehicle details"],
              ["zone", "Preferred delivery zone"],
            ].map(([key, label]) => {
              const k = key as keyof typeof partner;
              return (
                <label className="form-field" key={key}>
                  {label}
                  <input
                    required
                    value={partner[k]}
                    onChange={(e) => setPartner({ ...partner, [k]: e.target.value })}
                  />
                </label>
              );
            })}
            <Button type="submit">
              Save partner profile
              <Check />
            </Button>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

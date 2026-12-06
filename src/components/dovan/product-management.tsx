"use client";

import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Package,
  ArrowRight,
  ImagePlus,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, Status } from "./shared";
import { useDemo } from "@/lib/dovan/store";
import { categories, money, type Product } from "@/lib/dovan/catalog";
import { productImages } from "./images";
import { toast } from "sonner";
export function ProductForm({ product, done }: { product?: Product; done: () => void }) {
  const { setProducts } = useDemo();
  const [preview, setPreview] = useState(product ? productImages[product.image] : "");
  const [imageKey, setImageKey] = useState(product?.image ?? "avocado");
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const price = Number(d.get("price"));
        const stock = Number(d.get("stock"));
        const original = Number(d.get("original"));
        if (price <= 0 || stock < 0 || original < price) {
          toast.error(
            "Price must be positive, original price must not be lower, and stock cannot be negative.",
          );
          return;
        }
        const highlightsRaw = String(d.get("highlights") ?? "");
        const highlights = highlightsRaw
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        const p: Product = {
          id: product?.id ?? `product-${Date.now()}`,
          name: String(d.get("name")),
          category: String(d.get("category")),
          price,
          original,
          stock,
          unit: String(d.get("unit")),
          description: String(d.get("description")),
          brand: String(d.get("brand") ?? "").trim() || undefined,
          origin: String(d.get("origin") ?? "").trim() || undefined,
          storage: String(d.get("storage") ?? "").trim() || undefined,
          shelfLife: String(d.get("shelfLife") ?? "").trim() || undefined,
          returnPolicy: String(d.get("returnPolicy") ?? "").trim() || undefined,
          highlights: highlights.length > 0 ? highlights : undefined,
          image: imageKey,
          rating: product?.rating ?? 0,
          reviews: product?.reviews ?? 0,
          status: product?.status ?? "Pending",
        };
        setProducts((old) => (product ? old.map((x) => (x.id === p.id ? p : x)) : [...old, p]));
        toast.success(product ? "Product updated." : "Product submitted for demo approval.");
        done();
      }}
    >
      <div className="form-grid">
        <label className="form-field md:col-span-2">
          Product name
          <input
            name="name"
            required
            minLength={3}
            defaultValue={product?.name}
            placeholder="e.g. Fresh Hass Avocado"
          />
        </label>
        <label className="form-field">
          Category
          <select name="category" defaultValue={product?.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Unit
          <input
            name="unit"
            required
            defaultValue={product?.unit}
            placeholder="e.g. 500 g or 2 pcs"
          />
        </label>
        <label className="form-field">
          Selling price (Rs.)
          <input name="price" type="number" required min={1} defaultValue={product?.price} />
        </label>
        <label className="form-field">
          Original price (Rs.)
          <input name="original" type="number" required min={1} defaultValue={product?.original} />
        </label>
        <label className="form-field">
          Stock quantity
          <input name="stock" type="number" required min={0} defaultValue={product?.stock ?? 0} />
        </label>
        <label className="form-field">
          Catalog image
          <select
            value={imageKey}
            onChange={(e) => {
              setImageKey(e.target.value);
              setPreview(productImages[e.target.value]);
            }}
          >
            {Object.keys(productImages).map((key) => (
              <option key={key}>{key}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Brand
          <input
            name="brand"
            defaultValue={product?.brand}
            placeholder="e.g. Dovan Fresh"
          />
        </label>
        <label className="form-field">
          Origin
          <input
            name="origin"
            defaultValue={product?.origin}
            placeholder="e.g. Kavre, Nepal"
          />
        </label>
        <label className="form-field">
          Storage
          <input
            name="storage"
            defaultValue={product?.storage}
            placeholder="e.g. Keep refrigerated"
          />
        </label>
        <label className="form-field">
          Shelf life
          <input
            name="shelfLife"
            defaultValue={product?.shelfLife}
            placeholder="e.g. 5–7 days"
          />
        </label>
        <label className="form-field md:col-span-2">
          Return policy
          <input
            name="returnPolicy"
            defaultValue={product?.returnPolicy}
            placeholder="e.g. Instant replacement if not fresh"
          />
        </label>
        <label className="form-field md:col-span-2">
          Highlights (one per line)
          <textarea
            name="highlights"
            rows={3}
            defaultValue={product?.highlights?.join("\n") ?? ""}
            placeholder="Handpicked ripe avocados&#10;Packed same day&#10;No artificial wax"
          />
        </label>
        <label className="form-field md:col-span-2">
          Description
          <textarea
            name="description"
            rows={4}
            required
            minLength={15}
            defaultValue={product?.description}
            placeholder="Describe the product, freshness, and storage..."
          />
        </label>
      </div>
      <div className="border border-dashed border-border p-5 rounded-md flex gap-4 items-center">
        {preview ? (
          <img
            src={preview}
            alt="Selected product"
            width={70}
            height={70}
            className="w-16 h-16 object-contain"
          />
        ) : (
          <ImagePlus size={28} className="text-muted-foreground" />
        )}
        <div className="text-xs">
          <p className="font-semibold">Product photography</p>
          <p className="text-muted-foreground mt-1">Choose a demo catalog image above.</p>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="outline" type="button" onClick={done}>
          Cancel
        </Button>
        <Button type="submit">
          {product ? "Save changes" : "Submit product"}
          <Check />
        </Button>
      </div>
    </form>
  );
}
export function ProductManagement({
  role,
  section,
}: {
  role: "admin" | "seller";
  section: string;
}) {
  const { products, setProducts } = useDemo();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(() =>
    section === "pending-products"
      ? "Pending"
      : section === "approved-products"
        ? "Approved"
        : section === "rejected-products"
          ? "Rejected"
          : "All",
  );
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Product | null>(null);
  const [page, setPage] = useState(1);

  const statusCounts = {
    All: products.length,
    Approved: products.filter((p) => p.status === "Approved").length,
    Pending: products.filter((p) => p.status === "Pending").length,
    Rejected: products.filter((p) => p.status === "Rejected").length,
  } as const;

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) &&
      (status === "All" || p.status === status),
  );
  const rows = filtered.slice((page - 1) * 6, page * 6);
  const update = (id: string, value: string) => {
    setProducts((old) => old.map((p) => (p.id === id ? { ...p, status: value } : p)));
    toast.success(`Product ${value.toLowerCase()}.`);
  };
  return (
    <>
      <div className={role === "seller" ? "space-y-4" : "data-panel"}>
        <div className="flex flex-wrap items-center justify-between gap-3 my-2">
          <div className="tabs !my-0 !border-b-0">
            {(["All", "Approved", "Pending", "Rejected"] as const).map((tab) => (
              <button
                type="button"
                key={tab}
                className={status === tab ? "active" : ""}
                onClick={() => {
                  setStatus(tab);
                  setPage(1);
                }}
              >
                {tab} ({statusCounts[tab]})
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            <input
              placeholder="Search products..."
              aria-label="Search management products"
              className="w-56 sm:w-64 !h-9 !py-0"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
            {section !== "stock" && (
              <Button className="h-9 shrink-0" onClick={() => setAdding(true)}>
                <Plus />
                Add product
              </Button>
            )}
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-product">
                      <img src={productImages[p.image]} alt={p.name} width={38} height={38} />
                      <div className="font-medium">
                        {p.name}
                        <p className="text-[10px] text-muted-foreground font-normal mt-1">
                          {p.unit}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="text-muted-foreground text-[11px]">{p.category}</td>
                  <td className="font-semibold">{money(p.price)}</td>
                  <td>
                    {section === "stock" ? (
                      <input
                        type="number"
                        min={0}
                        value={p.stock}
                        aria-label={`Stock for ${p.name}`}
                        className="max-w-20"
                        onChange={(e) =>
                          setProducts((old) =>
                            old.map((x) =>
                              x.id === p.id
                                ? { ...x, stock: Math.max(0, Number(e.target.value)) }
                                : x,
                            ),
                          )
                        }
                      />
                    ) : (
                      <span className={p.stock < 20 ? "text-warning" : ""}>{p.stock} units</span>
                    )}
                  </td>
                  <td>
                    <Status value={p.status} />
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {role === "admin" && p.status === "Pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Approve ${p.name}`}
                            onClick={() => update(p.id, "Approved")}
                          >
                            <Check className="text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Reject ${p.name}`}
                            onClick={() => update(p.id, "Rejected")}
                          >
                            <X className="text-destructive" />
                          </Button>
                        </>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => setEditing(p)}
                      >
                        <Pencil size={15} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => setRemoving(p)}
                      >
                        <Trash2 size={15} className="text-muted-foreground" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <div className="empty-state">
              <Package size={35} />
              <h2>No products to show</h2>
              <p>Try a different search or add a new listing.</p>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center border-t border-border pt-5 mt-3 text-[11px] text-muted-foreground">
          <span>
            {filtered.length} products · Page {page}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={page === 1}
              aria-label="Previous products"
              onClick={() => setPage(page - 1)}
            >
              <ArrowLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={page * 6 >= filtered.length}
              aria-label="Next products"
              onClick={() => setPage(page + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
      {(editing || adding) && (
        <Modal
          title={editing ? "Edit product" : "Add a new product"}
          close={() => {
            setEditing(null);
            setAdding(false);
          }}
        >
          <ProductForm
            {...(editing ? { product: editing } : {})}
            done={() => {
              setEditing(null);
              setAdding(false);
            }}
          />
        </Modal>
      )}
      {removing && (
        <Modal title="Remove this product?" close={() => setRemoving(null)}>
          <p className="text-sm text-muted-foreground leading-7">
            {removing.name} will be removed from this demo catalog.
          </p>
          <div className="flex gap-3 justify-end mt-6">
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Keep product
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setProducts((old) => old.filter((p) => p.id !== removing.id));
                setRemoving(null);
                toast.success("Product removed.");
              }}
            >
              Remove product
              <Trash2 />
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

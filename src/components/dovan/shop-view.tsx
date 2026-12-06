"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ProductGrid,
  Empty,
  shopHref,
  type ShopSearch,
} from "@/components/dovan/shared";
import { SortDropdown } from "@/components/dovan/sort-dropdown";
import { useDemo } from "@/lib/dovan/store";
import { categories, money } from "@/lib/dovan/catalog";

export function ShopView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { products } = useDemo();

  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const deals = searchParams.get("deals") === "true" ? true : undefined;
  const sortParam = searchParams.get("sort") ?? undefined;

  const params: ShopSearch = {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(deals ? { deals: true } : {}),
    ...(sortParam ? { sort: sortParam } : {}),
  };

  const [maxPrice, setMaxPrice] = useState(500);
  const [available, setAvailable] = useState(false);
  const [rated, setRated] = useState(false);
  const [filters, setFilters] = useState(false);
  const [page, setPage] = useState(1);
  const sort = params.sort ?? "featured";

  const filtered = useMemo(
    () =>
      products
        .filter(
          (p) =>
            p.status === "Approved" &&
            (!params.category || p.category === params.category) &&
            (!params.q || p.name.toLowerCase().includes(params.q.toLowerCase())) &&
            p.price <= maxPrice &&
            (!available || p.stock > 0) &&
            (!rated || p.rating >= 4.8) &&
            (!params.deals || p.original > p.price),
        )
        .sort((a, b) =>
          sort === "low"
            ? a.price - b.price
            : sort === "high"
              ? b.price - a.price
              : sort === "rating"
                ? b.rating - a.rating
                : sort === "new"
                  ? b.id.localeCompare(a.id)
                  : 0,
        ),
    [products, params.category, params.q, params.deals, maxPrice, available, rated, sort],
  );

  const pageProducts = useMemo(
    () => filtered.slice((page - 1) * 8, page * 8),
    [filtered, page],
  );

  const update = (values: ShopSearch) => {
    setPage(1);
    router.push(shopHref(values));
  };

  return (
    <main className="container-dovan pt-6">
      <h1 className="page-title">
        {params.q
          ? `Results for “${params.q}”`
          : (params.category ?? (params.deals ? "Special deals" : "Fresh finds for every day"))}
      </h1>
      <p className="page-subtitle">
        Good food, thoughtful essentials, and your next favorite find.
      </p>
      <div className="listing-layout">
        <aside className={`listing-filters ${filters ? "open" : ""}`}>
          <div className="filter-block pt-0">
            <h3>Categories</h3>
            <label>
              <input
                type="radio"
                name="category"
                checked={!params.category}
                onChange={() => {
                  const { category: _removed, ...rest } = params;
                  update(rest);
                }}
              />
              All products
            </label>
            {categories.map((c) => (
              <label key={c}>
                <input
                  type="radio"
                  name="category"
                  checked={params.category === c}
                  onChange={() => update({ ...params, category: c })}
                />
                {c}
              </label>
            ))}
          </div>
          <div className="filter-block">
            <h3>Price range</h3>
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={maxPrice}
              aria-label="Maximum price"
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs mt-3">
              <span>Rs. 0</span>
              <span>{money(maxPrice)}</span>
            </div>
          </div>
          <div className="filter-block">
            <h3>Availability & rating</h3>
            <label>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => {
                  setAvailable(e.target.checked);
                  setPage(1);
                }}
              />
              In stock only
            </label>
            <label>
              <input
                type="checkbox"
                checked={rated}
                onChange={(e) => {
                  setRated(e.target.checked);
                  setPage(1);
                }}
              />
              4.8 stars & above
            </label>
          </div>
          <Button
            variant="ghost"
            className="mt-3 text-xs"
            onClick={() => {
              setMaxPrice(500);
              setAvailable(false);
              setRated(false);
              update({});
            }}
          >
            Clear filters <X size={12} />
          </Button>
        </aside>
        <section>
          <div className="flex justify-between items-center gap-3 mb-6">
            <span className="text-xs text-muted-foreground">{filtered.length} products found</span>
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal />
              Filters
            </Button>
            <SortDropdown
              value={sort}
              onChange={(nextSort) => update({ ...params, sort: nextSort })}
            />
          </div>
          {pageProducts.length ? (
            <ProductGrid products={pageProducts} animateLayout />
          ) : (
            <Empty
              title="No fresh finds here yet"
              text="Try another category or a wider price range."
            />
          )}
          <div className="flex justify-between items-center mt-8 text-xs text-muted-foreground">
            <span>
              Showing {filtered.length ? (page - 1) * 8 + 1 : 0}–
              {Math.min(page * 8, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <ArrowLeft />
              </Button>
              <Button variant="secondary" size="icon">
                {page}
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next page"
                disabled={page * 8 >= filtered.length}
                onClick={() => setPage(page + 1)}
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

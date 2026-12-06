import "@testing-library/jest-dom/jest-globals";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import { DemoProvider } from "@/lib/dovan/store";
import { ShopView } from "@/components/dovan/shop-view";
import { SortDropdown } from "@/components/dovan/sort-dropdown";

const mockPush = jest.fn();
let currentSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    refresh: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => "/shop",
  useSearchParams: () => currentSearchParams,
}));

describe("SortDropdown & ShopView sorting", () => {
  it("renders custom SortDropdown options, highlights selected, and triggers onChange", () => {
    const onChange = jest.fn();
    render(<SortDropdown value="featured" onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: /Sort products/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const lowOption = screen.getByRole("option", { name: "Price: Low to High" });
    const featuredOption = screen.getByRole("option", { name: "Featured" });
    expect(featuredOption).toHaveAttribute("aria-selected", "true");
    expect(lowOption).toHaveAttribute("aria-selected", "false");

    fireEvent.click(lowOption);
    expect(onChange).toHaveBeenCalledWith("low");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("sorts products by price low-to-high and high-to-low while preserving category filter", () => {
    jest.useFakeTimers();
    mockPush.mockClear();
    currentSearchParams = new URLSearchParams("category=Fruits+%26+Vegetables&sort=low");

    const { rerender } = render(
      <DemoProvider>
        <ShopView />
      </DemoProvider>,
    );

    const titlesLow = screen
      .getAllByRole("heading", { level: 3 })
      .filter((el) => el.closest(".product-card"))
      .map((el) => el.textContent);

    // Tomato is Rs. 90 (cheapest Fruits & Vegetables item)
    expect(titlesLow[0]).toMatch(/Tomatoes/i);

    // Select Price: High to Low
    fireEvent.click(screen.getByRole("button", { name: /Sort products/i }));
    fireEvent.click(screen.getByRole("option", { name: "Price: High to Low" }));

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(mockPush).toHaveBeenCalledWith("/shop?category=Fruits+%26+Vegetables&sort=high");

    currentSearchParams = new URLSearchParams("category=Fruits+%26+Vegetables&sort=high");
    rerender(
      <DemoProvider>
        <ShopView />
      </DemoProvider>,
    );

    const titlesHigh = screen
      .getAllByRole("heading", { level: 3 })
      .filter((el) => el.closest(".product-card"))
      .map((el) => el.textContent);

    // Avocado is Rs. 320 (most expensive Fruits & Vegetables item)
    expect(titlesHigh[0]).toMatch(/Avocado/i);

    jest.useRealTimers();
  });
});

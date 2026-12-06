"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SortOption {
  value: string;
  label: string;
}

export const SORT_OPTIONS: readonly SortOption[] = [
  { value: "featured", label: "Featured" },
  { value: "low", label: "Price: Low to High" },
  { value: "high", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "new", label: "Newest Arrivals" },
];

export function SortDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const currentOption: SortOption =
    SORT_OPTIONS.find((option) => option.value === value) ?? {
      value: "featured",
      label: "Featured",
    };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    setOpen(false);
    if (nextValue !== value) {
      onChange(nextValue);
    }
  };

  return (
    <div className="sort-dropdown" ref={rootRef} data-open={open ? "true" : "false"}>
      <button
        ref={triggerRef}
        type="button"
        className="sort-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`Sort products, current: ${currentOption.label}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="sort-trigger-value">
          {currentOption.value === "featured" ? "Sort: Featured" : currentOption.label}
        </span>
        <ChevronDown size={14} className="sort-chevron" aria-hidden="true" />
      </button>

      <div
        id={listboxId}
        className="sort-menu"
        role="listbox"
        aria-label="Sort products"
        data-open={open ? "true" : "false"}
        aria-hidden={!open}
      >
        <div className="sort-options">
          {SORT_OPTIONS.map((option) => {
            const selected = option.value === currentOption.value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={open ? 0 : -1}
                className={`sort-option ${selected ? "is-selected" : ""}`}
                onClick={() => handleSelect(option.value)}
              >
                <span>{option.label}</span>
                {selected && (
                  <Check size={14} className="sort-option-check" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

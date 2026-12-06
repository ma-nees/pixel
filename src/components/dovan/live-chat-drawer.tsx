"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Headset,
  ImagePlus,
  LifeBuoy,
  Loader2,
  RotateCcw,
  Search,
  Send,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { productImages } from "@/components/dovan/images";
import { money, type DemoOrder, type Product } from "@/lib/dovan/catalog";

export type ChatAttachment = {
  id: string;
  name: string;
  url: string;
};

export type ChatMessage = {
  id: number;
  sender: "support" | "user";
  text: string;
  time: string;
  images?: ChatAttachment[];
};

const QUICK_TOPICS = ["Track my order", "Delivery issue", "Missing item", "Refund status"];

export function RightSupportPanel({
  ariaLabel,
  onClose,
  children,
}: {
  ariaLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.aside
      key="right-support-push-column"
      aria-label={ariaLabel}
      initial={{ width: 0, opacity: 0, marginLeft: 0 }}
      animate={{
        width: "var(--chat-panel-width, 380px)",
        opacity: 1,
        marginLeft: "var(--chat-panel-gap, 24px)",
      }}
      exit={{ width: 0, opacity: 0, marginLeft: 0 }}
      transition={transition}
      className="live-chat-column"
    >
      <motion.div
        initial={{ x: 32, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 32, opacity: 0 }}
        transition={transition}
        className="live-chat-surface"
      >
        {children}
      </motion.div>
    </motion.aside>
  );
}

type LiveChatContentProps = {
  messages: ChatMessage[];
  typing: boolean;
  onClose: () => void;
  onSend: (text: string, images?: ChatAttachment[]) => void;
};

export function LiveChatContent({
  messages,
  typing,
  onClose,
  onSend,
}: LiveChatContentProps) {
  const [input, setInput] = useState("");
  const [pendingImages, setPendingImages] = useState<ChatAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState("");
  const prefersReducedMotion = useReducedMotion();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 200);
    return () => window.clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [messages, typing, prefersReducedMotion]);

  const readImageFiles = (files: FileList | File[]) => {
    setAttachmentError("");
    const incoming = Array.from(files);
    const remainingSlots = 4 - pendingImages.length;
    if (remainingSlots <= 0) {
      setAttachmentError("You can attach up to 4 images per message.");
      return;
    }

    const validFiles = incoming.slice(0, remainingSlots).filter((file) => {
      if (!file.type.startsWith("image/")) {
        setAttachmentError("Only image files (PNG, JPG, WebP, GIF) are supported.");
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        setAttachmentError("Each image must be 5 MB or smaller.");
        return false;
      }
      return true;
    });

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPendingImages((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name,
              url: reader.result as string,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const submitMessage = () => {
    const trimmed = input.trim();
    if (!trimmed && pendingImages.length === 0) return;
    onSend(trimmed, pendingImages.length > 0 ? pendingImages : undefined);
    setInput("");
    setPendingImages([]);
    setAttachmentError("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleTextareaChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(event.target.value);
    const el = event.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  };

  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const handleTextareaPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = event.clipboardData?.items;
    if (!items) return;
    const imageFiles: File[] = [];
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) imageFiles.push(file);
      }
    }
    if (imageFiles.length > 0) {
      event.preventDefault();
      readImageFiles(imageFiles);
    }
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 pb-3.5 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1 -ml-1 rounded text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            aria-label="Back to support"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="relative w-8 h-8 rounded-full bg-secondary text-primary grid place-items-center shrink-0">
            <Headset size={16} />
            <span
              className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-primary ring-2 ring-background"
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground truncate">Customer Support</h2>
            <p className="text-[11px] text-muted-foreground truncate">
              Online · Typically replies shortly · Demo session
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
          aria-label="Close support chat"
          title="Close"
        >
          <X size={15} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto py-4 pr-1 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === "user";
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                  isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                {msg.images && msg.images.length > 0 && (
                  <div
                    className={`grid gap-1.5 ${
                      msg.images.length > 1 ? "grid-cols-2" : "grid-cols-1"
                    } ${msg.text ? "mb-2" : ""}`}
                  >
                    {msg.images.map((img) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt={img.name}
                        className="w-full max-h-44 rounded object-cover border border-black/10"
                      />
                    ))}
                  </div>
                )}
                {msg.text}
              </div>
              <span className="text-[10px] text-muted-foreground mt-1">{msg.time}</span>
            </div>
          );
        })}

        {typing && (
          <div className="flex items-start">
            <div className="bg-muted text-muted-foreground rounded-lg px-3.5 py-2 text-xs">
              Customer Support is typing...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-border pt-3 pb-2 shrink-0">
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => onSend(topic)}
              className="text-[11px] px-2.5 py-1 rounded-md border border-border bg-background text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              {topic}
            </button>
          ))}
        </div>

        {pendingImages.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2.5">
            {pendingImages.map((img) => (
              <div
                key={img.id}
                className="relative w-14 h-14 rounded-md border border-border overflow-hidden bg-muted shrink-0"
              >
                <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    setPendingImages((prev) => prev.filter((item) => item.id !== img.id))
                  }
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-foreground/80 text-background grid place-items-center cursor-pointer"
                  aria-label={`Remove ${img.name}`}
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}

        {attachmentError && (
          <p className="text-[11px] text-destructive mb-2" role="alert">
            {attachmentError}
          </p>
        )}

        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitMessage();
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                readImageFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-[38px] w-[38px] shrink-0 rounded-md border border-border bg-background text-muted-foreground hover:text-primary hover:border-primary grid place-items-center transition-colors cursor-pointer"
            aria-label="Attach image"
            title="Attach image"
          >
            <ImagePlus size={16} />
          </button>
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleTextareaKeyDown}
            onPaste={handleTextareaPaste}
            placeholder="Write a message... (Shift+Enter for new line)"
            aria-label="Live chat message"
            className="flex-1 min-h-[38px] max-h-24 resize-none rounded-md border border-border bg-background px-3 py-2 text-xs focus:border-primary focus:outline-none"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() && pendingImages.length === 0}
            aria-label="Send message"
            className="shrink-0 h-[38px] w-[38px]"
          >
            <Send size={15} />
          </Button>
        </form>
      </div>
    </>
  );
}

export type TicketDraft = {
  subject: string;
  relatedOrder: string;
  message: string;
};

type NewTicketContentProps = {
  draft: TicketDraft;
  orders: DemoOrder[];
  onChangeDraft: (next: TicketDraft) => void;
  onClose: () => void;
  onSubmitTicket: (draft: TicketDraft) => Promise<void> | void;
};

export function NewTicketContent({
  draft,
  orders,
  onChangeDraft,
  onClose,
  onSubmitTicket,
}: NewTicketContentProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ subject?: string; message?: string; form?: string }>({});
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderQuery, setOrderQuery] = useState("");
  const subjectRef = useRef<HTMLInputElement>(null);
  const orderBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      subjectRef.current?.focus();
    }, 200);
    return () => window.clearTimeout(focusTimer);
  }, []);

  useEffect(() => {
    if (!orderOpen) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (orderBoxRef.current && !orderBoxRef.current.contains(event.target as Node)) {
        setOrderOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [orderOpen]);

  const orderOptions = useMemo(() => {
    const base = [
      { value: "General question", label: "General question", meta: "No specific order" },
      ...orders.map((o) => ({
        value: o.id,
        label: o.id,
        meta: `${o.date} · ${o.status}`,
      })),
    ];
    const q = orderQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (opt) => opt.label.toLowerCase().includes(q) || opt.meta.toLowerCase().includes(q),
    );
  }, [orders, orderQuery]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: { subject?: string; message?: string } = {};
    if (draft.subject.trim().length < 5) {
      nextErrors.subject = "Please enter a subject (at least 5 characters).";
    }
    if (draft.message.trim().length < 10) {
      nextErrors.message = "Please enter a message (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmitTicket({
        subject: draft.subject.trim(),
        relatedOrder: draft.relatedOrder || "General question",
        message: draft.message.trim(),
      });
    } catch {
      setErrors({ form: "Unable to create ticket right now. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="flex items-start justify-between gap-3 pb-3.5 border-b border-border shrink-0">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1 -ml-1 mt-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            aria-label="Back to support"
          >
            <ArrowLeft size={18} />
          </button>
          <span className="w-8 h-8 rounded-full bg-secondary text-primary grid place-items-center shrink-0 mt-0.5">
            <LifeBuoy size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-foreground">How can we help?</h2>
            <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
              Create a support ticket and our team will follow up.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
          aria-label="Close new ticket panel"
          title="Close"
        >
          <X size={15} />
        </button>
      </header>

      <form className="flex-1 flex flex-col overflow-y-auto py-4 pr-0.5" noValidate onSubmit={handleSubmit}>
        <div className="space-y-4 flex-1">
          <label className="form-field">
            <span className="text-xs font-medium text-foreground">
              Subject<span className="text-destructive ml-0.5">*</span>
            </span>
            <input
              ref={subjectRef}
              value={draft.subject}
              onChange={(e) => {
                onChangeDraft({ ...draft, subject: e.target.value });
                if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              placeholder="A short description"
              aria-invalid={Boolean(errors.subject)}
            />
            {errors.subject && (
              <span className="text-[11px] text-destructive font-normal">{errors.subject}</span>
            )}
          </label>

          {/* Searchable Related Order Dropdown */}
          <div className="form-field relative" ref={orderBoxRef}>
            <span className="text-xs font-medium text-foreground">
              Related order <span className="text-muted-foreground font-normal">(optional)</span>
            </span>
            <button
              type="button"
              role="combobox"
              aria-expanded={orderOpen}
              onClick={() => {
                setOrderQuery("");
                setOrderOpen((prev) => !prev);
              }}
              className={`address-select-trigger ${orderOpen ? "is-open" : ""}`}
            >
              <span className="truncate text-foreground">
                {draft.relatedOrder || "General question"}
              </span>
              <ChevronDown
                size={15}
                className={`shrink-0 text-muted-foreground transition-transform duration-200 ${
                  orderOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>

            {orderOpen && (
              <div className="address-dropdown-panel mt-1 w-full">
                <div className="address-dropdown-search">
                  <Search size={13} className="text-muted-foreground shrink-0" />
                  <input
                    type="text"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Search order ID..."
                    aria-label="Search related order"
                    autoFocus
                  />
                </div>
                <div className="address-dropdown-list">
                  {orderOptions.map((opt) => {
                    const selected = (draft.relatedOrder || "General question") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onChangeDraft({ ...draft, relatedOrder: opt.value });
                          setOrderOpen(false);
                        }}
                        className={`address-dropdown-option ${selected ? "is-selected" : ""}`}
                      >
                        <span className="min-w-0 truncate">
                          <span className="font-medium">{opt.label}</span>
                          <span className="text-[11px] text-muted-foreground ml-2">{opt.meta}</span>
                        </span>
                        {selected && <Check size={14} className="text-primary shrink-0" />}
                      </button>
                    );
                  })}
                  {orderOptions.length === 0 && (
                    <div className="px-3 py-3 text-center text-xs text-muted-foreground">
                      No matching orders
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <label className="form-field">
            <span className="text-xs font-medium text-foreground">
              Message<span className="text-destructive ml-0.5">*</span>
            </span>
            <textarea
              rows={5}
              value={draft.message}
              onChange={(e) => {
                onChangeDraft({ ...draft, message: e.target.value });
                if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              placeholder="Tell us a little more..."
              aria-invalid={Boolean(errors.message)}
            />
            {errors.message && (
              <span className="text-[11px] text-destructive font-normal">{errors.message}</span>
            )}
          </label>

          {errors.form && (
            <p className="text-xs text-destructive" role="alert">
              {errors.form}
            </p>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-border shrink-0">
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Message
                <ArrowRight size={15} />
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}

export function getOrderStatusStyle(status: string) {
  const lower = status.toLowerCase();
  if (lower === "delivered") {
    return { dot: "bg-primary", text: "text-primary", label: "Delivered" };
  }
  if (lower === "shipped") {
    return { dot: "bg-blue-500", text: "text-blue-700", label: "Shipped" };
  }
  if (lower === "cancelled") {
    return { dot: "bg-destructive", text: "text-destructive", label: "Cancelled" };
  }
  return {
    dot: "bg-amber-500",
    text: "text-amber-700",
    label: lower === "preparing" ? "Processing" : status,
  };
}

type OrderDetailContentProps = {
  order: DemoOrder;
  products: Product[];
  onClose: () => void;
  onReorder: (order: DemoOrder) => void;
  onDownloadReceipt: (order: DemoOrder) => void;
};

export function OrderDetailContent({
  order,
  products,
  onClose,
  onReorder,
  onDownloadReceipt,
}: OrderDetailContentProps) {
  const statusInfo = getOrderStatusStyle(order.status);
  const lowerStatus = order.status.toLowerCase();
  const isCancelled = lowerStatus === "cancelled";
  const currentStep =
    lowerStatus === "delivered"
      ? 3
      : lowerStatus === "shipped"
        ? 2
        : lowerStatus === "processing" || lowerStatus === "preparing"
          ? 1
          : 0;

  return (
    <>
      <header className="flex items-start justify-between gap-3 pb-3.5 border-b border-border shrink-0">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1 -ml-1 mt-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
            aria-label="Back to orders"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-foreground">{order.id}</h2>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${statusInfo.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                {statusInfo.label}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {order.date} · {order.items.length} {order.items.length === 1 ? "item" : "items"} ·{" "}
              {order.payment}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
          aria-label="Close order details"
          title="Close"
        >
          <X size={15} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto py-4 pr-0.5 space-y-5">
        {/* Tracking Progress */}
        {isCancelled ? (
          <div className="py-2.5 border-b border-border text-xs text-destructive">
            This order was cancelled. Any eligible refund is processed to your original payment method.
          </div>
        ) : (
          <div className="space-y-2 pb-4 border-b border-border">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Order tracking
            </p>
            <div className="flex items-center gap-1.5 text-[11px]">
              {["Confirmed", "Processing", "Shipped", "Delivered"].map((step, i) => {
                const done = i <= currentStep;
                return (
                  <div key={step} className="flex items-center gap-1.5 flex-1 min-w-0">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        done ? "bg-primary" : "bg-border"
                      }`}
                    />
                    <span
                      className={`truncate ${
                        done ? "font-semibold text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step}
                    </span>
                    {i < 3 && (
                      <span
                        className={`h-px flex-1 ${i < currentStep ? "bg-primary" : "bg-border"}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order Items */}
        <div className="divide-y divide-border">
          {order.items.map((item) => {
            const p = products.find((x) => x.id === item.id);
            return p ? (
              <div key={item.id} className="flex gap-3 items-center py-2.5">
                <img
                  src={productImages[p.image]}
                  alt={p.name}
                  width={40}
                  height={40}
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {p.unit} × {item.quantity}
                  </p>
                </div>
                <strong className="text-xs font-semibold text-foreground shrink-0">
                  {money(p.price * item.quantity)}
                </strong>
              </div>
            ) : null;
          })}
        </div>

        {/* Delivery & Payment Details */}
        <dl className="space-y-2 pt-3 border-t border-border text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground shrink-0">Delivery address</dt>
            <dd className="font-medium text-foreground text-right">{order.address}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground shrink-0">Payment method</dt>
            <dd className="font-medium text-foreground text-right">{order.payment}</dd>
          </div>
          <div className="flex justify-between gap-3 pt-2.5 border-t border-border text-sm font-bold text-foreground">
            <dt>Total</dt>
            <dd>{money(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="pt-3 mt-auto border-t border-border flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onReorder(order)}
        >
          <RotateCcw size={13} />
          Reorder
        </Button>
        <Button type="button" size="sm" className="flex-1" onClick={() => onDownloadReceipt(order)}>
          <Download size={13} />
          Receipt
        </Button>
      </div>
    </>
  );
}

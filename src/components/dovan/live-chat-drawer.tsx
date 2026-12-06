"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Headset, ImagePlus, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";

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

type LiveChatPanelProps = {
  messages: ChatMessage[];
  typing: boolean;
  onClose: () => void;
  onSend: (text: string, images?: ChatAttachment[]) => void;
};

const QUICK_TOPICS = ["Track my order", "Delivery issue", "Missing item", "Refund status"];

export function LiveChatPanel({
  messages,
  typing,
  onClose,
  onSend,
}: LiveChatPanelProps) {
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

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

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.aside
      key="live-chat-push-column"
      aria-label="Customer Support"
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
        {/* Flat Section Header */}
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

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              aria-label="Close support chat"
              title="Close"
            >
              <X size={15} />
            </button>
          </div>
        </header>

        {/* Open Conversation Area */}
        <div className="flex-1 overflow-y-auto py-4 pr-1 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                    isUser
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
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

        {/* Quick Actions + Flat Bottom Composer */}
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
      </motion.div>
    </motion.aside>
  );
}

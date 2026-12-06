"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";

export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, setProfile, isLoggedIn, setIsLoggedIn } = useDemo();

  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const nextPath = searchParams.get("next");
  const redirectTarget =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/account/profile";

  const completeSignIn = (nextEmail?: string) => {
    setError(null);
    setSubmitting(true);

    const reducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finalize = () => {
      const trimmed = (nextEmail ?? email).trim();
      if (trimmed && trimmed !== profile.email) {
        setProfile((prev) => ({ ...prev, email: trimmed }));
      }
      setIsLoggedIn(true);
      setSubmitting(false);
      toast.success(`Welcome back, ${profile.name.split(" ")[0] || "there"}`);
      router.push(redirectTarget);
    };

    if (reducedMotion) {
      finalize();
    } else {
      timerRef.current = window.setTimeout(finalize, 260);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    completeSignIn(email);
  };

  if (isLoggedIn) {
    return (
      <main className="login-page">
        <div className="container-dovan">
          <div className="login-signed-in">
            <span className="login-signed-in-avatar">
              {profile.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? "")
                .join("") || "DV"}
            </span>
            <h1 className="text-xl font-bold text-foreground mt-4">You&apos;re signed in</h1>
            <p className="text-xs text-muted-foreground mt-1.5">
              Signed in as <strong className="text-foreground">{profile.name}</strong> (
              {profile.email})
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
              <Button asChild className="flex-1">
                <Link href="/account/profile">
                  Go to My profile
                  <ArrowRight size={15} />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="flex-1 shadow-none"
                onClick={() => {
                  setIsLoggedIn(false);
                  toast.success("You have been logged out");
                }}
              >
                Log out
              </Button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <div className="container-dovan">
        <div className="login-split">
          {/* Login Form */}
          <section className="login-form-panel" aria-labelledby="login-heading">
            <div className="login-mobile-brand">
              <Brand />
              <p className="text-xs text-muted-foreground mt-2">
                Fresh groceries, just a sign in away.
              </p>
            </div>

            <div className="login-form-inner">
              <div className="mb-6">
                <h1 id="login-heading" className="login-heading">
                  Welcome back
                </h1>
                <p className="login-subtitle">
                  Sign in to your Dovan account to continue shopping.
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
                >
                  {error}
                </p>
              )}

              <form onSubmit={handleSubmit} className="login-form">
                <label className="login-field">
                  <span className="login-field-label">Email address</span>
                  <div className="login-input-wrap">
                    <Mail size={16} className="login-input-icon" aria-hidden="true" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="you@example.com"
                    />
                  </div>
                </label>

                <label className="login-field">
                  <span className="login-field-label">Password</span>
                  <div className="login-input-wrap">
                    <Lock size={16} className="login-input-icon" aria-hidden="true" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={4}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter your password"
                      className="has-trailing-action"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="login-password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <div className="login-options-row">
                  <label className="login-remember">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="login-forgot"
                    onClick={() =>
                      toast.info(
                        "Demo storefront: use any 4+ character password or the demo account button below.",
                      )
                    }
                  >
                    Forgot password?
                  </button>
                </div>

                <Button
                  type="submit"
                  className="login-submit-btn w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={15} />
                    </>
                  )}
                </Button>
              </form>

              <div className="login-divider">
                <span>or</span>
              </div>

              <Button
                type="button"
                variant="outline"
                className="login-demo-btn w-full shadow-none"
                disabled={submitting}
                onClick={() => completeSignIn(profile.email)}
              >
                Continue with demo account ({profile.name.split(" ")[0]})
              </Button>

              <p className="login-disclaimer">
                Demo storefront — no real authentication is required.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

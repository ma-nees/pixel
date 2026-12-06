import { Suspense } from "react";
import { LoginView } from "@/components/dovan/login-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata = pageMetadata(
  "Sign in",
  "Sign in to your Dovan account to manage orders, saved addresses, and favorites.",
);

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-dovan py-16 text-xs text-muted-foreground">Loading...</div>}>
      <LoginView />
    </Suspense>
  );
}

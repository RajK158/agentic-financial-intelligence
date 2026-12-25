import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import AuthPageShell, { AuthLoading } from "@/components/auth/auth-page-shell";

export default function SignInPage() {
  return (
    <AuthPageShell
      title="Your financial picture"
      highlight="starts here."
      description="Welcome back. Sign in to continue to your AFIP account."
    >
      <Suspense fallback={<AuthLoading label="Loading secure sign-in…" />}>
        <SignIn
          path="/sign-in"
          routing="path"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
        />
      </Suspense>
    </AuthPageShell>
  );
}

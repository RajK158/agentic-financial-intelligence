import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import AuthPageShell, { AuthLoading } from "@/components/auth/auth-page-shell";

export default function SignUpPage() {
  return (
    <AuthPageShell
      title="Make space for"
      highlight="more clarity."
      description="Create your AFIP account to continue. It only takes a few moments."
    >
      <Suspense fallback={<AuthLoading label="Loading secure sign-up…" />}>
        <SignUp
          path="/sign-up"
          routing="path"
          signInUrl="/sign-in"
          forceRedirectUrl="/dashboard"
        />
      </Suspense>
    </AuthPageShell>
  );
}

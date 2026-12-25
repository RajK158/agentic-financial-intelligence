import type { ReactNode } from "react";
import Link from "next/link";
import Mark from "@/components/mark";

export default function AuthPageShell({
  children,
  description,
  highlight,
  title,
}: {
  children: ReactNode;
  description: string;
  highlight: string;
  title: string;
}) {
  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Mark href="/" />
        <Link className="auth-home-link" href="/">
          Return to AFIP <span aria-hidden="true">↗</span>
        </Link>
      </header>

      <div className="auth-layout">
        <section className="auth-intro" aria-labelledby="auth-intro-title">
          <p className="auth-eyebrow"><span /> PRIVATE ACCOUNT ACCESS</p>
          <h1 id="auth-intro-title">
            {title} <em>{highlight}</em>
          </h1>
          <p className="auth-description">{description}</p>
          <div className="auth-assurance">
            <span className="auth-assurance-mark" aria-hidden="true">✓</span>
            <p>
              <strong>Your account, just a few steps away.</strong>
              <span>Continue with your email or Google account.</span>
            </p>
          </div>
        </section>

        <section className="auth-form-column" aria-label="Account access">
          <div className="auth-panel-topline">
            <span>AFIP ACCOUNT</span>
            <span><i /> PRIVATE ACCESS</span>
          </div>
          {children}
        </section>
      </div>

      <footer className="auth-footer">
        <span>AFIP · ACCOUNT ACCESS</span>
        <span>A clearer view of your financial picture</span>
      </footer>
    </main>
  );
}

export function AuthLoading({ label }: { label: string }) {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <span className="auth-loading-mark" aria-hidden="true" />
      {label}
    </div>
  );
}

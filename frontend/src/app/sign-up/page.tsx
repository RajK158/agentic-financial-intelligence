import Link from "next/link";

export default function SignUpPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f0] px-6 py-20 text-[#171817]">
      <section className="mx-auto max-w-xl border border-[#dcded8] bg-[#fbfbf8] p-8 sm:p-12">
        <Link className="text-sm font-semibold text-[#244fdb]" href="/">AFIP</Link>
        <h1 className="mt-8 text-3xl font-medium tracking-tight">Get started</h1>
        <p className="mt-4 text-sm leading-6 text-[#696c65]">Account creation is not available yet. AFIP is a prototype and sign-up will be added in a future release.</p>
        <Link className="mt-8 inline-block text-sm font-semibold text-[#244fdb]" href="/">Return to AFIP</Link>
      </section>
    </main>
  );
}

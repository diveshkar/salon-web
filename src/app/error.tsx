'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap grid min-h-screen content-center justify-items-start gap-4">
      <h1 className="h2">Something went wrong</h1>
      <p className="text-cream/70">Please try again, or call the salon.</p>
      <button type="button" className="btn-gold" onClick={reset}>Try again</button>
    </main>
  );
}

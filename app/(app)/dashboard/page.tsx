"use client";

import { useEffect, useState } from "react";

type Portfolio = {
  id: string;
  title: string;
  slug: string;
  createdAt: string;
};

export default function DashboardPage() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/portfolios", { credentials: "include" });
    const data = await res.json();
    setPortfolios(data.portfolios ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createPortfolio(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const res = await fetch("/api/portfolios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, slug }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Failed to create");
      return;
    }

    setTitle("");
    setSlug("");
    load();
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl space-y-8">
        <h1 className="text-3xl font-semibold">Dashboard</h1>

        <section className="rounded-xl border p-4">
          <h2 className="text-xl font-medium mb-3">Create a portfolio</h2>

          <form onSubmit={createPortfolio} className="space-y-3">
            <input
              className="w-full rounded-md border border-white/20 bg-transparent p-3 outline-none"
              placeholder="Portfolio title (e.g., Shruti's Portfolio)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              className="w-full rounded-md border border-white/20 bg-transparent p-3 outline-none"
              placeholder="Slug (e.g., shruti)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button className="rounded-md bg-white text-black px-4 py-2 font-medium">
              Create
            </button>
          </form>
        </section>

        <section className="rounded-xl border p-4">
          <h2 className="text-xl font-medium mb-3">Your portfolios</h2>
          {portfolios.length === 0 ? (
            <p className="text-white/70">No portfolios yet.</p>
          ) : (
            <ul className="space-y-2">
              {portfolios.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-md border border-white/10 p-3">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-sm text-white/60">/{p.slug}</div>
                  </div>
                  <div className="flex gap-4">
                    <a className="underline" href={`/dashboard/portfolios/${p.id}`}>
                      Manage
                    </a>
                    <a className="underline" href={`/p/${p.slug}`} target="_blank">
                      View
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Portfolio = {
  id: string;
  title: string;
  slug: string;
};

export default function ManagePortfolioPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    // reuse list endpoint and find it (simple for now)
    const res = await fetch("/api/portfolios", { credentials: "include" });
    const data = await res.json();
    const p = (data.portfolios ?? []).find((x: Portfolio) => x.id === id);
    if (!p) return;
    setPortfolio(p);
    setTitle(p.title);
    setSlug(p.slug);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    setMsg(null);
    const res = await fetch(`/api/portfolios/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, slug }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setMsg(data.error ?? "Failed to save");
      return;
    }

    setMsg("Saved ✅");
    await load();
  }

  async function remove() {
    if (!confirm("Delete this portfolio? This cannot be undone.")) return;

    const res = await fetch(`/api/portfolios/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (res.ok) router.push("/dashboard");
  }

  if (!portfolio) {
    return (
      <main className="min-h-screen p-8">
        <p className="text-white/70">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl space-y-6">
        <h1 className="text-3xl font-semibold">Manage Portfolio</h1>

        <div className="rounded-xl border p-4 space-y-3">
          <div className="text-sm text-white/60">ID: {portfolio.id}</div>

          <input
            className="w-full rounded-md border border-white/20 bg-transparent p-3 outline-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
          />

          <input
            className="w-full rounded-md border border-white/20 bg-transparent p-3 outline-none"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="Slug"
          />

          {msg && <p className="text-sm text-white/80">{msg}</p>}

          <div className="flex gap-3">
            <button onClick={save} className="rounded-md bg-white text-black px-4 py-2 font-medium">
              Save
            </button>

            <button onClick={remove} className="rounded-md border border-red-500/60 text-red-400 px-4 py-2">
              Delete
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

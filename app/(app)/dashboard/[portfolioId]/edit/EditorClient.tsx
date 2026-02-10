"use client";

import { useEffect, useState } from "react";

type SectionItem = {
  id: string;
  title: string;
  content: string;
  order: number;
};

type Section = {
  id: string;
  name: string;
  order: number;
  items: SectionItem[];
};

export default function EditorClient({ portfolioId }: { portfolioId: string }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSectionName, setNewSectionName] = useState("");

  // ✅ Make load() available to both useEffect + createSection
  async function load() {
    setLoading(true);

    const res = await fetch(`/api/portfolios/${portfolioId}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Failed to load portfolio:", res.status, text);

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      setLoading(false);
      return;
    }

    const data = await res.json();
    setSections(data.sections ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioId]);

  async function createSection() {
    const name = newSectionName.trim();
    if (!name) return;

    const res = await fetch(`/api/portfolios/${portfolioId}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Create section failed:", res.status, text);
      return;
    }

    setNewSectionName("");
    await load(); // ✅ now works
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      {/* Add Section */}
      <div className="rounded-xl border border-white/10 p-6 space-y-3">
        <h2 className="text-xl font-medium">Add a section</h2>

        <div className="flex gap-2">
          <input
            value={newSectionName}
            onChange={(e) => setNewSectionName(e.target.value)}
            placeholder="Section name (e.g., About, Projects)"
            className="flex-1 rounded-lg border border-white/10 bg-transparent px-3 py-2 text-white outline-none"
          />
          <button
            onClick={createSection}
            className="rounded-lg bg-white px-4 py-2 text-black"
          >
            Add
          </button>
        </div>
      </div>

      {/* Sections List */}
      {sections.map((section) => (
        <div key={section.id} className="rounded-xl border border-white/10 p-6">
          <h2 className="text-xl font-semibold">{section.name}</h2>

          <div className="mt-4 space-y-2">
            {section.items.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 p-3"
              >
                <div className="font-medium">{item.title}</div>
                <div className="text-white/70 text-sm whitespace-pre-wrap">
                  {item.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

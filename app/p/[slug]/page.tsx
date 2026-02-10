import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const portfolio = await prisma.portfolio.findUnique({
    where: { slug },
    include: {
      user: true,
      sections: {
        orderBy: { order: "asc" },
        include: {
          items: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!portfolio) return notFound();

  return (
    <main className="min-h-screen p-10">
      <div className="max-w-3xl space-y-8">
        <header className="space-y-2">
          <h1 className="text-4xl font-semibold">{portfolio.title}</h1>
          <p className="text-white/70">
            by <span className="text-white">{portfolio.user.username}</span>
          </p>
        </header>

        {/* ✅ Render Sections + Items (dynamic from DB) */}
        {portfolio.sections.length > 0 ? (
          <div className="space-y-8">
            {portfolio.sections.map((section) => (
              <section
                key={section.id}
                className="rounded-xl border border-white/10 p-6 space-y-4"
              >
                <h2 className="text-2xl font-semibold">{section.name}</h2>

                {section.items.length > 0 ? (
                  <div className="space-y-3">
                    {section.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-white/10 p-4"
                      >
                        <h3 className="text-lg font-medium">{item.title}</h3>
                        <p className="text-white/75 whitespace-pre-wrap">
                          {item.content}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/60">No items yet.</p>
                )}
              </section>
            ))}
          </div>
        ) : (
          <p className="text-white/60">No sections yet.</p>
        )}

        {/* Keeping your "Coming next" section */}
        <section className="rounded-xl border border-white/10 p-6 space-y-3">
          <h2 className="text-xl font-medium">Coming next</h2>
          <ul className="list-disc pl-5 text-white/70 space-y-1">
            <li>About section</li>
            <li>Projects section</li>
            <li>Experience section</li>
            <li>Education + Skills</li>
            <li>Custom domain support</li>
          </ul>
        </section>

        <footer className="text-sm text-white/50">
          Public URL: <span className="text-white">/p/{portfolio.slug}</span>
        </footer>
      </div>
    </main>
  );
}

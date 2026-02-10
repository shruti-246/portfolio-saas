import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/requireUser";
import { notFound } from "next/navigation";
import Link from "next/link";
import EditorClient from "./EditorClient";

export default async function EditPortfolioPage({
  params,
}: {
  params: Promise<{ portfolioId: string }>;
}) {
  const { portfolioId } = await params;
  const user = await requireUser();

  const portfolio = await prisma.portfolio.findFirst({
    where: { id: portfolioId, userId: user.userId },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          items: { orderBy: { order: "asc" } },
        },
      },
    },
  });

  if (!portfolio) return notFound();

  return (
    <main className="min-h-screen p-10">
      <div className="max-w-4xl space-y-8">
        <header className="space-y-2">
          <p className="text-white/60">
            <Link className="underline" href="/dashboard">
              ← Back to dashboard
            </Link>
          </p>
          <h1 className="text-3xl font-semibold">Edit: {portfolio.title}</h1>
          <p className="text-white/60">
            Public URL:{" "}
            <Link className="underline" href={`/p/${portfolio.slug}`}>
              /p/{portfolio.slug}
            </Link>
          </p>
        </header>
        <EditorClient portfolioId={portfolio.id} />
        <section className="rounded-xl border border-white/10 p-6 space-y-4">
          <h2 className="text-xl font-semibold">Sections</h2>

          {portfolio.sections.length === 0 ? (
            <p className="text-white/60">No sections yet.</p>
          ) : (
            <div className="space-y-6">
              {portfolio.sections.map((section) => (
                <div
                  key={section.id}
                  className="rounded-xl border border-white/10 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{section.name}</h3>
                    <span className="text-white/50 text-sm">
                      order: {section.order}
                    </span>
                  </div>

                  {section.items.length === 0 ? (
                    <p className="text-white/60">No items yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {section.items.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-lg border border-white/10 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-medium">{item.title}</p>
                            <span className="text-white/50 text-sm">
                              order: {item.order}
                            </span>
                          </div>
                          <p className="text-white/70 whitespace-pre-wrap">
                            {item.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

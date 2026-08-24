import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — SLEEP ORTHO" },
      {
        name: "description",
        content: "Sleep science, care guides, and stories from SLEEP ORTHO — practical reading for better rest.",
      },
    ],
  }),
  component: Journal,
});

const ARTICLES = [
  {
    title: "How to choose a mattress firmness for your sleep position",
    category: "Buying Guide",
    copy: "Side sleepers generally do best on soft to medium mattresses that cushion the shoulders and hips, while back and stomach sleepers usually need medium-firm to firm support to keep the spine aligned. If you switch positions through the night, a medium hybrid is the safest middle ground.",
  },
  {
    title: "Why your first two weeks on a new mattress feel different",
    category: "Sleep Science",
    copy: "A new mattress changes the pressure points your body is used to, and muscles that compensated for an old, worn mattress take time to relax into better alignment. Most sleepers report the biggest improvement after 30 nights — which is exactly why our trial runs to 100.",
  },
  {
    title: "Mattress care: rotating, protecting, and cleaning",
    category: "Care Guide",
    copy: "Rotate your mattress head-to-foot every three months to even out wear, use a breathable protector from night one, and spot-clean spills immediately with a mild detergent and cold water — never soak a foam or latex core.",
  },
  {
    title: "Memory foam vs. hybrid vs. latex: what's the real difference",
    category: "Buying Guide",
    copy: "Memory foam contours closely and isolates motion well but sleeps warmer; hybrids combine coils with foam or latex comfort layers for more bounce and airflow; natural latex is buoyant, durable, and naturally cooler, at a higher price point.",
  },
  {
    title: "Setting up your bed base correctly",
    category: "Care Guide",
    copy: "Slats should be spaced no more than 7 cm apart, and a foundation should be flat and fully supportive edge to edge — an unsuitable base is one of the few things that can void warranty coverage, so it's worth checking before your mattress arrives.",
  },
];

function Journal() {
  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">The Journal</p>
          <h1 className="display-lg mt-4">Reading for Better Sleep</h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Practical guides on choosing, caring for, and getting the most out of your mattress.
          </p>
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto grid max-w-3xl gap-10">
          {ARTICLES.map((article) => (
            <article key={article.title} className="border-t border-border pt-8">
              <p className="eyebrow">{article.category}</p>
              <h2 className="font-display mt-3 text-2xl">{article.title}</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{article.copy}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

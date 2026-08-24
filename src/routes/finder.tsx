import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useProducts } from "@/hooks/useProducts";
import { type Product } from "@/data/products";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/finder")({
  head: () => ({
    meta: [
      { title: "Mattress Finder — SLEEP ORTHO" },
      {
        name: "description",
        content:
          "Answer seven short questions and we'll match you with the SLEEP ORTHO mattress built for how you sleep.",
      },
      { property: "og:title", content: "Mattress Finder — SLEEP ORTHO" },
      {
        property: "og:description",
        content: "Find your perfect mattress in under two minutes.",
      },
    ],
  }),
  component: FinderPage,
});

type Question = { id: string; prompt: string; options: string[] };

const QUESTIONS: Question[] = [
  {
    id: "position",
    prompt: "What position do you usually sleep in?",
    options: ["Side Sleeper", "Back Sleeper", "Stomach Sleeper", "Combination Sleeper"],
  },
  {
    id: "firmness",
    prompt: "What firmness do you prefer?",
    options: ["Soft", "Medium Soft", "Medium", "Medium Firm", "Firm"],
  },
  { id: "hot", prompt: "Do you sleep hot?", options: ["Yes, often", "Sometimes", "Rarely"] },
  { id: "share", prompt: "Do you share your bed?", options: ["Yes", "No"] },
  {
    id: "pressure",
    prompt: "Do you feel pressure around your shoulders or hips?",
    options: ["Yes, most nights", "Occasionally", "No"],
  },
  {
    id: "size",
    prompt: "What mattress size do you need?",
    options: ["Single", "Twin", "Full", "Queen", "King", "California King"],
  },
  {
    id: "budget",
    prompt: "What's your budget?",
    options: ["Under ₹25,000", "₹25,000–₹50,000", "₹50,000–₹75,000", "₹75,000+"],
  },
];

const BUDGET: Record<string, [number, number]> = {
  "Under ₹25,000": [0, 25000],
  "₹25,000–₹50,000": [25000, 50000],
  "₹50,000–₹75,000": [50000, 75000],
  "₹75,000+": [75000, Infinity],
};

function score(product: Product, answers: Record<string, string>) {
  let s = 0;
  const a = (k: string) => answers[k];
  if (a("position") && product.positions.includes(a("position")!)) s += 3;
  if (a("firmness") && product.firmnessOptions.includes(a("firmness") as never)) s += 3;
  if (a("hot") === "Yes, often" && product.features.includes("Cooling")) s += 2;
  if (a("share") === "Yes" && product.features.includes("Motion Isolation")) s += 2;
  if (a("pressure") === "Yes, most nights" && product.features.includes("Pressure Relief")) s += 2;
  if (a("size") && product.sizes.includes(a("size") as never)) s += 1;
  const budget = a("budget");
  const band = budget ? BUDGET[budget] : undefined;
  if (band && product.price >= band[0] && product.price <= band[1]) s += 3;
  return s + product.rating / 10;
}

function FinderPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const done = step >= QUESTIONS.length;
  const question = QUESTIONS[step];
  const { data } = useProducts({ take: 100 });

  const matches = [...(data?.products ?? [])]
    .sort((a, b) => score(b, answers) - score(a, answers))
    .slice(0, 3);

  return (
    <div className="shell section-y">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">Mattress Finder</p>
        <h1 className="display-lg mt-4">
          {done ? "Your matches" : "Not sure which mattress is right for you?"}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          {done
            ? "Based on how you sleep, these three are the closest fit."
            : "Answer a few simple questions and we'll help you find your perfect match."}
        </p>
      </div>

      {!done && question && (
        <div className="mx-auto mt-12 max-w-2xl">
          <div className="bg-secondary h-px w-full">
            <div
              className="bg-primary h-px transition-all duration-500"
              style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
            />
          </div>
          <p className="mt-4 text-xs tracking-[0.14em] text-muted-foreground uppercase">
            Question {step + 1} of {QUESTIONS.length}
          </p>

          <h2 className="font-display mt-6 text-3xl leading-snug">{question.prompt}</h2>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {question.options.map((option) => {
              const active = answers[question.id] === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [question.id]: option }));
                    setStep((s) => s + 1);
                  }}
                  className={cn(
                    "min-h-14 border px-5 text-left text-sm transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input hover:bg-secondary",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" strokeWidth={1.25} /> Back
            </button>
          )}
        </div>
      )}

      {done && (
        <>
          <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-3">
            {matches.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setStep(0);
              }}
              className="link-underline text-sm tracking-[0.14em] text-muted-foreground uppercase"
            >
              Start over
            </button>
          </div>
        </>
      )}
    </div>
  );
}

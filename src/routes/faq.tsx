import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQs — SLEEP ORTHO" },
      { name: "description", content: "Frequently asked questions about SLEEP ORTHO mattresses and services." },
    ],
  }),
  component: FAQ,
});

const FAQS = [
  {
    question: "What is the trial period?",
    answer:
      "We offer a 100-night trial on all mattresses. If you're not satisfied, we'll arrange a full refund or exchange.",
  },
  {
    question: "How long do SLEEP ORTHO mattresses last?",
    answer:
      "Our mattresses are backed by a 10-year warranty and typically last 7-10 years with proper care.",
  },
  {
    question: "Do you offer free shipping?",
    answer: "Yes, we offer free delivery on all mattresses within India.",
  },
  {
    question: "Can I return my mattress?",
    answer:
      "Within the 100-night trial period, you can return or exchange your mattress for free with no questions asked.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards, debit cards, and UPI payments through secure payment gateways.",
  },
  {
    question: "How do I care for my mattress?",
    answer:
      "Use a mattress protector, rotate your mattress every 3-6 months, and avoid jumping. Full care instructions come with your mattress.",
  },
];

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl">
          <h1 className="display-lg text-center">Frequently Asked Questions</h1>
          <p className="mt-6 text-center text-lg text-muted-foreground">
            Find answers to common questions about SLEEP ORTHO mattresses and services.
          </p>
        </div>
      </section>

      <section className="shell section-y">
        <div className="mx-auto max-w-2xl space-y-4">
          {FAQS.map((faq, index) => (
            <div key={index} className="rounded-lg border border-border">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="flex w-full items-center justify-between gap-4 p-6 hover:bg-secondary/50"
              >
                <h3 className="text-left font-display text-lg">{faq.question}</h3>
                <ChevronDown
                  className={`size-5 shrink-0 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openIndex === index && (
                <div className="border-t border-border px-6 py-4">
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

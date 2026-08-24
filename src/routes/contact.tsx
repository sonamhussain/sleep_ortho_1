import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — SLEEP ORTHO" },
      {
        name: "description",
        content:
          "Get in touch with SLEEP ORTHO. We're here to help with questions about our mattresses and sleep solutions.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to send message");
      }

      toast.success("Message sent successfully! We'll get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to send message";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="shell section-y">
        <div className="mx-auto max-w-2xl">
          <h1 className="display-lg text-center">Get in Touch</h1>
          <p className="mt-6 text-center text-lg text-muted-foreground">
            Have questions about SLEEP ORTHO? We'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="shell section-y grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="display-md mb-8">Contact Information</h2>

            <div className="space-y-8">
              <div className="flex gap-4">
                <Mail className="size-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-display text-lg">Email</h3>
                  <p className="mt-1 text-muted-foreground">
                    support@sleeportho.com
                  </p>
                  <p className="text-sm text-muted-foreground">
                    We typically respond within 24 hours
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Phone className="size-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-display text-lg">Phone</h3>
                  <p className="mt-1 text-muted-foreground">
                    +91 (800) SLEEP-ORTHO
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Mon-Fri, 9 AM - 6 PM IST
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <MapPin className="size-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-display text-lg">Address</h3>
                  <p className="mt-1 text-muted-foreground">
                    SLEEP ORTHO Headquarters
                    <br />
                    Bangalore, India
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-border bg-background p-6">
            <div>
              <label className="mb-2 block text-sm font-medium">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full rounded-lg border border-input px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full rounded-lg border border-input px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Subject *</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
                className="w-full rounded-lg border border-input px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Message *</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows={4}
                className="w-full rounded-lg border border-input px-4 py-2 outline-none focus:ring-2 focus:ring-primary"
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

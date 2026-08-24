import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Account — SLEEP ORTHO" },
      {
        name: "description",
        content: "Sign in to your SLEEP ORTHO account to track orders, trials and warranties.",
      },
      { property: "og:title", content: "Account — SLEEP ORTHO" },
      { property: "og:description", content: "Sign in to your SLEEP ORTHO account." },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "signin"
          ? { email, password }
          : { email, password, firstName: name.split(" ")[0], lastName: name.split(" ").slice(1).join(" ") };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      toast.success(mode === "signin" ? "Signed in" : "Account created");
      navigate({ to: "/" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="shell section-y">
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-center">SLEEP ORTHO</p>
        <h1 className="display-md mt-3 text-center">
          {mode === "signin" ? "Welcome back" : "Create an account"}
        </h1>
        <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div>
              <label htmlFor="name" className="eyebrow">
                Name
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="eyebrow">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="eyebrow">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 min-h-12 w-full border border-input bg-transparent px-4 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-primary text-primary-foreground min-h-12 w-full text-[0.72rem] tracking-[0.18em] uppercase transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {submitting ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "register" : "signin")}
          className="link-underline mx-auto mt-6 block text-sm text-muted-foreground"
        >
          {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}

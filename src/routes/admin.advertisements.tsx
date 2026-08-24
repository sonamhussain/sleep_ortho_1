import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2, Power } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/advertisements")({
  component: AdminAdvertisements,
});

interface Advertisement {
  id: string;
  title: string;
  subtitle: string | null;
  cta: string;
  ctaUrl: string;
  imageUrl: string;
  placement: string;
  isActive: boolean;
  displayOrder: number;
  startDate: string;
  endDate: string;
}

const PLACEMENTS = ["hero", "homepage", "product_listing", "promotional"];

function AdminAdvertisements() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["admin-advertisements"],
    queryFn: async () => {
      const res = await fetch("/api/advertisements?admin=true");
      if (!res.ok) throw new Error("Failed to load advertisements");
      return res.json() as Promise<{ advertisements: Advertisement[] }>;
    },
  });

  const toggle = async (ad: Advertisement) => {
    const res = await fetch(`/api/advertisements/${ad.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !ad.isActive }),
    });
    if (res.ok) {
      toast.success(ad.isActive ? "Advertisement disabled" : "Advertisement enabled");
      queryClient.invalidateQueries({ queryKey: ["admin-advertisements"] });
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this advertisement?")) return;
    const res = await fetch(`/api/advertisements/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Advertisement deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-advertisements"] });
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advertisements</h1>
          <p className="text-gray-600">Promotional banners across the storefront</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          <Plus className="size-4" /> New Advertisement
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(data?.advertisements ?? []).map((ad) => (
          <div key={ad.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="aspect-video bg-gray-100">
              <img src={ad.imageUrl} alt={ad.title} className="size-full object-cover" />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-gray-900">{ad.title}</p>
                  <p className="text-xs text-gray-500">{ad.placement}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${ad.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                >
                  {ad.isActive ? "Active" : "Off"}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => toggle(ad)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-600 hover:bg-gray-100"
                >
                  <Power className="size-3.5" /> Toggle
                </button>
                <button
                  onClick={() => remove(ad.id)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="size-3.5" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {(data?.advertisements ?? []).length === 0 && (
          <p className="col-span-full py-8 text-center text-gray-600">No advertisements yet.</p>
        )}
      </div>

      {showForm && (
        <AdForm
          onClose={() => setShowForm(false)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-advertisements"] })}
        />
      )}
    </div>
  );
}

function AdForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [cta, setCta] = useState("Shop Now");
  const [ctaUrl, setCtaUrl] = useState("/mattresses");
  const [imageUrl, setImageUrl] = useState("");
  const [placement, setPlacement] = useState(PLACEMENTS[0]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/advertisements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle: subtitle || undefined,
          cta,
          ctaUrl,
          imageUrl,
          placement,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create advertisement");
      toast.success("Advertisement created");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create advertisement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-2 text-lg font-bold">New Advertisement</h2>
        <input
          required
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
        />
        <input
          placeholder="Subtitle (optional)"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
        />
        <input
          required
          placeholder="Image URL (e.g. /hero/promo-banner.jpg)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            required
            placeholder="Button text"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
          <input
            required
            placeholder="Link (e.g. /mattresses)"
            value={ctaUrl}
            onChange={(e) => setCtaUrl(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
        </div>
        <select
          value={placement}
          onChange={(e) => setPlacement(e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
        >
          {PLACEMENTS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <input
            required
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
          <input
            required
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}

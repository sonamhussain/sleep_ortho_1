import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2, Power } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/discounts")({
  component: AdminDiscounts,
});

interface Discount {
  id: string;
  code: string;
  type: string;
  value: number;
  isActive: boolean;
  usageCount: number;
  usageLimit: number | null;
  startDate: string;
  endDate: string;
}

interface Offer {
  id: string;
  name: string;
  description: string;
  type: string;
  value: number;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

function AdminDiscounts() {
  const [tab, setTab] = useState<"discounts" | "offers">("discounts");
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: discountsData } = useQuery({
    queryKey: ["admin-discounts"],
    queryFn: async () => {
      const res = await fetch("/api/discounts");
      if (!res.ok) throw new Error("Failed to load discounts");
      return res.json() as Promise<{ discounts: Discount[] }>;
    },
  });

  const { data: offersData } = useQuery({
    queryKey: ["admin-offers"],
    queryFn: async () => {
      const res = await fetch("/api/offers?admin=true");
      if (!res.ok) throw new Error("Failed to load offers");
      return res.json() as Promise<{ offers: Offer[] }>;
    },
  });

  const toggleDiscount = async (d: Discount) => {
    const res = await fetch(`/api/discounts/${d.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !d.isActive }),
    });
    if (res.ok) {
      toast.success(d.isActive ? "Discount disabled" : "Discount enabled");
      queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
    }
  };

  const deleteDiscount = async (id: string) => {
    if (!confirm("Delete this discount code?")) return;
    const res = await fetch(`/api/discounts/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Discount deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-discounts"] });
    }
  };

  const toggleOffer = async (o: Offer) => {
    const res = await fetch(`/api/offers/${o.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !o.isActive }),
    });
    if (res.ok) {
      toast.success(o.isActive ? "Offer disabled" : "Offer enabled");
      queryClient.invalidateQueries({ queryKey: ["admin-offers"] });
    }
  };

  const deleteOffer = async (id: string) => {
    if (!confirm("Delete this offer?")) return;
    const res = await fetch(`/api/offers/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Offer deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-offers"] });
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Offers & Discounts</h1>
        <p className="text-gray-600">Manage discount codes and promotional offers</p>
      </div>

      <div className="mb-6 flex gap-1 border-b border-gray-200">
        {(["discounts", "offers"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium capitalize ${
              tab === t ? "border-gray-900 text-gray-900" : "border-transparent text-gray-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "discounts" ? (
        <div>
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowDiscountForm(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              <Plus className="size-4" /> New Discount Code
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Value</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Usage</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Window</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600"></th>
                </tr>
              </thead>
              <tbody>
                {(discountsData?.discounts ?? []).map((d) => (
                  <tr key={d.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono font-medium text-gray-900">{d.code}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {d.type === "percentage" ? `${d.value}%` : `₹${d.value / 100}`}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {d.usageCount}
                      {d.usageLimit ? ` / ${d.usageLimit}` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(d.startDate).toLocaleDateString()} –{" "}
                      {new Date(d.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${d.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                      >
                        {d.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => toggleDiscount(d)} title="Toggle">
                          <Power className="size-4 text-gray-500 hover:text-gray-900" />
                        </button>
                        <button onClick={() => deleteDiscount(d.id)} title="Delete">
                          <Trash2 className="size-4 text-red-500 hover:text-red-700" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(discountsData?.discounts ?? []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-600">
                      No discount codes yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {showDiscountForm && (
            <DiscountForm
              onClose={() => setShowDiscountForm(false)}
              onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-discounts"] })}
            />
          )}
        </div>
      ) : (
        <div>
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowOfferForm(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
            >
              <Plus className="size-4" /> New Offer
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Window</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600"></th>
                </tr>
              </thead>
              <tbody>
                {(offersData?.offers ?? []).map((o) => (
                  <tr key={o.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{o.name}</p>
                      <p className="text-xs text-gray-500">{o.description}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(o.startDate).toLocaleDateString()} –{" "}
                      {new Date(o.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${o.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                      >
                        {o.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => toggleOffer(o)} title="Toggle">
                          <Power className="size-4 text-gray-500 hover:text-gray-900" />
                        </button>
                        <button onClick={() => deleteOffer(o.id)} title="Delete">
                          <Trash2 className="size-4 text-red-500 hover:text-red-700" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(offersData?.offers ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-600">
                      No offers yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {showOfferForm && (
            <OfferForm
              onClose={() => setShowOfferForm(false)}
              onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-offers"] })}
            />
          )}
        </div>
      )}
    </div>
  );
}

function DiscountForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [code, setCode] = useState("");
  const [type, setType] = useState("percentage");
  const [value, setValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          type,
          value: type === "percentage" ? Number(value) : Math.round(Number(value) * 100),
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create discount");
      toast.success("Discount created");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create discount");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-bold">New Discount Code</h2>
        <div className="space-y-3">
          <input
            required
            placeholder="Code (e.g. WELCOME10)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          >
            <option value="percentage">Percentage off</option>
            <option value="fixed_amount">Fixed amount off (₹)</option>
          </select>
          <input
            required
            type="number"
            placeholder={type === "percentage" ? "Value (0-100)" : "Value (₹)"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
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
        </div>
        <div className="mt-6 flex gap-2">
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

function OfferForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [value, setValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          type: "order_discount",
          value: Math.round(Number(value) * 100),
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to create offer");
      toast.success("Offer created");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create offer");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-4 text-lg font-bold">New Offer</h2>
        <div className="space-y-3">
          <input
            required
            placeholder="Offer name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
          <textarea
            required
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
            rows={2}
          />
          <input
            required
            type="number"
            placeholder="Value (₹)"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
          />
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
        </div>
        <div className="mt-6 flex gap-2">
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

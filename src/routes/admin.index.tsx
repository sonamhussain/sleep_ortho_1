import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Package, ShoppingCart, Users, TrendingUp, Tag } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

interface Stats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  activeOffers: number;
  revenue: number;
  recentOrders: { id: string; customerName: string; total: number; orderStatus: string; createdAt: string }[];
  recentReviews: { id: string; customerName: string; rating: number; status: string; product: { name: string } }[];
  recentAuditLogs: { id: string; action: string; adminEmail: string; createdAt: string }[];
}

function formatINR(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    paise / 100
  );
}

function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin-stats");
      if (!res.ok) throw new Error("Failed to load dashboard stats");
      return res.json() as Promise<Stats>;
    },
  });

  const STATS = [
    { label: "Total Products", value: data?.totalProducts ?? "—", icon: Package, color: "bg-blue-50" },
    { label: "Active Products", value: data?.activeProducts ?? "—", icon: TrendingUp, color: "bg-green-50" },
    { label: "Total Orders", value: data?.totalOrders ?? "—", icon: ShoppingCart, color: "bg-purple-50" },
    { label: "Pending Orders", value: data?.pendingOrders ?? "—", icon: BarChart3, color: "bg-orange-50" },
    { label: "Customers", value: data?.totalCustomers ?? "—", icon: Users, color: "bg-pink-50" },
    { label: "Active Offers", value: data?.activeOffers ?? "—", icon: Tag, color: "bg-yellow-50" },
  ];

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600">
          {isLoading ? "Loading..." : `Revenue to date: ${formatINR(data?.revenue ?? 0)}`}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {STATS.map((stat) => (
          <div key={stat.label} className={`rounded-lg border border-gray-200 ${stat.color} p-6`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <stat.icon className="size-8 text-gray-400" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {(data?.recentOrders ?? []).length === 0 ? (
                  <tr>
                    <td className="py-4 text-center text-gray-500">No orders yet</td>
                  </tr>
                ) : (
                  data?.recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100">
                      <td className="py-3 text-gray-900">{order.customerName}</td>
                      <td className="py-3 font-semibold text-gray-900">{formatINR(order.total)}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Reviews */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Reviews</h2>
            <Link to="/admin/reviews" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <ul className="space-y-3 text-sm">
            {(data?.recentReviews ?? []).length === 0 ? (
              <li className="py-4 text-center text-gray-500">No reviews yet</li>
            ) : (
              data?.recentReviews.map((r) => (
                <li key={r.id} className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <p className="text-gray-900">
                      {r.customerName} · {r.product.name}
                    </p>
                    <p className="text-xs text-gray-500">{r.rating}★</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      r.status === "APPROVED"
                        ? "bg-green-100 text-green-800"
                        : r.status === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {r.status}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Recent Admin Activity */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Admin Activity</h2>
          <Link to="/admin/audit-logs" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        <ul className="space-y-2 text-sm">
          {(data?.recentAuditLogs ?? []).length === 0 ? (
            <li className="py-4 text-center text-gray-500">No activity yet</li>
          ) : (
            data?.recentAuditLogs.map((log) => (
              <li key={log.id} className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="font-mono text-xs text-gray-700">{log.action}</span>
                <span className="text-xs text-gray-500">
                  {log.adminEmail} · {new Date(log.createdAt).toLocaleString("en-IN")}
                </span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

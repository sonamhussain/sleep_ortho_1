import { createFileRoute, Outlet, Link, redirect, useNavigate, useRouterState } from "@tanstack/react-router";
import { BarChart3, Package, Tag, ShoppingCart, Star, ScrollText, Megaphone, Users, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { getAdminSession } from "@/fns/session.fn";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — SLEEP ORTHO" },
      {
        name: "description",
        content: "Master Admin Dashboard for SLEEP ORTHO management.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  // UX gate only — every admin API handler independently re-checks the
  // session (requireAdmin() in src/backend/auth-guard.ts) since this
  // beforeLoad protects the page, not the data.
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/admin/login") return;
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({ to: "/admin/login" });
    }
  },
  component: AdminLayout,
});

const ADMIN_NAV = [
  { label: "Dashboard", icon: BarChart3, to: "/admin" as const },
  { label: "Products", icon: Package, to: "/admin/products" as const },
  { label: "Offers & Discounts", icon: Tag, to: "/admin/discounts" as const },
  { label: "Orders", icon: ShoppingCart, to: "/admin/orders" as const },
  { label: "Reviews", icon: Star, to: "/admin/reviews" as const },
  { label: "Advertisements", icon: Megaphone, to: "/admin/advertisements" as const },
  { label: "Customers", icon: Users, to: "/admin/customers" as const },
  { label: "Audit Logs", icon: ScrollText, to: "/admin/audit-logs" as const },
];

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  // The login page renders standalone — no sidebar chrome around a form
  // the visitor hasn't authenticated for yet.
  if (pathname === "/admin/login") {
    return <Outlet />;
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    navigate({ to: "/admin/login" });
  };

  return (
    <div className="flex min-h-dvh bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 border-r border-gray-200 bg-white lg:block">
        <div className="p-6">
          <h1 className="text-2xl font-bold">SLEEP ORTHO</h1>
          <p className="text-sm text-gray-600">Admin Dashboard</p>
        </div>

        <nav className="space-y-1 px-4">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/admin" }}
              activeProps={{ className: "bg-gray-100 text-gray-900" }}
              className="group flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-6 left-4 w-56 px-2">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            <LogOut className="size-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200 bg-white lg:hidden">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-lg font-bold">SLEEP ORTHO Admin</h1>
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <button className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-gray-100">
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <div className="p-6">
                <h1 className="text-2xl font-bold">SLEEP ORTHO</h1>
              </div>
              <nav className="space-y-1 px-4">
                {ADMIN_NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeOptions={{ exact: item.to === "/admin" }}
                    activeProps={{ className: "bg-gray-100 text-gray-900" }}
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <item.icon className="size-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="px-4">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  <LogOut className="size-5" />
                  Logout
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pt-16 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
}

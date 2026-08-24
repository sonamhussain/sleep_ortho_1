import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";

export const Route = createFileRoute("/admin/audit-logs")({
  component: AdminAuditLogs,
});

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  adminEmail: string;
  adminRole: string;
  previousValues: string | null;
  newValues: string | null;
  status: string;
  createdAt: string;
}

const PAGE_SIZE = 25;

function AdminAuditLogs() {
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", search, entityType, startDate, endDate, sort, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        sort,
        skip: String(page * PAGE_SIZE),
        take: String(PAGE_SIZE),
      });
      if (search) params.set("adminEmail", search);
      if (entityType) params.set("entityType", entityType);
      if (startDate) params.set("startDate", new Date(startDate).toISOString());
      if (endDate) params.set("endDate", new Date(endDate + "T23:59:59").toISOString());

      const res = await fetch(`/api/audit-logs?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load audit logs");
      return res.json() as Promise<{ logs: AuditLog[]; total: number }>;
    },
  });

  const logs = data?.logs ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Audit Logs</h1>
        <p className="text-gray-600">Immutable record of every administrative action</p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2">
          <Search className="size-4 text-gray-400" />
          <input
            type="text"
            placeholder="Filter by admin email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-full text-sm outline-none"
          />
        </div>
        <input
          type="text"
          placeholder="Entity type (e.g. Product)"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm outline-none"
        />
        <input
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm outline-none"
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(0);
          }}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm outline-none"
        />
        <button
          onClick={() => setSort(sort === "newest" ? "oldest" : "newest")}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm hover:bg-gray-50"
        >
          <ArrowUpDown className="size-4" />
          {sort === "newest" ? "Newest first" : "Oldest first"}
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left font-medium text-gray-600">When</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Action</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Entity</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Admin</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-600">
                  Loading...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-600">
                  No audit log entries match these filters.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-gray-100 align-top hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-900">{log.action}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {log.entityType}
                    {log.entityId && (
                      <span className="ml-1 text-xs text-gray-400">#{log.entityId.slice(0, 8)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {log.adminEmail}
                    <span className="ml-1 text-xs text-gray-400">({log.adminRole})</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        log.status === "SUCCESS"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <p>
          {total === 0 ? 0 : page * PAGE_SIZE + 1}–{Math.min(total, (page + 1) * PAGE_SIZE)} of {total}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="rounded-lg border border-gray-200 px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

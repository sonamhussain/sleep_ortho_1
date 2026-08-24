import { createFileRoute } from "@tanstack/react-router";
import { Check, X, Trash2, Search, Filter } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviews,
});

interface Review {
  id: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  reviewText: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  isVerifiedPurchase: boolean;
  createdAt: string;
}

function AdminReviews() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"PENDING" | "APPROVED" | "REJECTED" | "ALL">(
    "PENDING"
  );
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-reviews", statusFilter],
    queryFn: async () => {
      const url = new URL("/api/reviews", window.location.origin);
      url.searchParams.set("admin", "true");
      url.searchParams.set("take", "50");
      if (statusFilter !== "ALL") {
        url.searchParams.set("status", statusFilter);
      }

      const response = await fetch(url.toString());
      if (!response.ok) throw new Error("Failed to fetch reviews");
      return response.json();
    },
  });

  const reviews = (data?.reviews || []).filter(
    (r: Review) =>
      r.customerName.toLowerCase().includes(search.toLowerCase()) ||
      r.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
      r.reviewText.toLowerCase().includes(search.toLowerCase())
  );

  const handleApprove = async (reviewId: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" }),
      });

      if (!response.ok) throw new Error("Failed to approve");

      refetch();
      setSelectedReview(null);
    } catch (error) {
      console.error("Error approving review:", error);
    }
  };

  const handleReject = async (reviewId: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REJECTED", reason: rejectionReason }),
      });

      if (!response.ok) throw new Error("Failed to reject");

      refetch();
      setSelectedReview(null);
      setRejectionReason("");
    } catch (error) {
      console.error("Error rejecting review:", error);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      refetch();
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Reviews</h1>
        <p className="text-gray-600">Manage customer reviews and ratings</p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 flex-1">
          <Search className="size-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2">
          <Filter className="size-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "PENDING" | "APPROVED" | "REJECTED" | "ALL")
            }
            className="outline-none"
          >
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="ALL">All</option>
          </select>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-6 py-3 text-left font-medium text-gray-600">Customer</th>
              <th className="px-6 py-3 text-left font-medium text-gray-600">Rating</th>
              <th className="px-6 py-3 text-left font-medium text-gray-600">Review</th>
              <th className="px-6 py-3 text-left font-medium text-gray-600">Status</th>
              <th className="px-6 py-3 text-left font-medium text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-600">
                  Loading...
                </td>
              </tr>
            ) : reviews.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-600">
                  No reviews found
                </td>
              </tr>
            ) : (
              reviews.map((review: Review) => (
                <tr key={review.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{review.customerName}</p>
                      <p className="text-xs text-gray-500">{review.customerEmail}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-lg ${
                            i < review.rating ? "text-yellow-400" : "text-gray-300"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="max-w-xs px-6 py-4 text-gray-600">
                    <p className="truncate">{review.reviewText}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                        review.status === "APPROVED"
                          ? "bg-green-100 text-green-800"
                          : review.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {review.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {review.status === "PENDING" && (
                        <>
                          <button
                            onClick={() => handleApprove(review.id)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50"
                            title="Approve"
                          >
                            <Check className="size-4" />
                          </button>
                          <button
                            onClick={() => setSelectedReview(review)}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                            title="Reject"
                          >
                            <X className="size-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(review.id)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Rejection Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-bold">Reject Review</h2>
            <p className="mb-4 text-sm text-gray-600">
              Provide a reason for rejecting this review:
            </p>

            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="mb-4 w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-primary"
              rows={3}
            />

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedReview(null)}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-2 font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedReview.id)}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:opacity-90"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

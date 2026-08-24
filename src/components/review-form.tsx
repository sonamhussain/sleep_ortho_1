import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ReviewFormProps {
  productId: string;
  onSuccess?: () => void;
}

/**
 * Customer review submission form
 */
export function ReviewForm({ productId, onSuccess }: ReviewFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    reviewText: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    if (!formData.customerName.trim()) {
      toast.error("Please enter your name");
      return;
    }

    if (!formData.customerEmail.trim()) {
      toast.error("Please enter your email");
      return;
    }

    if (!formData.reviewText.trim()) {
      toast.error("Please enter your review");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          rating,
          ...formData,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit review");
      }

      toast.success("Review submitted successfully! It will appear after moderation.");
      setIsOpen(false);
      setFormData({
        customerName: "",
        customerEmail: "",
        reviewText: "",
      });
      setRating(0);
      onSuccess?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to submit review";
      if (message.includes("Too many")) {
        toast.error("You're submitting reviews too frequently. Please try again later.");
      } else {
        toast.error(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5"
      >
        <Star className="size-4" />
        Write a Review
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <h2 className="mb-6 text-2xl font-bold">Write a Review</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rating */}
          <div>
            <label className="mb-2 block text-sm font-medium">Rating *</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`size-8 ${
                      star <= (hoveredRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium">Your Name *</label>
            <input
              type="text"
              value={formData.customerName}
              onChange={(e) =>
                setFormData({ ...formData, customerName: e.target.value })
              }
              placeholder="Enter your name"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-primary"
              disabled={isSubmitting}
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium">Email Address *</label>
            <input
              type="email"
              value={formData.customerEmail}
              onChange={(e) =>
                setFormData({ ...formData, customerEmail: e.target.value })
              }
              placeholder="your@email.com"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-primary"
              disabled={isSubmitting}
            />
          </div>

          {/* Review Text */}
          <div>
            <label className="mb-2 block text-sm font-medium">Your Review *</label>
            <textarea
              value={formData.reviewText}
              onChange={(e) =>
                setFormData({ ...formData, reviewText: e.target.value })
              }
              placeholder="Share your experience with this mattress..."
              rows={4}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-primary"
              disabled={isSubmitting}
              maxLength={2000}
            />
            <p className="mt-1 text-xs text-gray-500">
              {formData.reviewText.length}/2000 characters
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2 font-medium hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Review"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

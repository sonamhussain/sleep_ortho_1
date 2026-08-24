import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface HeroImage {
  id: string;
  imageUrl: string;
  altText: string;
}

interface HeroCarouselProps {
  images: HeroImage[];
  autoRotateInterval?: number;
}

/**
 * Dynamic hero carousel with automatic image rotation
 */
// Defaults to a slow, ambient rotation (not a fast slideshow) — the brief
// asks for background variation "after a few minutes" with no distracting
// transition, so this errs slow with a gentle opacity crossfade.
export function HeroCarousel({ images, autoRotateInterval = 60_000 }: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Auto-rotate images
  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, autoRotateInterval);

    return () => clearInterval(interval);
  }, [images.length, autoRotateInterval]);

  if (images.length === 0) {
    return null;
  }

  const currentImage = images[currentIndex];

  return (
    <section className="relative isolate overflow-hidden" aria-label="Hero carousel">
      {/* Image container with fade transition */}
      <div className="relative">
        {images.map((image, index) => (
          <img
            key={image.id}
            src={image.imageUrl}
            alt={image.altText}
            width={1920}
            height={1200}
            fetchPriority={index === 0 ? "high" : "low"}
            loading={index === 0 ? "eager" : "lazy"}
            className={cn(
              "h-[78dvh] min-h-[520px] w-full object-cover lg:h-[86dvh] transition-opacity duration-1000",
              index === currentIndex ? "opacity-100" : "opacity-0 absolute inset-0"
            )}
          />
        ))}
      </div>

      {/* Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-black/10"
      />

      {/* Indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsTransitioning(true);
                setCurrentIndex(index);
              }}
              className={cn(
                "h-2 w-8 rounded-full transition-all duration-300",
                index === currentIndex ? "bg-white" : "bg-white/50 hover:bg-white/75"
              )}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex}
            />
          ))}
        </div>
      )}

      {/* Scroll indicator — a real, keyboard-operable control, not decoration */}
      <button
        type="button"
        onClick={() => {
          window.scrollBy({ top: window.innerHeight * 0.92, behavior: "smooth" });
        }}
        aria-label="Scroll to next section"
        className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 text-[oklch(0.99_0.005_84)]/80 transition-opacity hover:opacity-70 focus-visible:opacity-70"
      >
        <span className="text-[0.6rem] tracking-[0.3em] uppercase">Scroll</span>
        <span className="h-10 w-px animate-pulse bg-current" />
      </button>
    </section>
  );
}

/**
 * Hook to fetch hero images from database
 */
export function useHeroImages() {
  const [images, setImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await fetch("/api/hero-images?active=true");
        if (!response.ok) throw new Error("Failed to fetch hero images");
        const data = await response.json();
        setImages(data.images || []);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, []);

  return { images, loading, error };
}

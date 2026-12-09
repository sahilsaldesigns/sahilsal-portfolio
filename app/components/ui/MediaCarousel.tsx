"use client";

import { getImageProps } from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export interface CarouselSlide {
  image: string;
  mobileImage?: string | null;
  alt?: string | null;
}

const ARROW_CLASS =
  "flex items-center justify-center rounded-full bg-white/90 text-[#111011] shadow-[0_2px_12px_rgba(0,0,0,0.15)] backdrop-blur-sm transition hover:bg-white hover:scale-105";

// Desktop / mobile frame sizes from the design (assets are exported at 3x these)
const SIZES = {
  hero: { desktop: { width: 960, height: 590 }, mobile: { width: 343, height: 250 } },
  block: { desktop: { width: 766, height: 600 }, mobile: { width: 343, height: 250 } },
};

/**
 * Serves the mobile asset below 768px and the desktop asset above it.
 * Falls back to the desktop asset alone when no mobile version exists.
 */
export function ArtDirectedImage({
  src,
  mobileSrc,
  alt,
  variant = "block",
  priority = false,
  className = "",
}: {
  src: string;
  mobileSrc?: string | null;
  alt: string;
  variant?: keyof typeof SIZES;
  priority?: boolean;
  className?: string;
}) {
  const { desktop, mobile } = SIZES[variant];
  const common = { alt, priority, loading: priority ? undefined : ("lazy" as const) };
  const desktopSizes = `(min-width: 1024px) ${desktop.width}px, 100vw`;

  const {
    props: { srcSet: desktopSrcSet, ...desktopProps },
  } = getImageProps({ ...common, src, ...desktop, sizes: desktopSizes });

  // getImageProps + <picture> is Next's documented art-direction pattern, so plain <img> is intended
  if (!mobileSrc) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...desktopProps} alt={alt} srcSet={desktopSrcSet} className={className} />;
  }

  const {
    props: { srcSet: mobileSrcSet, ...mobileProps },
  } = getImageProps({ ...common, src: mobileSrc, ...mobile, sizes: "100vw" });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSrcSet} sizes={desktopSizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...mobileProps} alt={alt} srcSet={mobileSrcSet} className={className} />
    </picture>
  );
}

export default function MediaCarousel({
  slides,
  variant = "block",
  label,
  priority = false,
}: {
  slides: CarouselSlide[];
  variant?: keyof typeof SIZES;
  label: string;
  priority?: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;

  const goTo = useCallback((index: number) => setCurrent((index + count) % count), [count]);
  const prev = () => goTo(current - 1);
  const next = () => goTo(current + 1);

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  // Only a clearly horizontal gesture changes slide; a vertical page scroll that drifts
  // sideways (natural thumb arc) must never be treated as a swipe.
  const onTouchEnd = (e: TouchEvent) => {
    if (touchStart.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) next();
    else prev();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  if (count === 0) return null;

  const frameClass =
    variant === "hero"
      ? "aspect-[343/250] md:aspect-[960/590] rounded-[16px] lg:rounded-[32px]"
      : "aspect-[343/250] md:aspect-[766/600] rounded-2xl lg:rounded-xl";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="w-full outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-4 rounded-[16px]"
    >
      <div
        className={`relative w-full overflow-hidden bg-gray-100 touch-pan-y touch-pinch-zoom ${frameClass}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              aria-hidden={index !== current}
              className="relative w-full h-full shrink-0"
            >
              <ArtDirectedImage
                src={slide.image}
                mobileSrc={slide.mobileImage}
                alt={slide.alt || `${label} ${index + 1}`}
                variant={variant}
                priority={priority && index === 0}
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Arrows are desktop-only; mobile navigates by swipe + dots */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className={`${ARROW_CLASS} hidden md:flex absolute left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11`}
            >
              <FiChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className={`${ARROW_CLASS} hidden md:flex absolute right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11`}
            >
              <FiChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        // Mobile has no arrows — swipe + dots only
        <div className="flex justify-center gap-2 mt-4">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === current}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === current ? "bg-[#111011] w-6" : "bg-[#DDDDDD] w-2 hover:bg-gray-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

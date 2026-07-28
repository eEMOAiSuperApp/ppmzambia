"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

const banners = [
  { image: "/products/hero1-clean.png", alt: "PPM Zambia complete packaging solutions", href: "/products/" },
  { image: "/products/hero2-clean.png", alt: "PPM Zambia quality plastic jars", href: "/products/?category=plastic-jars" },
  { image: "/products/hero3-clean.png", alt: "PPM Zambia reliable buckets and containers", href: "/products/?category=buckets" },
  { image: "/products/hero4-clean.png", alt: "PPM Zambia precision caps and closures", href: "/products/?category=caps-closures" },
];

export function HeroBannerCarousel() {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);

  const show = (next: number, nextDirection: 1 | -1 = 1) => {
    if (next === active) return;
    setPrevious(active);
    setDirection(nextDirection);
    setActive(next);
    window.setTimeout(() => setPrevious(null), 950);
  };

  const move = (step: 1 | -1) => {
    const next = (active + step + banners.length) % banners.length;
    show(next, step);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = (active + 1) % banners.length;
      show(next, 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <section className="banner-carousel" aria-label="PPM Zambia packaging range">
      <h1 className="sr-only">Plastic packaging solutions manufactured by PPM Zambia</h1>
      <div className="banner-carousel-stage">
        {previous !== null && (
          <Link
            className={`banner-carousel-slide banner-carousel-exit banner-direction-${direction === 1 ? "forward" : "back"}`}
            href={banners[previous].href}
            aria-hidden="true"
            tabIndex={-1}
          >
            <img src={banners[previous].image} alt="" />
          </Link>
        )}
        <Link
          className={`banner-carousel-slide banner-carousel-active banner-direction-${direction === 1 ? "forward" : "back"}`}
          href={banners[active].href}
          key={`${active}-${direction}`}
        >
          <img src={banners[active].image} alt={banners[active].alt} />
        </Link>
        <div className="banner-carousel-controls">
          <button onClick={() => move(-1)} aria-label="Previous banner"><ChevronLeft /></button>
          <div className="banner-carousel-dots">
            {banners.map((banner, index) => (
              <button
                className={index === active ? "active" : ""}
                key={banner.image}
                onClick={() => show(index, index > active ? 1 : -1)}
                aria-label={`Show banner ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
              />
            ))}
          </div>
          <button onClick={() => move(1)} aria-label="Next banner"><ChevronRight /></button>
        </div>
      </div>
    </section>
  );
}

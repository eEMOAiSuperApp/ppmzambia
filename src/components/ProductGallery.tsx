"use client";

import { useEffect, useState } from "react";

export function ProductGallery({ images }: { images: any[] }) {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);

  const show = (next: number) => {
    if (next === active) return;
    setPrevious(active);
    setActive(next);
    window.setTimeout(() => setPrevious(null), 650);
  };

  useEffect(() => {
    if (images.length < 2) return;
    const timer = window.setInterval(
      () => show((active + 1) % images.length),
      4200,
    );
    return () => window.clearInterval(timer);
  }, [active, images.length]);

  return (
    <div className="product-gallery">
      <div className="detail-main" aria-live="polite">
        {previous !== null && (
          <img
            className="gallery-image gallery-image-exit"
            src={images[previous].webpOriginal}
            alt=""
            aria-hidden="true"
          />
        )}
        <img
          className="gallery-image gallery-image-enter"
          key={`${images[active].sourceFile}-${active}`}
          src={images[active].webpOriginal}
          alt={images[active].alt}
        />
        {images.length > 1 && (
          <span className="gallery-counter">
            {active + 1} / {images.length}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery" aria-label="Product image gallery">
          {images.map((image, index) => (
            <button
              className={index === active ? "active" : ""}
              key={image.sourceFile}
              onClick={() => show(index)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-current={index === active ? "true" : undefined}
            >
              <img src={image.webp480} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

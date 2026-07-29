import Link from "next/link";
import products from "@/data/products.generated.json";
import categories from "@/data/categories.generated.json";
import cmsContent from "@/data/cms-content.json";
import { ProductCard } from "@/components/ProductCard";
import { HeroBannerCarousel } from "@/components/HeroBannerCarousel";
import { ClientLogoScroller } from "@/components/ClientLogoScroller";

const featured = (products as any[])
  .filter((product) => ["sport", "punch", "spiral", "milka", "round"].some((name) => product.name.toLowerCase().includes(name)))
  .slice(0, 8);

const testimonials = cmsContent.testimonials;

export default function Home() {
  return (
    <>
      <HeroBannerCarousel />
      <ClientLogoScroller />
      <section className="section shell">
        <div className="section-head">
          <div><p className="eyebrow">{cmsContent.home.categoriesEyebrow}</p><h2>{cmsContent.home.categoriesTitle}</h2></div>
          <Link href="/products/">View complete catalogue →</Link>
        </div>
        <div className="category-grid">
          {(categories as any[]).map((category, index) => (
            <Link key={category.id} href={`/products/?category=${category.id}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{category.name}</h3>
              <p>{category.sourceCount} product images</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="section soft">
        <div className="shell">
          <div className="section-head"><div><p className="eyebrow">{cmsContent.home.featuredEyebrow}</p><h2>{cmsContent.home.featuredTitle}</h2></div></div>
          <div className="product-grid">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
        </div>
      </section>
      <section className="testimonials-section" aria-labelledby="testimonials-title">
        <div className="shell">
          <div className="testimonials-heading">
            <p className="eyebrow">Client testimonials</p>
            <h2 id="testimonials-title">What our customers say about us.</h2>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <figure className="testimonial-card" key={testimonial.name} style={{"--card-index": index} as React.CSSProperties}>
                <span className="testimonial-quote-mark" aria-hidden="true">“</span>
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption>
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.location}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="section shell split">
        <div><p className="eyebrow">{cmsContent.home.processEyebrow}</p><h2>{cmsContent.home.processTitle}</h2></div>
        <ol className="steps">
          <li><b>01</b><span><strong>Explore</strong>Search by packaging type, capacity or application.</span></li>
          <li><b>02</b><span><strong>Shortlist</strong>Compare product families and available artwork.</span></li>
          <li><b>03</b><span><strong>Confirm</strong>Discuss specifications, colours, closures and availability.</span></li>
          <li><b>04</b><span><strong>Quote</strong>Send requirements directly to the PPM team.</span></li>
        </ol>
      </section>
      <section className="cta">
        <div className="shell"><p className="eyebrow light">{cmsContent.home.ctaEyebrow}</p><h2>{cmsContent.home.ctaTitle}</h2><p>{cmsContent.home.ctaText}</p><Link className="button white" href="/request-quote/">Start an enquiry</Link></div>
      </section>
    </>
  );
}

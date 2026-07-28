import Link from "next/link";
import products from "@/data/products.generated.json";
import categories from "@/data/categories.generated.json";
import { ProductCard } from "@/components/ProductCard";
import { HeroBannerCarousel } from "@/components/HeroBannerCarousel";

const featured = (products as any[])
  .filter((product) => ["sport", "punch", "spiral", "milka", "round"].some((name) => product.name.toLowerCase().includes(name)))
  .slice(0, 8);

export default function Home() {
  return (
    <>
      <HeroBannerCarousel />
      <section className="section shell">
        <div className="section-head">
          <div><p className="eyebrow">Find your format</p><h2>Twelve ways into the range.</h2></div>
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
          <div className="section-head"><div><p className="eyebrow">Selected range</p><h2>Packaging with presence.</h2></div></div>
          <div className="product-grid">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
        </div>
      </section>
      <section className="section shell split">
        <div><p className="eyebrow">A practical process</p><h2>From product discovery to production discussion.</h2></div>
        <ol className="steps">
          <li><b>01</b><span><strong>Explore</strong>Search by packaging type, capacity or application.</span></li>
          <li><b>02</b><span><strong>Shortlist</strong>Compare product families and available artwork.</span></li>
          <li><b>03</b><span><strong>Confirm</strong>Discuss specifications, colours, closures and availability.</span></li>
          <li><b>04</b><span><strong>Quote</strong>Send requirements directly to the PPM team.</span></li>
        </ol>
      </section>
      <section className="cta">
        <div className="shell"><p className="eyebrow light">Let’s package your next product</p><h2>Tell us what you need to hold.</h2><p>Share the product, preferred capacity and estimated quantity. Our team will help you identify a suitable packaging direction.</p><Link className="button white" href="/request-quote/">Start an enquiry</Link></div>
      </section>
    </>
  );
}

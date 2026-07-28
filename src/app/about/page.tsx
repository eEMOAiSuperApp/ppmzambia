import Link from "next/link";
import products from "@/data/products.generated.json";

export const metadata = { title: "About" };

const catalogue = products as any[];
const visualOne = catalogue.find((product) => product.name.includes("Sport")) ?? catalogue[0];
const visualTwo = catalogue.find((product) => product.name.includes("Jar")) ?? catalogue[20];
const visualThree = catalogue.find((product) => product.categoryId === "hdpe-containers") ?? catalogue[90];

const milestones = [
  { marker: "2000", title: "PPM established in Lusaka", copy: "The company begins manufacturing plastic packaging in Zambia." },
  { marker: "Initial focus", title: "PET preforms", copy: "Production begins with PET preforms for bottle and jar requirements." },
  { marker: "Expansion", title: "Bottles and jars", copy: "The range develops into compact, mid-size and larger packaging formats." },
  { marker: "Broader range", title: "Closures and specialist packaging", copy: "Caps, closures, containers, jerry cans and buckets expand the catalogue." },
  { marker: "Today", title: "Twelve major packaging categories", copy: "Customers can compare 107 product families using 264 approved product images." },
];

export default function About() {
  return (
    <>
      <section className="about-hero">
        <div className="shell about-hero-grid">
          <div>
            <p className="eyebrow light">Our company · Lusaka, Zambia</p>
            <h1>Packaging manufacturing built around practical needs.</h1>
            <p>PPM Zambia has developed from a PET preform manufacturer into a broad plastic-packaging partner for businesses across Zambia.</p>
            <div className="actions">
              <Link className="button" href="/products/">Explore our products</Link>
              <Link className="button ghost" href="/contact/">Talk to our team</Link>
            </div>
          </div>
          <div className="about-visuals" aria-label="Selected PPM Zambia products">
            <img className="about-visual-one" src={visualOne.images[0].webp800} alt={visualOne.images[0].alt} />
            <img className="about-visual-two" src={visualTwo.images[0].webp800} alt={visualTwo.images[0].alt} />
            <img className="about-visual-three" src={visualThree.images[0].webp800} alt={visualThree.images[0].alt} />
          </div>
        </div>
      </section>

      <section className="about-story">
        <div className="shell">
          <p className="eyebrow">About us</p>
          <div className="about-story-card">
            <div className="about-story-label"><span>Established</span><strong>Lusaka · 2000</strong></div>
            <h2>Serving Zambia Since 2000</h2>
            <p>Established in the year 2000, we are situated in the heart of Lusaka&apos;s heavy industrial area. With state-of-the-art machinery and an uncompromising attitude towards quality, our vision is to supply the ever-growing market with affordable products. Beginning humbly as a company which would only provide preforms—hence our name, PET Preforms Manufacturers—we now have more than 20 years of experience in manufacturing a wide range of PET products.</p>
            <p>From bottles for water, juice or drinks and jars for peanut butter or sauce, to products for the pharmaceutical, detergent and cosmetic industries, specialised bottles such as honey and tomato-sauce bottles, dispensers and customised bottles, we cater for an extensive PET market. We are also manufacturers of jerry cans (containers), different sizes of household buckets, as well as heavy-duty buckets for oil and paint.</p>
            <p>We are hopeful that our wide range of products will interest you.</p>
            <div className="about-story-actions">
              <Link className="about-story-button primary" href="/products/">Explore our products <span aria-hidden="true">→</span></Link>
              <Link className="about-story-button secondary" href="/request-quote/">Request a quotation</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-numbers">
        <div className="shell about-number-grid">
          <div><strong>2000</strong><span>Established in Lusaka</span></div>
          <div><strong>12</strong><span>Major product categories</span></div>
          <div><strong>107</strong><span>Logical product families</span></div>
          <div><strong>264</strong><span>Approved catalogue images</span></div>
        </div>
      </section>

      <section className="section shell about-timeline-section">
        <div className="section-head">
          <div><p className="eyebrow">How the range developed</p><h2>A focused manufacturing journey.</h2></div>
        </div>
        <div className="about-timeline">
          {milestones.map((item, index) => (
            <article key={item.marker}>
              <div className="about-timeline-index">{String(index + 1).padStart(2, "0")}</div>
              <p className="eyebrow">{item.marker}</p>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <div className="shell">
          <div><p className="eyebrow light">Explore PPM Zambia</p><h2>Find a packaging direction for your product.</h2></div>
          <Link className="button white" href="/products/">Browse the catalogue</Link>
        </div>
      </section>
    </>
  );
}

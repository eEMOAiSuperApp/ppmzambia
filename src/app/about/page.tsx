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

      <section className="about-intro shell">
        <div className="about-intro-heading">
          <p className="eyebrow">Since 2000</p>
          <h2>From preforms to complete packaging ranges.</h2>
        </div>
        <div className="about-intro-copy">
          <p>PPM Zambia began by manufacturing PET preforms and has developed into a broader plastic-packaging manufacturer serving businesses across Zambia. From compact PET bottles and specialist condiment packaging to jars, closures, containers, jerry cans, buckets and large dispenser bottles, the catalogue supports a wide range of products and industries.</p>
          <p>The range is organised to help customers compare packaging by size, format and intended application. Customers can explore available designs online and then contact PPM Zambia to confirm technical requirements, colours, compatible closures, order quantities and production availability.</p>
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
          <p>Verified milestones only—without inventing expansion dates.</p>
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

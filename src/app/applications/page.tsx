import Link from "next/link";
import cmsContent from "@/data/cms-content.json";

const groups = [
  ["Beverages", "Bottle collections for juices, water, flavoured drinks and related beverage products."],
  ["Food and Condiments", "Practical bottle and jar formats for sauces, mayonnaise and related products."],
  ["Honey and Spices", "Squeeze bottles, jars and sprinkler closure formats."],
  ["Dairy", "Milka bottle formats for milk, yogurt and related dairy products."],
  ["Home Care and Detergents", "Bottles, buckets and dispensing formats for household liquids."],
  ["Cosmetics and Personal Care", "Compact bottles, jars, pumps and sprays for personal-care ranges."],
  ["Pharmaceutical Packaging", "Packaging formats whose final suitability must be confirmed with PPM."],
  ["Chemical Packaging", "Bottle and container formats for chemical applications, subject to compatibility confirmation."],
  ["Oils and Industrial Liquids", "Larger bottle, HDPE container and jerry-can formats."],
  ["Water Dispensers", "18.9 L and 20 L dispenser bottle designs."],
  ["Dry Products", "Jar, bucket and closure combinations for dry goods."],
  ["General Packaging", "A broad range for requirements that need sales-team guidance."],
];

export const metadata = { title: "Packaging Applications" };

export default function Applications() {
  return (
    <>
      <section className="page-hero applications-hero">
        <div className="shell applications-hero-grid">
          <div>
            <p className="eyebrow">{cmsContent.applications.eyebrow}</p>
            <h1>{cmsContent.applications.title}</h1>
            <p>{cmsContent.applications.intro}</p>
          </div>
          <div className="applications-hero-image">
            <img src="/products/applications-hero.png" alt="PPM Zambia bottles, jars, buckets, containers and closures" />
          </div>
        </div>
      </section>
      <section className="section shell applications-page">
        <div className="category-grid">
          {groups.map(([name, copy], index) => (
            <Link key={name} href={`/products/?search=${encodeURIComponent(name)}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{name}</h3>
              <p>{copy}</p>
              <strong>Explore application →</strong>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

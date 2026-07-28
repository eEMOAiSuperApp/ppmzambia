import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { contact } from "@/lib/site";

export const metadata = { title: "Contact" };

const hours = [
  { days: "Monday–Thursday", time: "08:00–12:30 · 14:00–16:30" },
  { days: "Friday", time: "08:00–11:30 · 14:00–16:30" },
  { days: "Saturday", time: "08:00–11:30" },
  { days: "Sunday and public holidays", time: "Closed unless otherwise advised" },
];

export default function Contact() {
  return (
    <>
      <section className="page-hero contact-hero">
        <div className="shell">
          <p className="eyebrow">Contact PPM Zambia</p>
          <h1>Talk directly to our team.</h1>
          <p>For specifications, colours, compatible closures, quantities and current production availability, send an enquiry or contact us directly.</p>
        </div>
      </section>

      <section className="contact-section">
        <div className="shell contact-grid">
          <article className="contact-3d-card">
            <div className="contact-card-icon" aria-hidden="true"><MapPin /></div>
            <p className="eyebrow">Visit us</p>
            <h2>Factory &amp; office</h2>
            <address>
              Plot 3268A<br />
              P.O. Box 30508<br />
              Buyantanshi Road<br />
              Heavy Industrial Area<br />
              Lusaka, Zambia
            </address>
            <div className="contact-links">
              <a href={`tel:${contact.phoneHref}`}><Phone aria-hidden="true" /><span>Call {contact.phone}</span></a>
              <a href={contact.whatsapp()}><MessageCircle aria-hidden="true" /><span>WhatsApp sales</span></a>
              <a href={`mailto:${contact.email}`}><Mail aria-hidden="true" /><span>{contact.email}</span></a>
            </div>
          </article>

          <article className="contact-3d-card contact-hours-card">
            <div className="contact-card-icon" aria-hidden="true"><Clock /></div>
            <p className="eyebrow">When we are open</p>
            <h2>Working hours</h2>
            <div className="hours-list">
              {hours.map((item) => (
                <div className="hours-row" key={item.days}>
                  <span>{item.days}</span>
                  <strong>{item.time}</strong>
                </div>
              ))}
            </div>
            <Link className="button contact-quote-button" href="/request-quote/">Request a quotation</Link>
          </article>
        </div>
      </section>
    </>
  );
}

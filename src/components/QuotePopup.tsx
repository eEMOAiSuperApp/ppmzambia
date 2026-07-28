"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { contact } from "@/lib/site";

export function QuotePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const message = [
      "Hello PPM Zambia, I would like to request a quotation.",
      `Name: ${values.name}`,
      `Company: ${values.company}`,
      `Telephone: ${values.phone}`,
      `Product / category: ${values.product}`,
      `Estimated quantity: ${values.quantity}`,
      `Requirements: ${values.message || "To discuss"}`,
    ].join("\n");
    window.open(contact.whatsapp(message), "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <button className="button small quote-popup-trigger" onClick={() => setOpen(true)}>
        Request a quote
      </button>
      {open && createPortal(
        <div className="quote-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section className="quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-modal-title">
            <button className="quote-modal-close" onClick={() => setOpen(false)} aria-label="Close quotation form">
              <X />
            </button>
            <div className="quote-modal-heading">
              <span><MessageCircle /></span>
              <div>
                <p className="eyebrow">Quick quotation</p>
                <h2 id="quote-modal-title">Tell us what you need.</h2>
                <p>Complete the form and send your requirements directly to PPM Zambia through WhatsApp.</p>
              </div>
            </div>
            <form className="quote-popup-form" onSubmit={submit}>
              <label><span>Full name *</span><input name="name" required autoFocus /></label>
              <label><span>Company name *</span><input name="company" required /></label>
              <label><span>Telephone / WhatsApp *</span><input name="phone" required /></label>
              <label><span>Product or category *</span><input name="product" required placeholder="e.g. Sport Bottle, 500 ml" /></label>
              <label><span>Estimated quantity *</span><input name="quantity" required placeholder="Approximate quantity" /></label>
              <label className="full"><span>Additional requirements</span><textarea name="message" placeholder="Application, preferred colour, closure or other details" /></label>
              <p className="quote-popup-note full">Final specifications, colours, closures and production availability must be confirmed with the PPM Zambia sales team.</p>
              <button className="button full" type="submit"><Send size={18} /> Send through WhatsApp</button>
            </form>
          </section>
        </div>,
        document.body,
      )}
    </>
  );
}

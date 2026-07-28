import {Suspense} from "react"; import {QuoteForm} from "@/components/QuoteForm";
export const metadata={title:"Request a Quote"};
export default function Quote(){return <><section className="page-hero"><div className="shell"><p className="eyebrow">Business enquiry</p><h1>Start a packaging conversation.</h1><p>Share what you are packaging, the format and capacity you need, and an estimated quantity. Your enquiry opens securely in WhatsApp for direct delivery to PPM Zambia.</p></div></section><section className="section shell"><Suspense><QuoteForm/></Suspense></section></>}

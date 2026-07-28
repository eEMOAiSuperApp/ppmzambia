export const contact = {
  phone: "+260 779 302 601",
  phoneHref: "+260779302601",
  email: "petpref@gmail.com",
  address: "Plot 3268A, Buyantanshi Road, Heavy Industrial Area, Lusaka, Zambia",
  whatsapp(message = "Hello PPM Zambia, I would like to discuss a packaging quotation.") {
    return `https://wa.me/260779302601?text=${encodeURIComponent(message)}`;
  }
};
export const fallback = "Contact PPM Zambia to confirm specifications, colours, closure compatibility and current production availability.";

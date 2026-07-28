const clients = [
  { name: "Tradekings", className: "logo-tradekings" },
  { name: "Bimbe Trading Company", className: "logo-bimbe" },
  { name: "Manzivalley", className: "logo-manzivalley" },
  { name: "Innova", className: "logo-innova" },
  { name: "Chicco Quality Foods", className: "logo-chicco" },
  { name: "Meru", className: "logo-meru" },
];

function LogoSet({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="client-logo-set" aria-hidden={hidden || undefined}>
      {clients.map((client) => (
        <div
          className={`client-logo ${client.className}`}
          key={`${hidden ? "copy-" : ""}${client.name}`}
          role={hidden ? undefined : "img"}
          aria-label={hidden ? undefined : client.name}
        />
      ))}
    </div>
  );
}

export function ClientLogoScroller() {
  return (
    <section className="client-scroller" aria-label="PPM Zambia clients">
      <p>Trusted by businesses across Zambia</p>
      <div className="client-scroller-window">
        <div className="client-scroller-track">
          <LogoSet />
          <LogoSet hidden />
        </div>
      </div>
    </section>
  );
}

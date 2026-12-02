/* Sponsors page: shows the sponsors listed in data/sponsors.json under "Our Sponsors".
   Each sponsor is a card with its logo (the name shows as text if there is no logo, or the logo
   file is missing). If a sponsor has a "url" the card links to it. With no sponsors the whole
   section hides itself. Styles live in this file; every class starts with "sl-". */
const STYLES = `
.sl-tier { margin: 0 0 2.4rem; }
.sl-tier:last-child { margin-bottom: 0; }
.sl-tier-name {
  margin: 0 0 1rem;
  font-family: var(--display, "Big Shoulders Display", "Arial Narrow", Impact, sans-serif);
  font-weight: 800;
  font-size: clamp(1.4rem, 3vw, 1.9rem);
  line-height: 1;
  color: var(--navy, #0b2a5b);
}
.sl-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: clamp(1rem, 2.5vw, 1.6rem);
}
.sl-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  height: 100%;
  min-height: 13rem;
  padding: 1.4rem 1.2rem;
  background: #fff;
  color: var(--navy, #0b2a5b);
  border: 1px solid rgba(11, 42, 91, 0.14);
  border-radius: 1rem;
  box-shadow: 0 1px 2px rgba(11, 42, 91, 0.06), 0 16px 36px -22px rgba(11, 42, 91, 0.35);
  text-align: center;
  text-decoration: none;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
a.sl-card:hover { transform: translateY(-3px); box-shadow: 0 1px 2px rgba(11, 42, 91, 0.06), 0 22px 40px -20px rgba(11, 42, 91, 0.45); }
a.sl-card:focus-visible { outline: 3px solid #2f6fa3; outline-offset: 3px; }
.sl-logo { display: block; max-width: 100%; max-height: 9rem; width: auto; height: auto; object-fit: contain; }
.sl-name { font-size: 0.95rem; font-weight: 600; line-height: 1.3; }
.sl-name.is-big {
  font-family: var(--display, "Big Shoulders Display", "Arial Narrow", Impact, sans-serif);
  font-weight: 800;
  font-size: 1.7rem;
  line-height: 1;
}
@media (prefers-reduced-motion: reduce) { .sl-card { transition: none; } a.sl-card:hover { transform: none; } }
`;

(async () => {
  const host = document.getElementById("sponsor-tiers");
  if (!host) return;
  const section = host.closest("section");
  const hide = () => { if (section) section.hidden = true; };

  let tiers = [];
  try {
    const r = await fetch("data/sponsors.json", { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    tiers = (await r.json()).tiers || [];
  } catch (_) { return hide(); }

  tiers = tiers
    .map((t) => ({ name: t && t.name, sponsors: ((t && t.sponsors) || []).filter((s) => s && s.name) }))
    .filter((t) => t.sponsors.length);
  if (!tiers.length) return hide();

  const style = document.createElement("style");
  style.textContent = STYLES;
  document.head.appendChild(style);

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);
  const safeLogo = (u) => (/^(images\/|https?:\/\/)/i.test(u || "") ? u : null);

  tiers.forEach((tier) => {
    const wrap = el("div", "sl-tier");
    if (tier.name) wrap.appendChild(el("h3", "sl-tier-name", tier.name));
    const grid = el("ul", "sl-grid");

    tier.sponsors.forEach((sp) => {
      const li = document.createElement("li");
      const href = safeUrl(sp.url);
      const card = el(href ? "a" : "div", "sl-card");
      if (href) {
        card.href = href; card.target = "_blank"; card.rel = "noopener noreferrer";
        card.setAttribute("aria-label", `${sp.name} (opens in a new tab)`);
      }

      const showName = () => { card.textContent = ""; card.appendChild(el("span", "sl-name is-big", sp.name)); };
      const logo = safeLogo(sp.logo);
      if (logo) {
        const img = document.createElement("img");
        img.className = "sl-logo"; img.src = logo; img.alt = sp.name; img.loading = "lazy";
        img.addEventListener("error", showName);          // missing file: fall back to the name
        card.appendChild(img);                                  // the logo carries the name, so no caption
      } else showName();

      li.appendChild(card); grid.appendChild(li);
    });

    wrap.appendChild(grid); host.appendChild(wrap);
  });

  if (window.ScrollTrigger) ScrollTrigger.refresh();
})();

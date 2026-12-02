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
  margin: 0 auto;
  padding: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: clamp(2rem, 4vw, 3.2rem);
  max-width: 44rem;
}
/* 6 or more sponsors in a group: two side by side */
.sl-grid.is-two { max-width: 68rem; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.sl-grid > li { display: flex; justify-content: center; width: 100%; }

.sl-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  color: var(--navy, #0b2a5b);
  text-align: center;
  text-decoration: none;
}
/* A sponsor with a logo: just the logo, no border or box */
.sl-card.has-logo { transition: transform 0.3s ease, opacity 0.3s ease; }
a.sl-card.has-logo:hover { transform: translateY(-3px); opacity: 0.88; }
a.sl-card:focus-visible { outline: 3px solid #2f6fa3; outline-offset: 4px; border-radius: 0.5rem; }
.sl-logo { display: block; max-width: 100%; max-height: clamp(7rem, 15vw, 13rem); width: auto; height: auto; object-fit: contain; }

/* A sponsor with no logo: the name in a bordered card */
.sl-card:not(.has-logo) {
  width: 100%;
  min-height: 7rem;
  padding: 1.4rem 1.2rem;
  background: #fff;
  border: 1px solid rgba(11, 42, 91, 0.14);
  border-radius: 1rem;
  box-shadow: 0 1px 2px rgba(11, 42, 91, 0.06), 0 16px 36px -22px rgba(11, 42, 91, 0.35);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
a.sl-card:not(.has-logo):hover { transform: translateY(-3px); box-shadow: 0 1px 2px rgba(11, 42, 91, 0.06), 0 22px 40px -20px rgba(11, 42, 91, 0.45); }
.sl-name.is-big {
  font-family: var(--display, "Big Shoulders Display", "Arial Narrow", Impact, sans-serif);
  font-weight: 800;
  font-size: 1.7rem;
  line-height: 1;
}
@media (prefers-reduced-motion: reduce) { .sl-card, .sl-card.has-logo { transition: none; } a.sl-card:hover { transform: none !important; } }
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
    const grid = el("ul", "sl-grid" + (tier.sponsors.length >= 6 ? " is-two" : ""));

    tier.sponsors.forEach((sp) => {
      const li = document.createElement("li");
      const href = safeUrl(sp.url);
      const card = el(href ? "a" : "div", "sl-card");
      if (href) {
        card.href = href; card.target = "_blank"; card.rel = "noopener noreferrer";
        card.setAttribute("aria-label", `${sp.name} (opens in a new tab)`);
      }

      const showName = () => { card.classList.remove("has-logo"); card.textContent = ""; card.appendChild(el("span", "sl-name is-big", sp.name)); };
      const logo = safeLogo(sp.logo);
      if (logo) {
        const img = document.createElement("img");
        card.classList.add("has-logo");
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

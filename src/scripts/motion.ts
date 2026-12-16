// Page-specific motion (design/concept.md, «Движение»). Content is complete without this script.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

// 1. Hero photo: the horizon rises once the image has loaded. Text never waits for this; no IntersectionObserver on the first screen.
const media = document.querySelector<HTMLElement>("[data-hero-media]");
const heroImg = media?.querySelector("img");
if (media && heroImg && !reduce) {
  media.classList.add("is-pending");
  const show = () => requestAnimationFrame(() => media.classList.replace("is-pending", "is-shown"));
  if (heroImg.complete && heroImg.naturalWidth > 0) show();
  else {
    heroImg.addEventListener("load", show, { once: true });
    heroImg.addEventListener("error", show, { once: true });
    window.setTimeout(show, 1800);
  }
}

// 2–3. Time of day in #day (desktop only): the section takes the colours of the phase in view; the pinned hour fades in.
const day = document.querySelector<HTMLElement>("[data-day]");
const wide = window.matchMedia("(min-width: 1024px)");
if (day && !reduce && "IntersectionObserver" in window) {
  const phases = Array.from(day.querySelectorAll<HTMLElement>("[data-phase]"));
  let io: IntersectionObserver | null = null;
  let outer: IntersectionObserver | null = null;
  const start = () => {
    if (io || !wide.matches) return;
    day.dataset.now = phases[0]?.dataset.phase ?? "day";
    // The shared colour is used only while the block is on screen; elsewhere each phase keeps its own static band.
    outer = new IntersectionObserver(([e]) => day.classList.toggle("day--live", !!e?.isIntersecting));
    outer.observe(day);
    io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        day.dataset.now = el.dataset.phase ?? "day";
        phases.forEach((p) => p.classList.toggle("is-now", p === el));
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    phases.forEach((p) => io?.observe(p));
  };
  const stop = () => {
    io?.disconnect();
    outer?.disconnect();
    io = null;
    outer = null;
    day.classList.remove("day--live");
    phases.forEach((p) => p.classList.remove("is-now"));
  };
  start();
  wide.addEventListener("change", () => (wide.matches ? start() : stop()));
}

// Mobile menu (<details>): close after choosing an anchor.
const menu = document.querySelector<HTMLDetailsElement>(".menu");
menu?.querySelectorAll("a[href^='#']").forEach((a) => a.addEventListener("click", () => menu.removeAttribute("open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.open) {
    menu.removeAttribute("open");
    menu.querySelector("summary")?.focus();
  }
});
// Bottom contact bar steps aside once the full contact block is on screen.
const bar = document.querySelector<HTMLElement>(".mbar");
const ends = document.querySelectorAll("#contacts, footer");
if (bar && ends.length && "IntersectionObserver" in window) {
  const seen = new Set<Element>();
  const ob = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    bar.classList.toggle("is-away", seen.size > 0);
  });
  ends.forEach((el) => ob.observe(el));
}
root.classList.add("motion-on");

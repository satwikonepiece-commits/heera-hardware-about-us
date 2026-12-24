import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

function motionAllowed(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(MOTION_QUERY).matches;
}

function one<T extends Element = HTMLElement>(root: ParentNode, selector: string): T | null {
  return root.querySelector<T>(selector);
}

function all<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/** Scoped parallax helper shared by the three concepts. */
function parallax(root: HTMLElement, target: Element | null, from: number, to: number, scrub = 0.6) {
  if (!target) return;
  gsap.fromTo(
    target,
    { yPercent: from },
    {
      yPercent: to,
      ease: "none",
      scrollTrigger: {
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        scrub,
      },
    },
  );
}

/* ------------------------------------------------------------------ */
/* 01 — The Monograph: editorial magazine spread                       */
/* ------------------------------------------------------------------ */
function initMonograph(root: HTMLElement) {
  const lines = all(root, "[data-m-line]");
  const intro = all(root, "[data-m-intro]");
  const rules = all(root, "[data-m-rule]");
  const body = all(root, "[data-m-body]");
  const frame = one(root, "[data-m-frame]");
  const img = one(root, "[data-m-img]");
  const caption = one(root, "[data-m-cap]");
  const captionRule = one(root, "[data-m-cap-rule]");
  const ghost = one<HTMLElement>(root, "[data-m-ghost]");
  const rail = one(root, "[data-m-rail]");

  gsap.set(lines, { yPercent: 114 });
  gsap.set(intro, { y: 16, opacity: 0 });
  gsap.set(rules, { scaleX: 0, transformOrigin: "left center" });
  gsap.set(body, { y: 26, opacity: 0 });
  gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(img, { scale: 1.24 });
  gsap.set(caption, { y: 14, opacity: 0 });
  gsap.set(captionRule, { scaleX: 0, transformOrigin: "left center" });
  if (ghost) gsap.set(ghost, { opacity: 0 });
  if (rail) gsap.set(rail, { opacity: 0 });
  root.dataset.anim = "on";

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: { trigger: root, start: "top 74%", once: true },
  });

  tl.to(intro, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0)
    .to(rules, { scaleX: 1, duration: 1, ease: "power3.inOut", stagger: 0.1 }, 0.1)
    .to(lines, { yPercent: 0, duration: 1.2, stagger: 0.11, ease: "power4.out" }, 0.18)
    .to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.45, ease: "power4.inOut" }, 0.28)
    .to(img, { scale: 1.08, duration: 1.9, ease: "power3.out" }, 0.28)
    .to(body, { y: 0, opacity: 1, duration: 0.95, stagger: 0.1 }, 0.55)
    .to(caption, { y: 0, opacity: 1, duration: 0.7 }, 0.85)
    .to(captionRule, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, 0.85);

  if (ghost) tl.to(ghost, { opacity: 1, duration: 1.5, ease: "power2.out" }, 0.4);
  if (rail) tl.to(rail, { opacity: 1, duration: 1 }, 1);

  // Inner image drift + giant year drift while the section scrolls through.
  parallax(root, img, -4, 4, 0.7);
  parallax(root, ghost, 9, -7, 0.9);
}

/* ------------------------------------------------------------------ */
/* 02 — The Gallery: cinematic arch monolith + overlaid typography     */
/* ------------------------------------------------------------------ */
function initGallery(root: HTMLElement) {
  const top = all(root, "[data-g-top]");
  const lines = all(root, "[data-g-line]");
  const body = all(root, "[data-g-body]");
  const reveal = one(root, "[data-g-reveal]");
  const img = one(root, "[data-g-img]");
  const caption = one(root, "[data-g-cap]");
  const captionRule = one(root, "[data-g-cap-rule]");
  const halo = one(root, "[data-g-halo]");

  gsap.set(top, { y: 18, opacity: 0 });
  gsap.set(lines, { yPercent: 116 });
  gsap.set(body, { y: 28, opacity: 0 });
  gsap.set(reveal, { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(img, { scale: 1.32 });
  gsap.set(caption, { y: 14, opacity: 0 });
  gsap.set(captionRule, { scaleX: 0, transformOrigin: "left center" });
  if (halo) gsap.set(halo, { opacity: 0, scale: 0.86 });
  root.dataset.anim = "on";

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: { trigger: root, start: "top 72%", once: true },
  });

  tl.to(top, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0)
    .to(reveal, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut" }, 0.24)
    .to(halo, { opacity: 1, scale: 1, duration: 2, ease: "power2.out" }, 0.24)
    .to(img, { scale: 1.04, duration: 1.9, ease: "power3.out" }, 0.24)
    .to(lines, { yPercent: 0, duration: 1.25, stagger: 0.1, ease: "power4.out" }, 0.34)
    .to(body, { y: 0, opacity: 1, duration: 0.95, stagger: 0.1 }, 0.76)
    .to(caption, { y: 0, opacity: 1, duration: 0.7 }, 0.95)
    .to(captionRule, { scaleX: 1, duration: 0.85, ease: "power3.inOut" }, 0.95);

  parallax(root, img, -4.5, 4.5, 0.7);
}

/* ------------------------------------------------------------------ */
/* 03 — The Salon: champagne heritage editorial                        */
/* ------------------------------------------------------------------ */
function initSalon(root: HTMLElement) {
  const top = all(root, "[data-s-top]");
  const lines = all(root, "[data-s-line]");
  const body = all(root, "[data-s-body]");
  const reveal = one(root, "[data-s-reveal]");
  const img = one(root, "[data-s-img]");
  const frame = one(root, "[data-s-frame]");
  const stamp = one(root, "[data-s-stamp]");
  const caption = one(root, "[data-s-cap]");
  const captionRule = one(root, "[data-s-cap-rule]");

  gsap.set(top, { y: 18, opacity: 0 });
  gsap.set(lines, { yPercent: 114, rotate: 2.2 });
  gsap.set(body, { y: 26, opacity: 0 });
  gsap.set(reveal, { clipPath: "circle(0% at 50% 46%)" });
  gsap.set(img, { scale: 1.26 });
  gsap.set(frame, { opacity: 0, x: -20, y: 20 });
  gsap.set(stamp, { opacity: 0, xPercent: -7 });
  gsap.set(caption, { y: 12, opacity: 0 });
  gsap.set(captionRule, { scaleX: 0, transformOrigin: "left center" });
  root.dataset.anim = "on";

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: { trigger: root, start: "top 74%", once: true },
  });

  tl.to(top, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0)
    .to(frame, { opacity: 1, x: 0, y: 0, duration: 1, ease: "power3.out" }, 0.14)
    .to(reveal, { clipPath: "circle(86% at 50% 46%)", duration: 1.55, ease: "power3.inOut" }, 0.22)
    .to(img, { scale: 1.07, duration: 1.9, ease: "power3.out" }, 0.22)
    .to(stamp, { opacity: 1, xPercent: 0, duration: 1.25, ease: "power3.out" }, 0.55)
    .to(lines, { yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.1, ease: "power4.out" }, 0.36)
    .to(body, { y: 0, opacity: 1, duration: 0.95, stagger: 0.1 }, 0.74)
    .to(caption, { y: 0, opacity: 1, duration: 0.7 }, 0.92)
    .to(captionRule, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, 0.92);

  parallax(root, img, -3.5, 3.5, 0.7);
  parallax(root, stamp, 7, -7, 0.9);
}

export function initAboutConcepts() {
  if (typeof window === "undefined" || !motionAllowed()) return;

  const roots = all<HTMLElement>(document, "[data-abh-concept]");
  if (!roots.length) return;

  gsap.registerPlugin(ScrollTrigger);

  const inits: Record<string, (root: HTMLElement) => void> = {
    monograph: initMonograph,
    gallery: initGallery,
    salon: initSalon,
  };

  roots.forEach((root) => {
    const init = inits[root.dataset.abhConcept || ""];
    if (!init) return;
    try {
      init(root);
    } catch {
      delete root.dataset.anim;
    }
  });

  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && "ready" in document.fonts) {
    document.fonts.ready.then(refresh).catch(() => {});
  }
  window.addEventListener("load", refresh, { once: true });
}

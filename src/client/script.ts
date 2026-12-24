const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const desktopPointer = "(hover: hover) and (pointer: fine)";

if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

function splitHeading(heading: HTMLElement) {
  const text = heading.textContent!.trim();
  const words = text.split(/\s+/);
  const fragment = document.createDocumentFragment();
  let letterIndex = 0;

  words.forEach((word, wordIndex) => {
    if (wordIndex > 0) fragment.append(" ");
    const wordSpan = document.createElement("span");
    wordSpan.className = "reveal-word";
    wordSpan.setAttribute("aria-hidden", "true");

    for (const character of word) {
      const letter = document.createElement("span");
      letter.className = "reveal-letter";
      letter.style.setProperty("--letter-delay", `${letterIndex * 22}ms`);
      letter.textContent = character;
      wordSpan.append(letter);
      letterIndex += 1;
    }

    fragment.append(wordSpan);
  });

  if (!heading.hasAttribute("aria-hidden")) heading.setAttribute("aria-label", text);
  heading.replaceChildren(fragment);
}

function setupReviews(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".reviews-stage");
  const cards = stage ? Array.from(stage.querySelectorAll<HTMLElement>(".review-card")) : [];
  const pagination = section.querySelector<HTMLElement>(".reviews-pagination");
  const pageList = section.querySelector<HTMLElement>(".reviews-page-buttons");
  const previous = section.querySelector<HTMLButtonElement>("[data-reviews-prev]");
  const next = section.querySelector<HTMLButtonElement>("[data-reviews-next]");
  const pageStatus = section.querySelector<HTMLElement>("[data-reviews-status]");
  if (!stage || cards.length === 0 || !pagination || !pageList || !previous || !next || !pageStatus) return;

  const wideQuery = matchMedia("(min-width: 961px)");
  const tabletQuery = matchMedia("(min-width: 641px)");
  const animationsSupported = typeof Element.prototype.animate === "function";
  const pageSizeForViewport = () => wideQuery.matches ? 6 : tabletQuery.matches ? 4 : 3;

  let pageSize = pageSizeForViewport();
  let page = 0;
  let entered = false;
  let animations: Animation[] = [];
  let observer: IntersectionObserver | null = null;
  let pageButtons: HTMLButtonElement[] = [];

  const pageCount = () => Math.ceil(cards.length / pageSize);
  const shouldAnimate = () => animationsSupported && !reducedMotion.matches;

  function cancelEntrance() {
    animations.forEach((animation) => animation.cancel());
    animations = [];
  }

  function createEntrance() {
    const start = page * pageSize;
    const visible = cards.slice(start, start + pageSize);
    const cardDuration = 620;
    const cardStagger = 70;
    const starDuration = 300;
    const starStagger = 22;
    const cardsEnd = (visible.length - 1) * cardStagger + cardDuration;
    const starStart = cardsEnd + 120;
    let starIndex = 0;

    visible.forEach((card, cardIndex) => {
      animations.push(card.animate([
        { opacity: 0, transform: "translate3d(0, 46px, -24px) rotateX(-72deg)" },
        { opacity: 1, offset: .52, transform: "translate3d(0, -3px, 0) rotateX(4deg)" },
        { opacity: 1, transform: "translate3d(0, 0, 0) rotateX(0deg)" },
      ], {
        duration: cardDuration,
        delay: cardIndex * cardStagger,
        easing: "cubic-bezier(.2, .72, .22, 1)",
        fill: "backwards",
      }));

      card.querySelectorAll<HTMLElement>(".review-star").forEach((star) => {
        animations.push(star.animate([
          { opacity: 0, transform: "translateY(3px) scale(.2) rotate(-35deg)" },
          { opacity: 1, offset: .62, transform: "translateY(-1px) scale(1.28) rotate(4deg)" },
          { opacity: 1, transform: "translateY(0) scale(1) rotate(0deg)" },
        ], {
          duration: starDuration,
          delay: starStart + starIndex * starStagger,
          easing: "cubic-bezier(.2, .8, .2, 1)",
          fill: "backwards",
        }));
        starIndex += 1;
      });
    });
  }

  function armEntrance() {
    cancelEntrance();
    if (!shouldAnimate()) return;
    createEntrance();
    animations.forEach((animation) => animation.pause());
  }

  function replayEntrance() {
    cancelEntrance();
    if (!shouldAnimate()) return;
    createEntrance();
    const batch = animations;
    batch.forEach((animation) => animation.play());
    const last = batch[batch.length - 1];
    if (!last) return;
    last.addEventListener("finish", () => {
      if (animations !== batch) return;
      batch.forEach((animation) => animation.cancel());
      animations = [];
    }, { once: true });
  }

  function updateCards() {
    const start = page * pageSize;
    const end = start + pageSize;
    cards.forEach((card, index) => {
      card.hidden = index < start || index >= end;
    });
  }

  function updatePagination() {
    const pages = pageCount();
    const start = page * pageSize;
    const end = Math.min(start + pageSize, cards.length);

    if (pageButtons.length !== pages) {
      pageList!.replaceChildren();
      pageButtons = Array.from({ length: pages }, (_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "reviews-page-button";
        button.textContent = String(index + 1);
        button.setAttribute("aria-label", `Page ${index + 1} of ${pages}`);
        button.setAttribute("aria-controls", "reviews-grid");
        button.addEventListener("click", () => changePage(index));
        pageList!.append(button);
        return button;
      });
    }

    pageButtons.forEach((button, index) => {
      if (index === page) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });

    previous!.setAttribute("aria-disabled", String(page === 0));
    next!.setAttribute("aria-disabled", String(page === pages - 1));
    pageStatus!.textContent = `Page ${page + 1} of ${pages} · Showing ${start + 1}–${end} of ${cards.length} reviews`;
  }

  function changePage(target: number) {
    const bounded = Math.max(0, Math.min(pageCount() - 1, target));
    if (bounded === page) return;

    const paginationTop = pagination!.getBoundingClientRect().top;
    page = bounded;
    updateCards();
    updatePagination();

    if (!entered) {
      entered = true;
      observer?.disconnect();
      observer = null;
    }
    replayEntrance();

    const moved = pagination!.getBoundingClientRect().top - paginationTop;
    if (Math.abs(moved) > 1) window.scrollBy(0, moved);
  }

  function updatePageSize() {
    const nextSize = pageSizeForViewport();
    if (nextSize === pageSize) return;
    const firstVisible = page * pageSize;
    pageSize = nextSize;
    page = Math.min(Math.floor(firstVisible / pageSize), pageCount() - 1);
    updateCards();
    updatePagination();
    if (!entered && shouldAnimate()) armEntrance();
  }

  function handleMotionChange() {
    if (reducedMotion.matches) {
      cancelEntrance();
    } else if (!entered) {
      armEntrance();
    }
  }

  updateCards();
  updatePagination();
  pagination.hidden = false;
  section.setAttribute("data-reviews-ready", "");

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver((entries) => {
      if (entered || !entries.some((entry) => entry.isIntersecting)) return;
      entered = true;
      observer?.disconnect();
      observer = null;
      replayEntrance();
    }, { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    observer.observe(stage);
    if (shouldAnimate()) armEntrance();
  } else {
    entered = true;
    replayEntrance();
  }

  previous.addEventListener("click", () => {
    if (page > 0) changePage(page - 1);
  });
  next.addEventListener("click", () => {
    if (page < pageCount() - 1) changePage(page + 1);
  });
  wideQuery.addEventListener("change", updatePageSize);
  tabletQuery.addEventListener("change", updatePageSize);
  reducedMotion.addEventListener("change", handleMotionChange);
}

function showOnEntry(entries: IntersectionObserverEntry[], observer: IntersectionObserver) {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    (target as HTMLElement).dataset.enter = "shown";
    observer.unobserve(target);
  }
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(showOnEntry, { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
    if (element.dataset.reveal === "heading") splitHeading(element);
    element.dataset.enter = "waiting";
    observer.observe(element);
  });
}

const introPhoto = document.querySelector<HTMLImageElement>(".about-intro__photo");
if (introPhoto) {
  const hidePhoto = () => { introPhoto.hidden = true; };
  if (introPhoto.complete && !introPhoto.naturalWidth) hidePhoto();
  else introPhoto.addEventListener("error", hidePhoto, { once: true });
}

function setupStory(section: HTMLElement) {
  if (!window.gsap || !window.ScrollTrigger) return;

  const house = section.querySelector<SVGSVGElement>(".story-house")!;
  const parts = Array.from(section.querySelectorAll<SVGGElement>("[data-house-part]"));
  const range = section.querySelector<HTMLElement>('[data-story-act="range"]')!;
  const age = section.querySelector<HTMLElement>('[data-story-act="age"]')!;
  const brands = section.querySelector<HTMLElement>('[data-story-act="brands"]')!;
  const items = Array.from(section.querySelectorAll<HTMLElement>("[data-range]"));
  const tiles = Array.from(section.querySelectorAll<HTMLElement>(".story-brand-tile"));
  const invitation = section.querySelector<HTMLElement>(".story-invitation")!;
  const partFor = (item: HTMLElement) => parts.find((part) => part.dataset.housePart === item.dataset.range)!;
  const motionElements = [
    house, ...parts, range, range.querySelector<HTMLElement>(".story-range-heading")!, ...items,
    age, brands,
    ...brands.querySelectorAll<HTMLElement>(".story-eyebrow, .story-brands-title"), ...tiles, invitation
  ];
  function clearMotionStyles() {
    motionElements.forEach((element) => {
      ["opacity", "transform", "translate", "rotate", "scale"].forEach((property) => {
        element.style.removeProperty(property);
      });
      if (!element.getAttribute("style")) element.removeAttribute("style");
    });
  }

  const mm = gsap.matchMedia();

  // All three acts share one pin. Every value belongs to this media context,
  // so a resize or motion-preference change restores the readable flow layout.
  mm.add({
    motion: "(prefers-reduced-motion: no-preference)",
    cinematic: `${desktopPointer} and (min-width: 761px) and (min-height: 481px)`
  }, ({ conditions }) => {
    if (!conditions!.motion) return;
    if (!conditions!.cinematic) {
      items.forEach((item) => {
        gsap.fromTo(partFor(item), { opacity: 0.2 }, {
          opacity: 1,
          duration: 0.4,
          scrollTrigger: { trigger: item, start: "top 92%", once: true }
        });
      });
      gsap.fromTo(tiles, { opacity: 0, rotationX: -75 }, {
        opacity: 1, rotationX: 0, scale: 1, duration: 0.65, stagger: { amount: 0.45 },
        ease: "power2.out",
        scrollTrigger: { trigger: section.querySelector(".story-brand-wall")!, start: "top 90%", once: true }
      });
      return clearMotionStyles;
    }

    const YEARS_AT = 6.4;
    const BRANDS_AT = YEARS_AT + 1.55;
    const INVITATION_AT = BRANDS_AT + 1.65;
    const CONTACT_AT = INVITATION_AT + 0.45;
    const TOTAL = CONTACT_AT + 0.6;
    const contactLinks = document.querySelectorAll('a[href="#contact"]');
    let activeAct: HTMLElement | undefined;

    function showAct(act: HTMLElement) {
      if (act === activeAct) return;
      activeAct = act;
      [range, age, brands].forEach((element) => { element.inert = element !== act; });
    }

    section.dataset.storyMode = "cinematic";
    showAct(range);
    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate(this: gsap.core.Timeline) {
        const time = this.time();
        showAct(time < YEARS_AT ? range : time < BRANDS_AT ? age : brands);
        const hideInvitation = time < INVITATION_AT;
        if (invitation.inert !== hideInvitation) invitation.inert = hideInvitation;
      },
      scrollTrigger: {
        id: "heera-story",
        trigger: section,
        start: () => {
          // Measure before pinning, ignoring the invitation's animated translation.
          const clearance = brands.clientHeight - invitation.offsetTop - invitation.offsetHeight;
          section.style.setProperty("--story-clearance", `${clearance}px`);
          return "top top";
        },
        end: () => `+=${window.innerHeight * 0.8 * TOTAL}`,
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });
    const trigger = timeline.scrollTrigger!;

    timeline
      .set(parts, { opacity: 0.2 }, 0)
      .set([age, brands, invitation], { opacity: 0 }, 0)
      .fromTo(range.querySelector(".story-range-heading"), { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" }, 0);

    items.forEach((item, index) => {
      const at = 0.4 + index * 0.64;
      timeline.addLabel(`range-${item.dataset.range}`, at)
        .fromTo(item, { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" }, at)
        .to(partFor(item), { opacity: 1, duration: 0.25 }, at);
      if (index < items.length - 1) {
        timeline.to(item, { opacity: 0, y: -14, duration: 0.15 }, at + 0.47);
      }
    });

    timeline
      .to(range, { opacity: 0, y: -24, duration: 0.3 }, 6.25)
      .to(house, { opacity: 0.32, duration: 0.4 }, 6.25)
      .addLabel("years", YEARS_AT)
      .set(age, { opacity: 1 }, YEARS_AT)
      .to(age, { opacity: 0, y: -32, duration: 0.4 }, BRANDS_AT - 0.2)
      .to(house, { opacity: 0.16, duration: 0.4 }, BRANDS_AT - 0.2)
      .set(brands, { opacity: 1 }, BRANDS_AT)
      .fromTo(brands.querySelectorAll(".story-eyebrow, .story-brands-title"),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" }, BRANDS_AT)
      .addLabel("brands", BRANDS_AT + 0.4)
      .fromTo(tiles, { opacity: 0, rotationX: -90, scale: 0.92 },
        { opacity: 1, rotationX: 0, scale: 1, duration: 0.7, stagger: { amount: 0.55 }, ease: "power2.out" }, "brands")
      .fromTo(invitation, { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, INVITATION_AT)
      .addLabel("contact", CONTACT_AT)
      .to({}, { duration: TOTAL - CONTACT_AT }, CONTACT_AT);

    function goToContact(event: Event) {
      event.preventDefault();
      window.scrollTo({ top: trigger.labelToScroll("contact"), behavior: "smooth" });
    }

    contactLinks.forEach((link) => link.addEventListener("click", goToContact));
    return () => {
      contactLinks.forEach((link) => link.removeEventListener("click", goToContact));
      [range, age, brands].forEach((element) => { element.inert = false; });
      invitation.inert = false;
      delete section.dataset.storyMode;
      section.style.removeProperty("--story-clearance");
      clearMotionStyles();
    };
  });
}

function setupShowroomVisit(section: HTMLElement) {
  const tiltEnabled = matchMedia(`${desktopPointer} and (min-width: 761px) and (prefers-reduced-motion: no-preference)`);
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
      requestAnimationFrame(() => showOnEntry(entries, observer));
    }, { rootMargin: "0px 0px -24px 0px" })
    : null;

  section.querySelectorAll<HTMLElement>(".showroom-visit-item").forEach((item) => {
    if (observer) {
      item.dataset.enter = "waiting";
      observer.observe(item);
    }

    const card = item.querySelector<HTMLElement>(".showroom-visit-card")!;
    item.addEventListener("pointermove", (event) => {
      if (!tiltEnabled.matches || event.pointerType !== "mouse") return;
      // Measure the stationary wrapper so the tilt cannot shift its own input.
      const bounds = item.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      card.style.setProperty("--tilt-x", `${(y - .5) * 10}deg`);
      card.style.setProperty("--tilt-y", `${(.5 - x) * 10}deg`);
    });

    item.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });
}

/* About Monograph: editorial intro placed right under the hero. */
function setupMonograph(section: HTMLElement) {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion.matches) return;

  const lines = Array.from(section.querySelectorAll<HTMLElement>("[data-m-line]"));
  const intro = Array.from(section.querySelectorAll<HTMLElement>("[data-m-intro]"));
  const rules = Array.from(section.querySelectorAll<HTMLElement>("[data-m-rule]"));
  const body = Array.from(section.querySelectorAll<HTMLElement>("[data-m-body]"));
  const frame = section.querySelector<HTMLElement>("[data-m-frame]");
  const img = section.querySelector<HTMLElement>("[data-m-img]");
  const caption = section.querySelector<HTMLElement>("[data-m-cap]");
  const captionRule = section.querySelector<HTMLElement>("[data-m-cap-rule]");
  const ghost = section.querySelector<HTMLElement>("[data-m-ghost]");
  const rail = section.querySelector<HTMLElement>("[data-m-rail]");
  if (!frame || !img || !lines.length) return;

  gsap.set(lines, { yPercent: 114 });
  gsap.set(intro, { y: 16, opacity: 0 });
  gsap.set(rules, { scaleX: 0, transformOrigin: "left center" });
  gsap.set(body, { y: 26, opacity: 0 });
  gsap.set(frame, { clipPath: "inset(100% 0% 0% 0%)" });
  gsap.set(img, { scale: 1.24 });
  if (caption) gsap.set(caption, { y: 14, opacity: 0 });
  if (captionRule) gsap.set(captionRule, { scaleX: 0, transformOrigin: "left center" });
  if (ghost) gsap.set(ghost, { opacity: 0 });
  if (rail) gsap.set(rail, { opacity: 0 });
  section.dataset.anim = "on";

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    scrollTrigger: { trigger: section, start: "top 74%", once: true },
  });

  tl.to(intro, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0)
    .to(rules, { scaleX: 1, duration: 1, ease: "power3.inOut", stagger: 0.1 }, 0.1)
    .to(lines, { yPercent: 0, duration: 1.2, stagger: 0.11, ease: "power4.out" }, 0.18)
    .to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.45, ease: "power4.inOut" }, 0.28)
    .to(img, { scale: 1.08, duration: 1.9, ease: "power3.out" }, 0.28)
    .to(body, { y: 0, opacity: 1, duration: 0.95, stagger: 0.1 }, 0.55);

  if (caption) tl.to(caption, { y: 0, opacity: 1, duration: 0.7 }, 0.85);
  if (captionRule) tl.to(captionRule, { scaleX: 1, duration: 0.8, ease: "power3.inOut" }, 0.85);
  if (ghost) tl.to(ghost, { opacity: 1, duration: 1.5, ease: "power2.out" }, 0.4);
  if (rail) tl.to(rail, { opacity: 1, duration: 1 }, 1);

  // Subtle drift of the image and outlined year while the section crosses the viewport.
  const scrubTrigger = { trigger: section, start: "top bottom", end: "bottom top" };
  gsap.fromTo(img, { yPercent: -4 }, {
    yPercent: 4, ease: "none", scrollTrigger: { ...scrubTrigger, scrub: 0.7 }
  });
  if (ghost) {
    gsap.fromTo(ghost, { yPercent: 9 }, {
      yPercent: -7, ease: "none", scrollTrigger: { ...scrubTrigger, scrub: 0.9 }
    });
  }

  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && "ready" in document.fonts) {
    document.fonts.ready.then(refresh).catch(() => {});
  }
  window.addEventListener("load", refresh, { once: true });
}

document.querySelectorAll<HTMLElement>("[data-awards]").forEach(setupAwards);
document.querySelectorAll<HTMLElement>("[data-story]").forEach(setupStory);
document.querySelectorAll<HTMLElement>("[data-showroom-visit]").forEach(setupShowroomVisit);
document.querySelectorAll<HTMLElement>("[data-reviews]").forEach(setupReviews);
document.querySelectorAll<HTMLElement>(".abh-m[data-abh-concept='monograph']").forEach(setupMonograph);

function setupAwards(section: HTMLElement) {
  const awards = window.AWARDS ?? [];
  if (!awards.length) return;

  const stage = section.querySelector<HTMLElement>(".awards-stage")!;
  const template = section.querySelector<HTMLTemplateElement>("[data-award-template]")!;
  const status = section.querySelector("[data-award-status]")!;
  const controls = section.querySelector<HTMLElement>(".awards-controls")!;
  const numbers = controls.querySelector(".awards-numbers")!;
  const previous = controls.querySelector<HTMLButtonElement>("[data-award-prev]")!;
  const next = controls.querySelector<HTMLButtonElement>("[data-award-next]")!;
  const dialog = section.querySelector<HTMLDialogElement>(".awards-dialog")!;
  const dialogClose = dialog.querySelector("button")!;
  const dialogImage = dialog.querySelector("img")!;
  const dialogTitle = dialog.querySelector("h3")!;
  const description = dialog.querySelector<HTMLElement>("[data-award-description]")!;
  const original = dialog.querySelector<HTMLAnchorElement>("[data-award-original]")!;
  const view = dialog.querySelector<HTMLAnchorElement>("[data-award-view]")!;
  let selected = 0;
  let swipe: { id: number; x: number; y: number } | undefined;
  let ignoreTap = false;

  const awardLabel = (award: Award) => award.year ? `${award.title}, ${award.year}` : award.title;

  function loadCertificate(img: HTMLImageElement, source: string, fallback?: string) {
    const message = img.nextElementSibling as HTMLElement;
    img.hidden = false;
    message.hidden = true;
    img.onerror = () => {
      if (fallback && img.getAttribute("src") !== fallback) {
        img.src = fallback;
      } else {
        img.hidden = true;
        message.hidden = false;
      }
    };
    img.src = source;
  }

  const slides = awards.map((award, index) => {
    const slide = template.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
    const image = slide.querySelector("img")!;
    image.alt = award.alt;
    image.loading = "lazy";
    slide.querySelector("strong")!.textContent = award.title;
    slide.addEventListener("click", (event) => {
      if (ignoreTap && event.detail) return;
      if (selected === index) openCertificate();
      else select(index);
    });
    loadCertificate(image, award.image, award.imageLarge);
    stage.append(slide);
    return slide;
  });

  const numberButtons = awards.map((award, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(index + 1);
    button.setAttribute("aria-label", `Select ${awardLabel(award)}`);
    button.setAttribute("aria-controls", stage.id);
    button.addEventListener("click", () => select(index));
    numbers.append(button);
    return button;
  });

  function renderAward() {
    slides.forEach((slide, index) => {
      let offset = index - selected;
      if (Math.abs(offset) > awards.length / 2) offset -= Math.sign(offset) * awards.length;

      const active = offset === 0;
      const side = offset < 0 ? "left" : "right";
      const offstage = Math.abs(offset) > 1;
      slide.dataset.position = active ? "center" : `${offstage ? "off-" : ""}${side}`;
      slide.inert = offstage;
      slide.tabIndex = active ? 0 : -1;
      if (active) slide.setAttribute("aria-haspopup", "dialog");
      else slide.removeAttribute("aria-haspopup");
      const award = awards[index];
      slide.setAttribute("aria-label", `${active ? "Enlarge" : "Select"} ${awardLabel(award)}`);
      if (active) numberButtons[index].setAttribute("aria-current", "true");
      else numberButtons[index].removeAttribute("aria-current");
    });

    const award = awards[selected];
    status.textContent = `${awardLabel(award)}. ${selected + 1} of ${awards.length}.`;
  }

  function select(index: number) {
    if (index === selected || dialog.open) return;
    const restoreFocus = stage.contains(document.activeElement);
    selected = index;
    renderAward();
    if (restoreFocus) slides[selected].focus({ preventScroll: true });
  }

  function step(direction: number) {
    select((selected + direction + awards.length) % awards.length);
  }

  function openCertificate() {
    if (dialog.open) return;
    const award = awards[selected];
    dialogTitle.textContent = awardLabel(award);
    dialogImage.alt = award.alt;
    description.textContent = [award.givenBy && `Given by ${award.givenBy}.`, award.line].filter(Boolean).join(" ");
    description.hidden = !description.textContent;
    view.hidden = !award.url;
    if (award.url) view.href = award.url;
    original.hidden = true;
    dialogImage.onload = () => {
      original.href = dialogImage.currentSrc;
      original.hidden = dialogImage.currentSrc.startsWith("data:");
    };
    loadCertificate(dialogImage, award.imageLarge || award.image, award.image);
    dialog.showModal();
  }

  if (awards.length > 1) {
    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    section.addEventListener("keydown", (event) => {
      if (dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    });
    stage.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary) return;
      ignoreTap = false;
      if (event.pointerType !== "mouse") {
        swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    });
    stage.addEventListener("pointercancel", () => { swipe = undefined; });
    stage.addEventListener("pointerup", (event) => {
      if (swipe?.id !== event.pointerId) return;
      const x = event.clientX - swipe.x;
      const y = event.clientY - swipe.y;
      swipe = undefined;
      if (Math.abs(x) < 45 || Math.abs(x) <= Math.abs(y) * 1.25) return;
      ignoreTap = true;
      step(x < 0 ? 1 : -1);
    });
  }
  dialogClose.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => slides[selected].focus({ preventScroll: true }));
  previous.hidden = next.hidden = awards.length === 1;
  renderAward();
  section.querySelector<HTMLElement>("[data-award-empty]")!.hidden = true;
  stage.hidden = false;
  controls.hidden = false;
}

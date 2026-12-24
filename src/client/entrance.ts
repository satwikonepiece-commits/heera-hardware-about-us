// Run inline with the header so the doors cover the first paint, even while
// the rest of the page and its deferred scripts are still loading.
(() => {
  const root = document.documentElement;
  const doors = document.querySelector<HTMLElement>(".heera-entrance")!;
  const sign = document.querySelector<HTMLElement>(".heera-logo-link")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches) {
    doors.remove();
    return;
  }

  const events = new AbortController();
  const { signal } = events;
  const finish = () => {
    events.abort();
    clearTimeout(startDeadline);
    clearTimeout(failsafe);
    doors.remove();
    delete root.dataset.heeraEntrance;
    root.style.removeProperty("scrollbar-gutter");
    document.body.inert = false;
  };

  const start = () => {
    if (signal.aborted) return;
    clearTimeout(startDeadline);
    // Paint the closed doors before advancing the timeline on a busy load.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!signal.aborted) root.dataset.heeraEntrance = "playing";
    }));
  };

  // Bound the wait for the high-resolution emblem and always release the
  // scroll lock if a stylesheet or animation fails to load.
  const startDeadline = window.setTimeout(start, 600);
  const failsafe = window.setTimeout(finish, 5000);
  motion.addEventListener("change", finish, { signal });
  window.addEventListener("pagehide", finish, { signal });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Tab") finish();
  }, { signal });
  sign.addEventListener("animationend", finish, { signal });
  sign.addEventListener("animationcancel", finish, { signal });

  // ScrollTrigger measures the sections below the hero during the entrance.
  // Reserve a gutter only on browsers where scrollbars take up layout space.
  root.style.overflowY = "scroll";
  const gutter = window.innerWidth - root.clientWidth;
  if (gutter > 0) {
    root.style.scrollbarGutter = "stable";
    doors.style.setProperty("--gutter", `${gutter}px`);
  }
  root.style.removeProperty("overflow-y");

  document.body.inert = true;
  root.dataset.heeraEntrance = "loading";
  doors.hidden = false;
  doors.querySelector("img")!.decode().then(start, start);
})();

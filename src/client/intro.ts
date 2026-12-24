(() => {
  const intro = document.querySelector<HTMLElement>(".about-intro");
  if (!intro || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  intro.dataset.enter = "waiting";
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    // Give the hidden state a chance to paint before starting the reveal on load.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { intro.dataset.enter = "shown"; });
    });
  });
  observer.observe(intro);
})();

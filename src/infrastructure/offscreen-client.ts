// Pauses infinite CSS loops while their box is off screen (tracks/web-astro/TRACK.md).
// The script sets data-offscreen on each matched element. CSS pauses the animation from that flag.
// Without IntersectionObserver the loops keep running, which is the safe default.
export function pauseWhenOffscreen(selector: string): void {
  if (!("IntersectionObserver" in window)) {
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
    }
  });
  for (const element of document.querySelectorAll(selector)) {
    if (!element.hasAttribute("data-offscreen-ready")) {
      element.setAttribute("data-offscreen-ready", "");
      observer.observe(element);
    }
  }
}

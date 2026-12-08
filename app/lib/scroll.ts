/**
 * Scroll an element into view. Glides smoothly unless the visitor has asked
 * their device for reduced motion, in which case it jumps straight there.
 *
 * CSS `scroll-behavior` (see globals.css) covers plain `#anchor` links, but a
 * JS `scrollIntoView({ behavior: "smooth" })` ignores that media query, so
 * every scripted scroll on the site goes through here.
 */
export function scrollToElement(el: Element | null | undefined, block: ScrollLogicalPosition = "start") {
  if (!el) return;
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block });
}

export function scrollToId(id: string, block: ScrollLogicalPosition = "start") {
  scrollToElement(document.getElementById(id), block);
}

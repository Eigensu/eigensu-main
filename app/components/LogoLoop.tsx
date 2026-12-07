import type { CSSProperties, ReactNode } from "react";

/* ── Client logo loop ────────────────────────────────────────────────────
   Shared marquee for the home page and /projects.

   Why it is built this way (Dec 2026 fix for lag and logos vanishing on
   iPhone Safari):
   - Logos are pre-tinted cream files in /public/clientlogos/cream, so no
     CSS `filter` runs on moving images. The old 8-step filter chain on
     every <img> made Safari repaint the strip every frame.
   - Two identical groups each slide by -100% of their own width. That
     keeps each GPU layer half as wide as one long track (very wide layers
     are what Safari drops, which made the loop disappear), and the seam
     always lines up because each group carries its own trailing gap.
   - width/height attributes reserve space before images load, so the
     loop distance never changes mid-animation.
   Styles live in globals.css under `.logo-loop`. */

export type LoopLogo = {
  src: string;
  alt: string;
  /** Intrinsic pixel size of the file, used for aspect ratio. */
  w: number;
  h: number;
  /** Rendered CSS height. */
  height: string;
};

export function LogoLoop({
  logos,
  direction = "left",
  duration,
  gap = 48,
  extra,
}: {
  logos: LoopLogo[];
  direction?: "left" | "right";
  duration: number;
  gap?: number;
  extra?: ReactNode;
}) {
  const style = { "--loop-duration": `${duration}s`, "--loop-gap": `${gap}px` } as CSSProperties;
  const group = (hidden: boolean) => (
    <div className="logo-loop__group" aria-hidden={hidden || undefined}>
      {/* eslint-disable @next/next/no-img-element */}
      {logos.map((l) => (
        <img key={l.src} src={l.src} alt={hidden ? "" : l.alt} width={l.w} height={l.h} decoding="async" draggable={false} style={{ height: l.height }} />
      ))}
      {/* eslint-enable @next/next/no-img-element */}
      {extra}
    </div>
  );
  return (
    <div className="logo-loop" data-direction={direction} style={style}>
      {group(false)}
      {group(true)}
    </div>
  );
}

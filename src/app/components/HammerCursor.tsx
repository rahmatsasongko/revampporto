import { useEffect, useRef } from "react";
import hammer from "@/imports/qa-mascot/hammer-cursor.webp";

const SIZE = 64;
// Click point = centre of the hammer's striking face (px inside the SIZE box).
const HOT_X = 11;
const HOT_Y = 29;

// Comic impact art, matching the hammer sticker: yellow fill, orange outline.
const INK = 'fill="#ffd23f" stroke="#f08a24" stroke-linejoin="round"';
const SPARKLE = "M0-7C1-2 2-1 7 0C2 1 1 2 0 7C-1 2-2 1-7 0C-2-1-1-2 0-7Z";

/** Spiky burst polygon with uneven spikes, centred on 0,0. */
function burstPoints() {
  return Array.from({ length: 14 }, (_, i) => {
    const r = i % 2 ? 11 : 24 + Math.random() * 6;
    const a = (i / 14) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
}

/** Absolutely placed SVG of `size`px centred on its parent's origin. */
function piece(parent: HTMLElement, size: number, body: string) {
  const d = document.createElement("div");
  d.style.cssText = `position:absolute;left:${-size / 2}px;top:${-size / 2}px`;
  d.innerHTML = `<svg width="${size}" height="${size}" viewBox="${-size / 2} ${-size / 2} ${size} ${size}" style="display:block;overflow:visible">${body}</svg>`;
  parent.appendChild(d);
  return d;
}

/** One-shot burst + flying sparkles at a viewport point; removes itself. */
function impact(x: number, y: number) {
  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  root.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:2147483646`;
  document.body.appendChild(root);

  const tilt = Math.random() * 40 - 20;
  piece(root, 64, `<polygon points="${burstPoints()}" ${INK} stroke-width="2.5"/>`).animate(
    [
      { transform: `rotate(${tilt}deg) scale(0.2)`, opacity: 1 },
      { transform: `rotate(${tilt}deg) scale(1.1)`, opacity: 1, offset: 0.35 },
      { transform: `rotate(${tilt}deg) scale(1)`, opacity: 0 },
    ],
    { duration: 420, easing: "ease-out" },
  );

  const start = Math.random() * 90;
  for (let i = 0; i < 4; i++) {
    const a = ((start + i * 90 + Math.random() * 30) * Math.PI) / 180;
    const d = 34 + Math.random() * 14;
    const [dx, dy] = [Math.cos(a) * d, Math.sin(a) * d];
    piece(root, 14, `<path d="${SPARKLE}" ${INK} stroke-width="1.5"/>`).animate(
      [
        { transform: "translate(0, 0) scale(0.4)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.15}px, ${dy * 1.15}px) scale(0.6)`, opacity: 0 },
      ],
      { duration: 520, easing: "ease-out" },
    );
  }
  window.setTimeout(() => root.remove(), 600);
}

/**
 * Replaces the mouse cursor with a hammer that swings down on every press.
 * Mouse only: touch devices have no cursor, so they keep native behaviour.
 */
export function HammerCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const box = ref.current!;
    const img = box.firstElementChild as HTMLElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("hammer-cursor");

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      box.style.transform = `translate3d(${e.clientX - HOT_X}px, ${e.clientY - HOT_Y}px, 0)`;
      box.style.opacity = "1";
    };
    // Wind up (head lifts), slam past the target, settle back.
    const swing = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduce) return;
      img.animate(
        [
          { transform: "rotate(0deg)", easing: "ease-out" },
          { transform: "rotate(30deg)", offset: 0.35, easing: "ease-in" },
          { transform: "rotate(-10deg)", offset: 0.6, easing: "ease-out" },
          { transform: "rotate(0deg)" },
        ],
        { duration: 300 },
      );
      const { clientX: x, clientY: y } = e;
      window.setTimeout(() => impact(x, y), 160); // when the face reaches the click point
    };
    const hide = () => (box.style.opacity = "0");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", swing);
    root.addEventListener("mouseleave", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", swing);
      root.removeEventListener("mouseleave", hide);
      root.classList.remove("hammer-cursor");
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 opacity-0"
      style={{ width: SIZE, height: SIZE, zIndex: 2147483647 }}
    >
      {/* Pivot at the grip near the end of the handle. */}
      <img
        src={hammer}
        alt=""
        draggable={false}
        className="h-full w-full"
        style={{ transformOrigin: "79% 85%" }}
      />
    </div>
  );
}

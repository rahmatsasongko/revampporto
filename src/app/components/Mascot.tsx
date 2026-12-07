import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/** Eye box in % of the pose image, used to draw a blinking eyelid over it. */
export type Eye = { left: number; top: number; width: number; height: number };

/**
 * Decorative chibi mascot: floats while idle, leans/looks toward the cursor,
 * perks up when the cursor comes close, and swaps to `hoverPose` on hover/tap.
 * Size and placement come from `className` (it must set a height).
 */
export function Mascot({
  pose,
  hoverPose,
  className = "",
  from = "right",
  eyes,
  eager = false,
}: {
  pose: string;
  hoverPose: string;
  className?: string;
  from?: "left" | "right";
  eyes?: Eye[];
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: "120px" });
  const [active, setActive] = useState(false);
  const [near, setNear] = useState(false);
  const [phase] = useState(() => -Math.random() * 4); // desync the idle float between mascots
  const tapTimer = useRef<number>();

  // Parallax: drift slightly against the scroll direction.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const parallax = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? [0, 0] : [40, -40],
  );

  // Cursor follow: lean (rotate) plus a 3D turn of the body toward the pointer.
  const spring = { stiffness: 110, damping: 14 };
  const lean = useSpring(0, spring);
  const turnY = useSpring(0, spring);
  const turnX = useSpring(0, spring);

  useEffect(() => {
    if (!inView || reduce) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const nx = Math.max(-1, Math.min(1, dx / (window.innerWidth / 2)));
        const ny = Math.max(-1, Math.min(1, dy / (window.innerHeight / 2)));
        lean.set(nx * 5);
        turnY.set(nx * 16);
        turnX.set(-ny * 8);
        setNear(Math.hypot(dx, dy) < Math.max(r.width, r.height) * 1.1);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [inView, reduce, lean, turnY, turnX]);

  useEffect(() => () => window.clearTimeout(tapTimer.current), []);

  const excited = (near || active) && !reduce;

  return (
    // w-max: an absolutely placed mascot (e.g. right-full) would otherwise shrink to 0 width
    <div ref={ref} aria-hidden className={`w-max select-none ${className}`}>
      {/* Scroll entrance (fade + scale up from the side) and parallax drift */}
      <motion.div
        className="h-full"
        style={{ y: parallax, perspective: 800 }}
        initial={{ opacity: 0, scale: 0.6, x: from === "left" ? -48 : 48 }}
        whileInView={{ opacity: 1, scale: 1, x: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        {/* Cursor follow + proximity reaction + hover/tap */}
        <motion.div
          className="h-full cursor-pointer"
          style={{
            rotate: lean,
            rotateY: turnY,
            rotateX: turnX,
            transformOrigin: "50% 90%",
          }}
          animate={excited ? { scale: 1.06, y: -6 } : { scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          onHoverStart={() => setActive(true)}
          onHoverEnd={() => setActive(false)}
          onTap={() => {
            setActive(true);
            window.clearTimeout(tapTimer.current);
            tapTimer.current = window.setTimeout(() => setActive(false), 1400);
          }}
        >
          {/* Idle float + breathing (CSS, off under reduced motion) */}
          <div
            className="mascot-float h-full"
            style={{ animationDelay: `${phase}s` }}
          >
            <div
              className={`relative h-full ${active ? "mascot-wiggle" : ""}`}
            >
              <img
                src={pose}
                alt=""
                draggable={false}
                loading={eager ? "eager" : "lazy"}
                className={`block h-full w-auto transition-opacity duration-300 ${active ? "opacity-0" : "opacity-100"}`}
              />
              <img
                src={hoverPose}
                alt=""
                draggable={false}
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
              />
              {!active &&
                eyes?.map((e, i) => (
                  <span
                    key={i}
                    className="mascot-lid absolute"
                    style={{
                      left: `${e.left}%`,
                      top: `${e.top}%`,
                      width: `${e.width}%`,
                      height: `${e.height}%`,
                      animationDelay: `${phase}s`,
                    }}
                  />
                ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

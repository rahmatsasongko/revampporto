import { useEffect, useRef, useState } from "react";

interface ScrollFrameSequenceProps {
  /** Ordered list of frame image URLs to scrub through as the user scrolls */
  frames: string[];
  /** Optional second sequence. When given, the canvas plays through `frames`,
   *  cross-dissolves into `frames2` near the seam, then continues scrubbing
   *  `frames2` — all within a single unbroken pin (no section handoff, no gap). */
  frames2?: string[];
  /** How many frames the crossfade dissolve spans at the `frames` → `frames2` seam */
  blendFrames?: number;
  /** How many viewport-heights of scroll it takes to play through all frames.
   *  Omit to auto-size the pin range to the natural height of `scrollContent`
   *  instead (so the canvas stays pinned for exactly as long as that content
   *  takes to scroll past). */
  scrollHeightVh?: number;
  /** Optional id applied to the outer section (e.g. for nav anchors) */
  id?: string;
  /** Rendered pinned together with the canvas (gradients, vignette — stays put) */
  overlay?: React.ReactNode;
  /** Rendered at the top of the section but NOT pinned — scrolls away normally
   *  while the canvas underneath stays fixed in place (e.g. hero copy, or a
   *  whole stack of content sections) */
  scrollContent?: React.ReactNode;
}

function preload(urls: string[], onEach: () => void): HTMLImageElement[] {
  return urls.map((src) => {
    const img = new Image();
    img.src = src;
    img.onload = onEach;
    return img;
  });
}

export function ScrollFrameSequence({
  frames,
  frames2,
  blendFrames = 18,
  scrollHeightVh,
  id,
  overlay,
  scrollContent,
}: ScrollFrameSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const images2Ref = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [autoHeightPx, setAutoHeightPx] = useState<number | null>(null);

  const totalFrames = frames.length + (frames2?.length ?? 0);

  // In auto-size mode, measure scrollContent's natural height so the pin range
  // matches it exactly (fixed mode is used when scrollHeightVh is provided)
  useEffect(() => {
    if (scrollHeightVh != null) return;
    const el = scrollContentRef.current;
    if (!el) return;

    const update = () => setAutoHeightPx(el.offsetHeight);
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [scrollHeightVh, scrollContent]);

  // Preload all frames (both sequences, if present)
  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;
    setLoaded(false);

    const onEach = () => {
      loadedCount += 1;
      if (!cancelled && loadedCount === totalFrames) {
        setLoaded(true);
      }
    };

    imagesRef.current = preload(frames, onEach);
    images2Ref.current = frames2 ? preload(frames2, onEach) : [];

    return () => {
      cancelled = true;
    };
  }, [frames, frames2, totalFrames]);

  // Draw one image cover-fit to the canvas, with optional opacity (for crossfades)
  const drawCover = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, alpha: number) => {
    const canvasW = ctx.canvas.width;
    const canvasH = ctx.canvas.height;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvasW / canvasH;

    let drawW: number;
    let drawH: number;
    if (imgRatio > canvasRatio) {
      drawH = canvasH;
      drawW = drawH * imgRatio;
    } else {
      drawW = canvasW;
      drawH = drawW / imgRatio;
    }

    const dx = (canvasW - drawW) / 2;
    const dy = (canvasH - drawH) / 2;

    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.globalAlpha = 1;
  };

  // Draw a given combined frame index to the canvas — plain frame, or a
  // crossfade dissolve when scrubbing through the seam between the two sets
  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const H = frames.length;

    if (!frames2 || index < H - blendFrames) {
      const img = imagesRef.current[Math.min(index, H - 1)];
      if (img?.complete && img.naturalWidth > 0) drawCover(ctx, img, 1);
      return;
    }

    if (index < H) {
      // Dissolve zone: hold the last frame of `frames`, fade in the first
      // frame of `frames2` on top as the user scrolls through the seam
      const lastImg = imagesRef.current[H - 1];
      const nextImg = images2Ref.current[0];
      const t = (index - (H - blendFrames) + 1) / blendFrames;
      if (lastImg?.complete && lastImg.naturalWidth > 0) drawCover(ctx, lastImg, 1);
      if (nextImg?.complete && nextImg.naturalWidth > 0) drawCover(ctx, nextImg, Math.min(t, 1));
      return;
    }

    const idx2 = Math.min(index - H, (frames2?.length ?? 1) - 1);
    const img2 = images2Ref.current[idx2];
    if (img2?.complete && img2.naturalWidth > 0) drawCover(ctx, img2, 1);
  };

  // Keep canvas pixel size in sync with its displayed size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      drawFrame(currentFrameRef.current);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [loaded]);

  // Drive the frame index from scroll position within the tall container
  useEffect(() => {
    if (!loaded) return;

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const scrolled = Math.min(Math.max(-rect.top, 0), total);
        const progress = total > 0 ? scrolled / total : 0;

        const frameIndex = Math.min(
          totalFrames - 1,
          Math.floor(progress * totalFrames)
        );

        if (frameIndex !== currentFrameRef.current) {
          currentFrameRef.current = frameIndex;
          drawFrame(frameIndex);
        }
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [loaded, totalFrames]);

  const sectionHeight =
    scrollHeightVh != null
      ? `${scrollHeightVh}vh`
      : autoHeightPx != null
        ? `calc(${autoHeightPx}px + 100vh)`
        : "100vh";

  return (
    <section
      id={id}
      ref={containerRef}
      className="relative"
      style={{ height: sectionHeight }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background">
            <span className="font-mono text-xs text-white/40">Loading frames…</span>
          </div>
        )}

        {/* Dark overlay to match the site's aesthetic */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "rgba(9,9,15,0.15)" }}
        />

        {overlay}
      </div>

      {/* Not pinned — scrolls away with the page while the canvas above stays fixed */}
      {scrollContent && (
        <div
          ref={scrollContentRef}
          className={`absolute inset-x-0 top-0 ${scrollHeightVh != null ? "h-screen" : ""}`}
        >
          {scrollContent}
        </div>
      )}
    </section>
  );
}

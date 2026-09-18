// Each glob is eagerly resolved at build time into a sorted list of frame URLs.
const video2Modules = import.meta.glob("/src/imports/video2-optimized/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

function sortedUrls(modules: Record<string, string>): string[] {
  return Object.keys(modules)
    .sort()
    .map((key) => modules[key]);
}

export const HERO_FRAMES = sortedUrls(video2Modules);

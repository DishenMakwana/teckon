/**
 * Central speed & trigger configuration for the TECKON® preloader animation.
 *
 * Adjust PRELOADER_SPEED_MS to change the entire animation pacing proportionally:
 * - Snappy:   1500
 * - Balanced: 2300 (default)
 * - Showcase: 3100
 */
export const PRELOADER_BASE_MS: number = 1480;
export const PRELOADER_SPEED_MS: number = 2300;
export const PRELOADER_SPEED_SCALE: number =
  PRELOADER_SPEED_MS / PRELOADER_BASE_MS;
export const PRELOADER_EXIT_MS: number = 420;
export const PRELOADER_REPLAY_EVENT: string = "teckon:preloader-replay";
export const PRELOADER_ALWAYS_SKIP_KEY: string = "teckon_preloader_always_skip";

/** Returns true when the user previously chose "Always skip". */
export function shouldAlwaysSkipPreloader(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PRELOADER_ALWAYS_SKIP_KEY) === "1";
  } catch {
    return false;
  }
}

/** Persists the "Always skip" preference so the animation stays disabled across sessions. */
export function setAlwaysSkipPreloader(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRELOADER_ALWAYS_SKIP_KEY, "1");
    document.documentElement.setAttribute("data-preloader-skip", "1");
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

/** Dispatches a replay signal so brand logo clicks smoothly replay the preloader. */
export function triggerPreloader(): void {
  if (typeof window === "undefined" || shouldAlwaysSkipPreloader()) return;
  window.dispatchEvent(new Event(PRELOADER_REPLAY_EVENT));
}

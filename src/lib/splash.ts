/**
 * Purpose: Lifts the scissors splash screen (defined in index.html) once the page is ready.
 * Why: The splash paints before any script loads, so visitors on slow mobile data see
 * something on-brand straight away. It stays at least ~0.9s so it never flickers, and
 * never longer than 3s from the start of the page load, so nobody waits for it.
 * It is skipped on later page loads in the same browser session.
 */

const MIN_MS = 900;
const MAX_MS = 3000;

/** Resolves once the time since the page started loading reaches `ms`. */
function untilElapsed(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, Math.max(0, ms - performance.now())));
}

export function hideSplashWhenReady(): void {
  const splash = document.getElementById("splash");
  if (!splash) return;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    try {
      sessionStorage.setItem("ik-splash", "1");
    } catch {
      /* private mode: harmless, the splash just shows again next time */
    }
    splash.classList.add("is-hiding");
    window.setTimeout(() => splash.remove(), 450);
  };

  const pageLoaded = new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  const fontsReady = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();

  // Ready (loaded, fonts in, minimum time passed) or the 3 second cap, whichever comes first.
  void Promise.race([Promise.all([pageLoaded, fontsReady, untilElapsed(MIN_MS)]), untilElapsed(MAX_MS)]).then(finish);
}

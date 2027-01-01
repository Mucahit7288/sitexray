let activeRafId: number | null = null;
let cleanupListeners: (() => void) | null = null;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function cancelSmoothScroll(): void {
  if (activeRafId !== null) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (cleanupListeners) {
    cleanupListeners();
    cleanupListeners = null;
  }
}

/**
 * 60fps custom requestAnimationFrame ease-in-out scroll glide.
 * Defers user-interrupt listeners by one animation frame so clicks never cancel their own glide.
 */
export function smoothScrollTo(targetY: number, durationMs = 720): void {
  if (typeof window === "undefined") return;
  cancelSmoothScroll();

  const startY = window.scrollY;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const distance = clampedTarget - startY;

  if (Math.abs(distance) < 4) {
    return;
  }

  let startTime: number | null = null;
  let listenersAttached = false;

  const onUserInterrupt = () => {
    cancelSmoothScroll();
  };

  const attachInterrupts = () => {
    if (listenersAttached) return;
    listenersAttached = true;
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onUserInterrupt, { passive: true });
    cleanupListeners = () => {
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("keydown", onUserInterrupt);
    };
  };

  const step = (timestamp: number) => {
    if (startTime === null) {
      startTime = timestamp;
      // Defer interrupt listeners by one frame so click/touch events don't abort the glide immediately
      window.requestAnimationFrame(attachInterrupts);
    }

    const elapsed = timestamp - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeRafId = window.requestAnimationFrame(step);
    } else {
      cancelSmoothScroll();
    }
  };

  activeRafId = window.requestAnimationFrame(step);
}

export function smoothScrollToId(id: string, offsetPx = 84): void {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const targetY = window.scrollY + rect.top - offsetPx;
  smoothScrollTo(targetY);
}

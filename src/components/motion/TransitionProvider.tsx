"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { smoothScrollTo } from "@/lib/smooth-scroll";

export type TransitionVariant = "xray-shutter" | "slide-curtain" | "aperture-home";

interface TransitionState {
  phase: "idle" | "covering" | "revealing" | "pulse";
  variant: TransitionVariant;
  targetPath: string | null;
  label: string | null;
}

interface TransitionContextValue {
  navigateWithTransition: (
    href: string,
    variant: TransitionVariant,
    label?: string
  ) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

const defaultLabels: Record<TransitionVariant, string> = {
  "xray-shutter": "X-RAY // NEW SCANNER",
  "slide-curtain": "SLIDE // DIAGNOSTIC REPORT",
  "aperture-home": "SITEXRAY // HOME",
};

function normalizePath(href: string): string {
  const withoutOrigin = href.replace(/^https?:\/\/[^/]+/, "");
  const pathOnly = withoutOrigin.split(/[?#]/)[0] || "/";
  return pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") : pathOnly;
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<TransitionState>({
    phase: "idle",
    variant: "slide-curtain",
    targetPath: null,
    label: null,
  });

  const pushTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);
  const activeNavRef = useRef(false);

  const clearTimers = useCallback(() => {
    for (const ref of [pushTimerRef, revealTimerRef, idleTimerRef, failsafeTimerRef]) {
      if (ref.current !== null) {
        window.clearTimeout(ref.current);
        ref.current = null;
      }
    }
  }, []);

  const beginReveal = useCallback(() => {
    if (revealTimerRef.current !== null) return;
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }

    revealTimerRef.current = window.setTimeout(() => {
      setState((prev) => ({ ...prev, phase: "revealing" }));
      idleTimerRef.current = window.setTimeout(() => {
        activeNavRef.current = false;
        setState((prev) => ({
          ...prev,
          phase: "idle",
          targetPath: null,
          label: null,
        }));
        revealTimerRef.current = null;
        idleTimerRef.current = null;
      }, 430);
    }, 60);
  }, []);

  // When Next.js finishes navigating to the target route, open the shutter/curtain
  useEffect(() => {
    if (
      state.phase === "covering" &&
      state.targetPath !== null &&
      normalizePath(pathname) === normalizePath(state.targetPath)
    ) {
      beginReveal();
    }
  }, [pathname, state.phase, state.targetPath, beginReveal]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const navigateWithTransition = useCallback(
    (href: string, variant: TransitionVariant, label?: string) => {
      if (typeof window === "undefined") return;
      const targetPath = normalizePath(href);
      const currentPath = normalizePath(pathname);

      // Clicking logo or nav pointing to the current route plays a brief non-blocking pulse + smooth scroll top
      if (targetPath === currentPath) {
        smoothScrollTo(0, 560);
        if (variant === "aperture-home") {
          setState({
            phase: "pulse",
            variant,
            targetPath: null,
            label: null,
          });
          window.setTimeout(() => {
            setState((prev) =>
              prev.phase === "pulse" ? { ...prev, phase: "idle" } : prev
            );
          }, 420);
        }
        return;
      }

      if (activeNavRef.current) return;
      activeNavRef.current = true;
      clearTimers();

      setState({
        phase: "covering",
        variant,
        targetPath,
        label: label || defaultLabels[variant],
      });

      // Push route once viewport is cleanly covered
      pushTimerRef.current = window.setTimeout(() => {
        window.scrollTo(0, 0);
        router.push(href);
        pushTimerRef.current = null;
      }, 310);

      // Failsafe ensures overlay can never get stuck if navigation is slow or aborted
      failsafeTimerRef.current = window.setTimeout(() => {
        beginReveal();
      }, 1500);
    },
    [pathname, router, clearTimers, beginReveal]
  );

  const isVisible = state.phase === "covering" || state.phase === "revealing";
  const isRevealing = state.phase === "revealing";

  return (
    <TransitionContext.Provider
      value={{
        navigateWithTransition,
        isTransitioning: state.phase !== "idle",
      }}
    >
      {children}

      {/* Non-blocking home-logo scan pulse when already on / */}
      <AnimatePresence>
        {state.phase === "pulse" && (
          <motion.div
            key="aperture-pulse"
            initial={{ opacity: 0, y: "-10%" }}
            animate={{ opacity: [0, 0.9, 0], y: ["-10%", "110%"] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 h-[3px] z-[100] pointer-events-none bg-mint-dark shadow-[0_0_24px_rgba(47,229,155,0.95)]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Active Route Transition Overlays */}
      {isVisible && state.variant === "xray-shutter" && (
        <div
          aria-hidden="true"
          data-transition-overlay="xray-shutter"
          className={`fixed inset-0 z-[100] flex overflow-hidden ${
            isRevealing ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {[0, 1, 2, 3, 4].map((index) => {
            const fromTop = index % 2 === 0;
            return (
              <motion.div
                key={index}
                initial={{ scaleY: 0 }}
                animate={isRevealing ? { scaleY: 0 } : { scaleY: 1 }}
                transition={{
                  duration: 0.32,
                  delay: isRevealing ? (4 - index) * 0.032 : index * 0.032,
                  ease: [0.77, 0, 0.175, 1],
                }}
                style={{
                  transformOrigin: isRevealing
                    ? fromTop
                      ? "bottom"
                      : "top"
                    : fromTop
                      ? "top"
                      : "bottom",
                }}
                className="relative h-full flex-1 bg-obsidian border-r border-obsidian-line/80 last:border-r-0"
              >
                <div className="absolute inset-0 opacity-20 obsidian-grid" />
              </motion.div>
            );
          })}

          {/* Horizontal X-Ray laser bar sweeping across shutter seams */}
          <motion.div
            initial={{ y: "-10vh", opacity: 0 }}
            animate={
              isRevealing
                ? { y: "105vh", opacity: 0 }
                : { y: ["0vh", "96vh"], opacity: [0.95, 1] }
            }
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-0 h-[3px] bg-mint-dark shadow-[0_0_28px_rgba(47,229,155,0.95),0_0_60px_rgba(47,229,155,0.4)]"
          />

          {/* Center telemetry stamp */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={
              isRevealing ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="px-4 py-2 rounded border border-mint-dark/40 bg-obsidian/90 font-mono text-[11px] tracking-[0.2em] text-mint-dark uppercase shadow-2xl">
              {state.label}
            </div>
          </motion.div>
        </div>
      )}

      {isVisible && state.variant === "slide-curtain" && (
        <div
          aria-hidden="true"
          data-transition-overlay="slide-curtain"
          className={`fixed inset-0 z-[100] overflow-hidden ${
            isRevealing ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* Leading mint ribbon curtain */}
          <motion.div
            initial={{ x: "100%" }}
            animate={isRevealing ? { x: "-100%" } : { x: "0%" }}
            transition={{
              duration: 0.34,
              delay: isRevealing ? 0.05 : 0,
              ease: [0.77, 0, 0.175, 1],
            }}
            className="absolute inset-0 bg-mint-dark"
          />

          {/* Trailing obsidian editorial sheet */}
          <motion.div
            initial={{ x: "100%" }}
            animate={isRevealing ? { x: "-100%" } : { x: "0%" }}
            transition={{
              duration: 0.36,
              delay: isRevealing ? 0 : 0.045,
              ease: [0.77, 0, 0.175, 1],
            }}
            className="absolute inset-0 bg-obsidian obsidian-grid flex items-center justify-center"
          >
            <div className="px-5 py-2.5 rounded-md border border-obsidian-line bg-obsidian-surface font-mono text-xs tracking-[0.2em] text-ink-dark uppercase inline-flex items-center gap-3 shadow-2xl">
              <span className="w-2 h-2 rounded-full bg-mint-dark" />
              <span>{state.label}</span>
            </div>
          </motion.div>
        </div>
      )}

      {isVisible && state.variant === "aperture-home" && (
        <div
          aria-hidden="true"
          data-transition-overlay="aperture-home"
          className={`fixed inset-0 z-[100] overflow-hidden ${
            isRevealing ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          <motion.div
            initial={{ clipPath: "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)" }}
            animate={
              isRevealing
                ? { clipPath: "inset(50% 0% 50% 0%)" }
                : { clipPath: "polygon(-55% 50%, 50% -55%, 155% 50%, 50% 155%)" }
            }
            transition={{ duration: 0.36, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-0 bg-obsidian flex items-center justify-center"
          >
            {/* Concentric optical reticle */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -15 }}
              animate={
                isRevealing
                  ? { scale: 1.25, opacity: 0, rotate: 0 }
                  : { scale: 1, opacity: 1, rotate: 0 }
              }
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-56 h-56 flex items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full border border-mint-dark/30" />
              <div className="absolute inset-6 rounded-full border border-dashed border-mint-dark/45" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-mint-dark/25" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-mint-dark/25" />
              <span className="relative px-3 py-1 rounded bg-obsidian border border-mint-dark/50 font-mono text-[10px] tracking-[0.2em] text-mint-dark uppercase">
                {state.label}
              </span>
            </motion.div>
          </motion.div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}

export function usePageTransition(): TransitionContextValue {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("usePageTransition must be used within a TransitionProvider");
  }
  return ctx;
}

interface TransitionLinkProps {
  href: string;
  variant: TransitionVariant;
  label?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  children: React.ReactNode;
}

export function TransitionLink({
  href,
  variant,
  label,
  className = "",
  onClick,
  children,
}: TransitionLinkProps) {
  const { navigateWithTransition } = usePageTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    navigateWithTransition(href, variant, label);
  };

  return (
    <Link href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}

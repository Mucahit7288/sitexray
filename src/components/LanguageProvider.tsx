"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Dictionary, Locale } from "@/lib/i18n/types";

interface WaveOrigin {
  x: number;
  y: number;
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale, origin?: WaveOrigin) => void;
  toggleLocale: (origin?: WaveOrigin) => void;
  dict: Dictionary;
}

interface WaveState {
  id: number;
  x: number;
  y: number;
  maxRadius: number;
  target: Locale;
  fallback: boolean;
}

const STORAGE_KEY = "sitexray.locale";

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [wave, setWave] = useState<WaveState | null>(null);
  const waveTimerRef = useRef<number | null>(null);
  const activeVtRef = useRef<{ finished: Promise<void>; skipTransition?: () => void } | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (urlLang === "tr" || urlLang === "en") {
        setLocaleState(urlLang);
        window.localStorage.setItem(STORAGE_KEY, urlLang);
        document.documentElement.lang = urlLang;
        return;
      }

      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "tr" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, []);

  useEffect(() => {
    return () => {
      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, []);

  const applyLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLocale = useCallback(
    (next: Locale, origin?: WaveOrigin) => {
      if (next === locale) return;
      if (typeof window === "undefined") {
        applyLocale(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth - 110;
      const y = origin?.y ?? 58;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const waveId = Date.now();

      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
      }

      const docWithVt = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
          skipTransition?: () => void;
        };
      };

      if (activeVtRef.current?.skipTransition) {
        try {
          activeVtRef.current.skipTransition();
        } catch {
          // Ignore skip errors if transition already finished
        }
        activeVtRef.current = null;
        document.documentElement.classList.remove("lang-wave-active");
      }

      if (typeof docWithVt.startViewTransition === "function") {
        setWave({ id: waveId, x, y, maxRadius, target: next, fallback: false });
        document.documentElement.classList.add("lang-wave-active");

        const transition = docWithVt.startViewTransition(() => {
          flushSync(() => {
            applyLocale(next);
          });
        });
        activeVtRef.current = transition;

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${maxRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 580,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {
            // Gracefully ignore aborted view transition animations
          });

        transition.finished.finally(() => {
          if (activeVtRef.current === transition) {
            activeVtRef.current = null;
            document.documentElement.classList.remove("lang-wave-active");
          }
        });

        waveTimerRef.current = window.setTimeout(() => {
          setWave(null);
          document.documentElement.classList.remove("lang-wave-active");
        }, 640);
        return;
      }

      // Fallback diagonal mint wave sweep for browsers without View Transitions API
      setWave({ id: waveId, x, y, maxRadius, target: next, fallback: true });
      window.setTimeout(() => {
        applyLocale(next);
      }, 210);
      waveTimerRef.current = window.setTimeout(() => {
        setWave(null);
      }, 640);
    },
    [locale, applyLocale]
  );

  const toggleLocale = useCallback(
    (origin?: WaveOrigin) => {
      setLocale(locale === "en" ? "tr" : "en", origin);
    },
    [locale, setLocale]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      dict: dictionaries[locale],
    }),
    [locale, setLocale, toggleLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}

      {/* Luminous Wave Crest Overlay synced with the EN <-> TR ripple */}
      <AnimatePresence>
        {wave && !wave.fallback && (
          <div
            key={wave.id}
            aria-hidden="true"
            className="fixed inset-0 z-[95] pointer-events-none overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: 1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: "fixed",
                left: wave.x - wave.maxRadius,
                top: wave.y - wave.maxRadius,
                width: wave.maxRadius * 2,
                height: wave.maxRadius * 2,
                borderRadius: "9999px",
                border: "2.5px solid rgba(47, 229, 155, 0.85)",
                boxShadow:
                  "0 0 36px rgba(47, 229, 155, 0.45), inset 0 0 32px rgba(47, 229, 155, 0.14)",
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: [0, 1, 1, 0], y: [12, 0, 0, -8], scale: 1 }}
              transition={{ duration: 0.58, times: [0, 0.2, 0.72, 1] }}
              className="fixed top-20 right-4 sm:right-8 px-3 py-1.5 rounded-md bg-obsidian border border-mint-dark/50 font-mono text-[11px] tracking-[0.16em] text-mint-dark shadow-xl"
            >
              {wave.target === "tr" ? "TR // TÜRKÇE" : "EN // ENGLISH"}
            </motion.div>
          </div>
        )}

        {wave && wave.fallback && (
          <motion.div
            key={`fallback-${wave.id}`}
            aria-hidden="true"
            initial={{ x: "110%" }}
            animate={{ x: ["110%", "0%", "-110%"] }}
            transition={{ duration: 0.6, ease: [0.77, 0, 0.175, 1] }}
            className="fixed inset-0 z-[95] pointer-events-none bg-gradient-to-r from-transparent via-mint-dark/35 to-obsidian/70 flex items-center justify-center"
          >
            <span className="px-4 py-2 rounded-md bg-obsidian border border-mint-dark/60 font-mono text-xs tracking-[0.18em] text-mint-dark">
              {wave.target === "tr" ? "TR // TÜRKÇE" : "EN // ENGLISH"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

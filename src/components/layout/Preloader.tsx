"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import {
  TECKON_LOGO_VIEWBOX,
  TECKON_LOGO_OFFSET,
  TECKON_LOGO_PATHS,
} from "@/components/layout/teckonLogoPaths";
import {
  PRELOADER_EXIT_MS,
  PRELOADER_REPLAY_EVENT,
  PRELOADER_SPEED_MS,
  PRELOADER_SPEED_SCALE,
  setAlwaysSkipPreloader,
  shouldAlwaysSkipPreloader,
} from "@/components/layout/preloaderConfig";

export default function Preloader(): React.JSX.Element | null {
  const pathname: string = usePathname();
  const [phase, setPhase] = useState<"playing" | "exiting" | "hidden">(
    "playing"
  );
  const [runId, setRunId] = useState<number>(0);

  const prevPathnameRef = useRef<string>(pathname);
  const pendingLogoNavRef = useRef<boolean>(false);
  const exitTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback((): void => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const startRun = useCallback(
    (bumpKey: boolean): void => {
      if (
        typeof window !== "undefined" &&
        (shouldAlwaysSkipPreloader() ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      ) {
        clearTimers();
        setPhase("hidden");
        return;
      }

      clearTimers();
      if (bumpKey) {
        setRunId((n: number): number => n + 1);
      }
      setPhase("playing");

      exitTimerRef.current = window.setTimeout((): void => {
        setPhase("exiting");
      }, PRELOADER_SPEED_MS);

      hideTimerRef.current = window.setTimeout((): void => {
        setPhase("hidden");
      }, PRELOADER_SPEED_MS + PRELOADER_EXIT_MS);
    },
    [clearTimers]
  );

  const handleAlwaysSkip = useCallback((): void => {
    setAlwaysSkipPreloader();
    clearTimers();
    setPhase("exiting");
    hideTimerRef.current = window.setTimeout((): void => {
      setPhase("hidden");
    }, PRELOADER_EXIT_MS);
  }, [clearTimers]);

  // Initial mount playback (covers fresh load, browser refresh, and hard refresh)
  useEffect((): (() => void) => {
    const startHandle: number = window.setTimeout((): void => {
      startRun(false);
    }, 0);
    return (): void => {
      window.clearTimeout(startHandle);
      clearTimers();
    };
  }, [startRun, clearTimers]);

  // Replay whenever a brand logo triggers the custom replay event
  useEffect((): (() => void) => {
    const onReplay = (): void => {
      pendingLogoNavRef.current = window.location.pathname !== "/";
      startRun(true);
    };
    window.addEventListener(PRELOADER_REPLAY_EVENT, onReplay);
    return (): void =>
      window.removeEventListener(PRELOADER_REPLAY_EVENT, onReplay);
  }, [startRun]);

  // Replay on client-side route navigation (opening any new page)
  useEffect((): (() => void) | void => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    // Avoid restarting twice if a brand-logo click already started playback for this "/" navigation
    if (pendingLogoNavRef.current) {
      pendingLogoNavRef.current = false;
      if (pathname === "/") return;
    }

    const handle: number = window.setTimeout((): void => {
      startRun(true);
    }, 0);
    return (): void => window.clearTimeout(handle);
  }, [pathname, startRun]);

  // Keep <html> tagged while playing so header stays hidden and page scroll is locked
  useEffect((): (() => void) => {
    const root: HTMLElement = document.documentElement;
    const isSkipped: boolean =
      shouldAlwaysSkipPreloader() ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (phase === "playing" && !isSkipped) {
      root.setAttribute("data-preloader-active", "1");
    } else {
      root.removeAttribute("data-preloader-active");
    }
    return (): void => {
      root.removeAttribute("data-preloader-active");
    };
  }, [phase]);

  if (phase === "hidden") return null;

  const styleVars = {
    "--pl-scale": String(PRELOADER_SPEED_SCALE),
    "--pl-exit-ms": `${PRELOADER_EXIT_MS}ms`,
  } as React.CSSProperties;

  return (
    <div
      className={`teckon-preloader${phase === "exiting" ? " teckon-preloader--exit" : ""}`}
      style={styleVars}
      role="status"
      aria-live="polite"
      aria-label="Loading Teckon Quality Spares"
    >
      <div className="teckon-preloader__stage">
        <svg
          key={runId}
          className="teckon-preloader__svg"
          viewBox={TECKON_LOGO_VIEWBOX}
          role="img"
          aria-label="TECKON®"
        >
          <g className="pl-logo-stage" transform={TECKON_LOGO_OFFSET}>
            <g className="pl-char pl-c1">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.T} />
            </g>
            <g className="pl-char pl-c2">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.E} />
            </g>
            <g className="pl-char pl-c3">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.C} />
            </g>
            <g className="pl-char pl-c4">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.K} />
            </g>
            <g className="pl-char pl-c5">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.O} />
            </g>
            <g className="pl-char pl-c6">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.N} />
            </g>

            {/* Impact shockwave, dust puffs & white/gold spark chips on dig strike */}
            <g className="pl-fx-layer" aria-hidden="true">
              <circle
                className="pl-lock-pulse"
                cx="674"
                cy="220"
                r="18"
                fill="none"
                strokeWidth="5"
              />
              <circle className="pl-dust pl-dust-l" cx="650" cy="228" r="14" />
              <circle className="pl-dust pl-dust-r" cx="698" cy="228" r="14" />
              <rect
                className="pl-chip pl-chip1"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFBE00"
              />
              <rect
                className="pl-chip pl-chip2"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFFFFF"
              />
              <polygon
                className="pl-chip pl-chip3"
                points="672,212 680,225 664,225"
                fill="#FFFFFF"
              />
              <rect
                className="pl-chip pl-chip4"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFBE00"
              />
              <rect
                className="pl-chip pl-chip5"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFBE00"
              />
              <polygon
                className="pl-chip pl-chip6"
                points="672,212 680,225 664,225"
                fill="#FFBE00"
              />
              <rect
                className="pl-chip pl-chip7"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFFFFF"
              />
              <rect
                className="pl-chip pl-chip8"
                x="668"
                y="218"
                width="9"
                height="6"
                rx="1"
                fill="#FFBE00"
              />
            </g>

            {/* Hierarchical articulated excavator rig: N foot -> Apex -> Wrist */}
            <g className="pl-arm-boom">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.boom} />
              <circle className="pl-pivot-dot" cx="918" cy="282" r="7" />
              <g className="pl-arm-stick">
                <path fillRule="evenodd" d={TECKON_LOGO_PATHS.stick} />
                <circle className="pl-pivot-dot" cx="732" cy="32" r="7" />
                <g className="pl-arm-bucket">
                  <path fillRule="evenodd" d={TECKON_LOGO_PATHS.bucket} />
                  <circle className="pl-pivot-dot" cx="670" cy="160" r="5.5" />
                </g>
              </g>
            </g>

            <g className="pl-mark-r">
              <path fillRule="evenodd" d={TECKON_LOGO_PATHS.R} />
            </g>
          </g>

          <text className="pl-sub-txt" x="585" y="436" textAnchor="middle">
            QUALITY SPARES • SHREEJI HYDRAULICS
          </text>
          <rect
            x="325"
            y="460"
            width="520"
            height="4.5"
            rx="2.25"
            fill="rgba(255,255,255,0.12)"
          />
          <rect
            className="pl-bar-fill"
            x="325"
            y="460"
            width="520"
            height="4.5"
            rx="2.25"
          />
        </svg>
      </div>

      <button
        type="button"
        onClick={handleAlwaysSkip}
        className="teckon-preloader__skip"
        aria-label="Always skip loading animation"
      >
        Always skip
      </button>
    </div>
  );
}

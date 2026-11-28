"use client";

import { useRef } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";

type ThemeMode = "light" | "dark";

type ThemeSwitchProps = {
  theme: ThemeMode;
  onApplyTheme: (next: ThemeMode) => void;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function ThemeSwitch({ theme, onApplyTheme }: ThemeSwitchProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const isDark = theme === "dark";

  const handleToggle = () => {
    const next: ThemeMode = isDark ? "light" : "dark";
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const doc = typeof document !== "undefined" ? (document as DocumentWithViewTransition) : null;

    if (!doc?.startViewTransition || prefersReducedMotion) {
      onApplyTheme(next);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        onApplyTheme(next);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Fallback: theme is already applied synchronously in the transition callback.
      });
  };

  return (
    <>
      <style>{`
        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation: none;
          mix-blend-mode: normal;
        }
        ::view-transition-old(root) {
          z-index: 1;
        }
        ::view-transition-new(root) {
          z-index: 2147483646;
        }
      `}</style>
      <button
        ref={buttonRef}
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
        title={isDark ? "Chế độ sáng" : "Chế độ tối"}
        onClick={handleToggle}
        className={`relative shrink-0 inline-flex items-center w-14 h-8 p-[3px] rounded-full border cursor-pointer select-none active:scale-95 transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6EF] dark:focus-visible:ring-amber-400/75 dark:focus-visible:ring-offset-[#0B1220] ${
          isDark
            ? "bg-gradient-to-r from-[#0F172A] to-[#1E293B] border-amber-400/35 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),0_0_14px_rgba(251,191,36,0.22)]"
            : "bg-gradient-to-r from-[#FFF8EB] to-[#FDE8C8] border-[#E6C99C] shadow-[inset_0_1px_2px_rgba(180,83,9,0.12),0_0_12px_rgba(245,158,11,0.22)]"
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 flex items-center justify-between"
        >
          <Sun
            className={`w-3 h-3 transition-opacity duration-300 motion-reduce:duration-150 ${
              isDark ? "opacity-35 text-amber-300/70" : "opacity-0"
            }`}
          />
          <Moon
            className={`w-3 h-3 transition-opacity duration-300 motion-reduce:duration-150 ${
              isDark ? "opacity-0" : "opacity-40 text-amber-800/70"
            }`}
          />
        </span>

        <span
          aria-hidden="true"
          className={`relative z-10 flex items-center justify-center w-6 h-6 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isDark
              ? "translate-x-6 bg-[#0B1220] text-amber-300 border border-amber-400/35 shadow-[0_1px_4px_rgba(0,0,0,0.55),0_0_10px_rgba(251,191,36,0.28)]"
              : "translate-x-0 bg-white text-amber-500 border border-amber-200/80 shadow-[0_1px_3px_rgba(180,83,9,0.22),0_0_8px_rgba(245,158,11,0.28)]"
          }`}
        >
          <Sun
            className={`absolute w-3.5 h-3.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:transform-none ${
              isDark ? "opacity-0 scale-50 -rotate-90" : "opacity-100 scale-100 rotate-0"
            }`}
          />
          <Moon
            className={`absolute w-3.5 h-3.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:transform-none ${
              isDark ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-50 rotate-90"
            }`}
          />
        </span>
      </button>
    </>
  );
}

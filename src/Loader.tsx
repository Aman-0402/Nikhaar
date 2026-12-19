import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "nikhaar-intro";

/** Phones get the flat mirror below, so they never download Three.js. */
const onPhone = () => !matchMedia("(min-width: 760px)").matches;

/** Show the intro once per visit, and not with reduced motion. Wide screens also need WebGL2. `?intro` forces it. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (!onPhone() && !document.createElement("canvas").getContext("webgl2")) return false;
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** The same mirror drawn flat: it swings in, the fog is wiped off to show the name, and the page opens through it. */
function FlatMirror() {
  return (
    <svg viewBox="0 0 200 320" className="flat-mirror">
      <defs>
        <linearGradient id="fm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6d9d4" />
          <stop offset="0.45" stopColor="#a9606b" />
          <stop offset="0.7" stopColor="#f3cfc9" />
          <stop offset="1" stopColor="#8f4c58" />
        </linearGradient>
        <linearGradient id="fm-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1ea" />
          <stop offset="0.55" stopColor="#f4c9c6" />
          <stop offset="1" stopColor="#c9808f" />
        </linearGradient>
        <mask id="fm-wipe" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
          <rect width="200" height="200" fill="#fff" />
          <path className="fm-stroke" pathLength={1} d="M28 66 L176 56 L32 100 L178 96 L30 142 L172 138" fill="none" stroke="#000" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <rect x="92" y="176" width="16" height="112" rx="8" fill="url(#fm-gold)" />
      <circle cx="100" cy="294" r="14" fill="url(#fm-gold)" />
      <circle cx="100" cy="100" r="84" fill="url(#fm-glass)" />
      <text x="100" y="114" textAnchor="middle" textLength="128" lengthAdjust="spacingAndGlyphs" className="fm-name">{PLACE.name}</text>
      <circle className="fm-fog" cx="100" cy="100" r="84" fill="#ded6da" mask="url(#fm-wipe)" />
      <circle cx="100" cy="100" r="86" fill="none" stroke="url(#fm-gold)" strokeWidth="9" />
      <circle cx="100" cy="100" r="95" fill="none" stroke="#fff3ee" strokeWidth="6" strokeLinecap="round" strokeDasharray="0.1 17" />
    </svg>
  );
}

/** A full-screen intro: a hand mirror turns round, the fog is wiped off the glass, and the page opens through it. 3D on wide screens. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const [flat] = useState(onPhone);
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});

  const close = () => {
    stop.current();
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("intro");
    // The flat mirror is all CSS and closes itself when its fade ends.
    if (flat) return () => html.classList.remove("intro");
    let gone = false;
    import("./loader3d")
      .then(async ({ startLoader }) => {
        // The name is painted on the glass, so the display font has to be ready first.
        await document.fonts.load('italic 700 160px "Cormorant Garamond Variable"').catch(() => {});
        if (gone || !host.current) return;
        stop.current = startLoader(
          host.current,
          PLACE.name,
          (fade) => {
            if (root.current) root.current.style.opacity = String(1 - fade);
          },
          close,
        );
      })
      .catch(close);
    return () => {
      gone = true;
      stop.current();
      html.classList.remove("intro");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      ref={root}
      className={`intro-screen fixed inset-0 z-[100] text-white ${flat ? "intro-flat" : ""}`}
      role="status"
      aria-label={`Loading ${PLACE.name}`}
      onAnimationEnd={(e) => e.animationName === "intro-out" && close()}
    >
      <div ref={host} className="absolute inset-0 grid place-items-center overflow-hidden" aria-hidden>{flat && <FlatMirror />}</div>
      <p className="intro-tag pointer-events-none absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] px-6 text-center font-display text-2xl italic">
        Your glow, your time.
      </p>
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded-full border border-white/40 px-5 text-sm font-bold hover:bg-white/10">
        Skip
      </button>
    </div>
  );
}

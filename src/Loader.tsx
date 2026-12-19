import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "nikhaar-intro";

/** Show the intro once per visit, and only to people who can take it: WebGL2 and no reduced-motion setting. `?intro` forces it. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (!document.createElement("canvas").getContext("webgl2")) return false;
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** A full-screen 3D intro: a hand mirror turns round, the fog is wiped off the glass, and the page opens through it. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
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
    if (!open || !host.current) return;
    const html = document.documentElement;
    html.classList.add("intro");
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
    <div ref={root} className="intro-screen fixed inset-0 z-[100] text-white" role="status" aria-label={`Loading ${PLACE.name}`}>
      <div ref={host} className="absolute inset-0" aria-hidden />
      <p className="intro-tag pointer-events-none absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] px-6 text-center font-display text-2xl italic">
        Your glow, your time.
      </p>
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded-full border border-white/40 px-5 text-sm font-bold hover:bg-white/10">
        Skip
      </button>
    </div>
  );
}

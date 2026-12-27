import React, { useEffect, useRef, useState } from "react";

// Horizontal bounds of each outlined glyph, in the original SVG viewBox.
const titles = {
  role: {
    src: "/backend-developer.svg", alt: "Backend Developer",
    width: 1824, height: 196, baseline: 156,
    glyphs: [
      [0,128], [134,246], [255,366], [376,485], [471,582], [592,699], [709,822],
      [879,1006], [1014,1125], [1121,1238], [1234,1345], [1355,1377], [1387,1500],
      [1510,1624], [1631,1742], [1752,1824],
    ],
  },
  works: {
    src: "/selected-works.svg", alt: "Selected Works",
    width: 1433.39, height: 151, baseline: 148,
    glyphs: [
      [0,121], [128,234], [243,263], [273,378], [385,490], [494,566], [569,674],
      [681,789], [839,1046], [1043,1150], [1160,1228], [1237,1341], [1334,1433],
    ],
  },
};

const symbols = "K7%X&Z3@*8V?4#W$9M=6+RH2";
const lead = 3;

export default function ScrambleTitle({ name, onScroll = false }) {
  const { src, alt, width, height, baseline, glyphs } = titles[name];
  const image = useRef(null);
  const [frame, setFrame] = useState(-1);

  useEffect(() => {
    const target = image.current.parentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    let timer;
    let observer;

    function play() {
      if (timer || motion.matches) return;
      started = true;
      observer?.disconnect();
      let tick = 0;
      setFrame(tick);
      timer = window.setInterval(() => {
        tick += 1;
        if (tick >= glyphs.length + lead) {
          clearInterval(timer);
          timer = null;
          setFrame(null);
        } else {
          setFrame(tick);
        }
      }, 55);
    }

    function observe() {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.intersectionRatio >= .25)) play();
      }, { threshold: .25 });
      observer.observe(target);
    }

    function replay(event) {
      if (started && event.pointerType === "mouse") play();
    }

    function stop() {
      window.removeEventListener("scroll", observe);
      target.removeEventListener("pointerenter", replay);
      observer?.disconnect();
      clearInterval(timer);
      timer = null;
    }

    function syncMotion() {
      stop();
      if (motion.matches || (onScroll && !("IntersectionObserver" in window))) {
        setFrame(null);
        return;
      }
      target.addEventListener("pointerenter", replay);
      if (!onScroll) play();
      else if (!started) {
        setFrame(-1);
        if (window.scrollY || window.location.hash === "#works") observe();
        else window.addEventListener("scroll", observe, { once: true, passive: true });
      }
    }
    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      motion.removeEventListener("change", syncMotion);
      stop();
    };
  }, [glyphs, onScroll]);

  const playing = frame !== null && frame >= 0;
  const fixed = playing ? Math.max(0, frame - lead) : 0;
  const edge = fixed ? (glyphs[fixed - 1][1] + glyphs[fixed][0]) / 2 : 0;
  return (
    <>
      <img ref={image} src={src} alt={alt} width={Math.round(width)} height={height}
        className={frame === -1 ? "pending-title" : undefined}
        style={playing ? { clipPath: "inset(0 " + (100 - edge / width * 100) + "% 0 0)" } : undefined} />
      {playing && (
        <svg className="scramble" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
          {glyphs.map(([left, right], index) => {
            if (index < fixed) return null;
            const chars = right - left < 30 ? "!/|" : symbols;
            return (
              <text key={index} x={(left + right) / 2} y={baseline}
                textAnchor="middle" textLength={(right - left) * .89}
                lengthAdjust="spacingAndGlyphs" fontSize={baseline * 1.23}>
                {chars[(index * 7 + frame * (index % 2 ? 5 : 11)) % chars.length]}
              </text>
            );
          })}
        </svg>
      )}
    </>
  );
}

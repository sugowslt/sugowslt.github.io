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

// Choose characters that fit the artwork without stretching their strokes.
function symbolsFor(width) {
  if (width < 30) return "!|";
  if (width < 85) return "!|/";
  if (width < 110) return "?*7=+";
  if (width < 122) return "K7X*Z3?4$9=6+R2";
  if (width < 150) return "K7X&Z3*8V?4#$9=6+RH2";
  return "M@W%#";
}
const lead = 3;
const tickMs = 55;
export const worksDuration = (titles.works.glyphs.length + lead) * tickMs;

export default function ScrambleTitle({ name, onScroll = false }) {
  const { src, alt, width, height, baseline, glyphs } = titles[name];
  const image = useRef(null);
  const [frame, setFrame] = useState(-1);

  useEffect(() => {
    const target = image.current.parentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    let timer;

    function play() {
      if (started || motion.matches) return;
      started = true;
      if (onScroll) stopWatchingPosition();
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
      }, tickMs);
    }

    function checkPosition() {
      const height = window.innerHeight;
      const atBottom = window.scrollY + height >= document.documentElement.scrollHeight - 1;
      if (target.getBoundingClientRect().top <= height * .25 || atBottom) play();
    }

    function stopWatchingPosition() {
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    }

    function stop() {
      if (onScroll) stopWatchingPosition();
      clearInterval(timer);
      timer = null;
    }

    function syncMotion() {
      stop();
      if (motion.matches) {
        setFrame(null);
        return;
      }
      if (!onScroll) play();
      else if (!started) {
        setFrame(-1);
        window.addEventListener("scroll", checkPosition, { passive: true });
        window.addEventListener("resize", checkPosition);
        checkPosition();
      }
    }
    let disposed = false;
    async function start() {
      if (!motion.matches && document.fonts) {
        try {
          await document.fonts.load('500 180px "Asta Sans"', symbolsFor(180));
        } catch {
          if (!disposed) setFrame(null);
          return;
        }
      }
      if (!disposed) syncMotion();
    }
    start();
    motion.addEventListener("change", syncMotion);
    return () => {
      disposed = true;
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
            const chars = symbolsFor(right - left);
            return (
              <text key={index} x={(left + right) / 2} y={baseline}
                textAnchor="middle" fontSize={baseline * 1.18}>
                {chars[(index * 7 + frame * 11) % chars.length]}
              </text>
            );
          })}
        </svg>
      )}
    </>
  );
}

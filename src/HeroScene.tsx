import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}
const rand = lcg(11);

/** Sky: many faint stars, a band of the Milky Way, and a few bright ones that glint. */
const tints = ['#ffffff', '#d6e4ff', '#ffeccc', '#e6ecff'];
const stars = Array.from({ length: 130 }, () => {
  const big = rand();
  return {
    x: Math.round(rand() * 800),
    y: Math.round(rand() * 250),
    r: +(big > 0.93 ? 1.25 + rand() * 0.5 : 0.35 + rand() * 0.75).toFixed(2),
    o: +(0.25 + rand() * 0.55).toFixed(2),
    c: tints[Math.floor(rand() * tints.length)],
    d: +(rand() * 7).toFixed(2),
    t: +(3 + rand() * 4).toFixed(2),
  };
});
/** The Milky Way: tiny stars packed around a diagonal line. */
const band = Array.from({ length: 90 }, () => {
  const u = rand();
  const off = (rand() + rand() + rand() - 1.5) * 34;
  return {
    x: Math.round(220 + u * 600 + off * 0.45),
    y: Math.round(250 - u * 240 + off),
    r: +(0.25 + rand() * 0.45).toFixed(2),
    o: +(0.2 + rand() * 0.45).toFixed(2),
  };
});
const glints = [
  { x: 262, y: 46, s: 1 },
  { x: 468, y: 28, s: 0.8 },
  { x: 610, y: 74, s: 1.15 },
  { x: 716, y: 38, s: 0.75 },
  { x: 54, y: 176, s: 0.7 },
  { x: 372, y: 118, s: 0.65 },
].map((g, i) => ({ ...g, d: +(i * 1.37).toFixed(2) }));

/** Snow in three depths: far flakes are small, dim and slow; near ones large and quick. */
const snow = [0, 1, 2].flatMap((z) =>
  Array.from({ length: [46, 30, 14][z] }, () => ({
    z,
    x: Math.round(rand() * 820 - 10),
    r: +([0.8, 1.4, 2.2][z] + rand() * [0.5, 0.7, 1][z]).toFixed(2),
    dur: +([22, 15, 10][z] + rand() * 6).toFixed(2),
    d: -+(rand() * 30).toFixed(2),
    sway: Math.round((rand() - 0.5) * [24, 40, 60][z]),
  })),
);

type Block = { x: number; w: number; h: number };
const left: Block[] = [
  { x: 26, w: 44, h: 96 },
  { x: 76, w: 36, h: 62 },
  { x: 118, w: 52, h: 132 },
  { x: 178, w: 40, h: 84 },
  { x: 224, w: 48, h: 112 },
  { x: 278, w: 30, h: 58 },
];
const right: Block[] = [
  { x: 494, w: 40, h: 74 },
  { x: 540, w: 52, h: 116 },
  { x: 598, w: 36, h: 80 },
  { x: 640, w: 46, h: 100 },
  { x: 692, w: 34, h: 62 },
  { x: 732, w: 40, h: 88 },
];
const GROUND = 330;

function windows(blocks: Block[]) {
  return blocks.flatMap((b) => {
    const cols = Math.floor((b.w - 10) / 12);
    const rows = Math.floor((b.h - 12) / 17);
    const out: { x: number; y: number; lit: boolean; d: number }[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++)
        out.push({
          x: b.x + 7 + c * 12,
          y: GROUND - b.h + 10 + r * 17,
          lit: rand() > 0.55,
          d: +(rand() * 8).toFixed(2),
        });
    return out;
  });
}
const wins = windows([...left, ...right]);

const hot = (path: string, count: number, dur: number, r = 2.4) =>
  Array.from({ length: count }, (_, i) => (
    <circle key={i} r={r} className="p-hot">
      <animateMotion
        dur={`${dur}s`}
        begin={`${-(dur / count) * i}s`}
        repeatCount="indefinite"
        path={path}
      />
    </circle>
  ));
const cold = (path: string, count: number, dur: number, r = 2.4) =>
  Array.from({ length: count }, (_, i) => (
    <circle key={i} r={r} className="p-cold">
      <animateMotion
        dur={`${dur}s`}
        begin={`${-(dur / count) * i}s`}
        repeatCount="indefinite"
        path={path}
      />
    </circle>
  ));

/** Animated cross-section: heat rises from the reservoir, cooled water goes back, a town draws on it. */
export function HeroScene() {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.05);
  const svg = useRef<SVGSVGElement>(null);

  // SMIL particles are paused off screen and with reduced motion.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (reduced || !inView) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [reduced, inView]);

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      '--mx',
      String(((event.clientX - rect.left) / rect.width - 0.5) * 2),
    );
    event.currentTarget.style.setProperty(
      '--my',
      String(((event.clientY - rect.top) / rect.height - 0.5) * 2),
    );
  };

  return (
    <div ref={wrap} className={inView ? 'scene-wrap live' : 'scene-wrap'} onPointerMove={onMove}>
      <svg
        ref={svg}
        className="scene"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Cross-section of a geothermal heating plant: hot water rises from a reservoir to a plant that feeds a district heating network, and cooled water returns underground."
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#050a1b" />
            <stop offset=".5" stopColor="#0e1a38" />
            <stop offset=".82" stopColor="#2a2a52" />
            <stop offset="1" stopColor="#8a4552" />
          </linearGradient>
          <radialGradient id="horizon" cx="50%" cy="100%" r="60%">
            <stop offset="0" stopColor="#ff8a4d" stopOpacity=".45" />
            <stop offset="1" stopColor="#ff8a4d" stopOpacity="0" />
          </radialGradient>
          {/* moonlight: a wide, soft glow that falls off like light does, and a tight corona */}
          <radialGradient id="moon" cx="120" cy="88" r="150" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#e8eeff" stopOpacity=".34" />
            <stop offset=".13" stopColor="#dbe4ff" stopOpacity=".2" />
            <stop offset=".3" stopColor="#b8c8f5" stopOpacity=".09" />
            <stop offset=".6" stopColor="#9fb3ea" stopOpacity=".03" />
            <stop offset="1" stopColor="#9fb3ea" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="corona" cx="120" cy="88" r="34" gradientUnits="userSpaceOnUse">
            <stop offset=".5" stopColor="#ffffff" stopOpacity=".55" />
            <stop offset=".62" stopColor="#f1f5ff" stopOpacity=".28" />
            <stop offset="1" stopColor="#f1f5ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="limb" cx="112" cy="81" r="24" gradientUnits="userSpaceOnUse">
            <stop offset=".55" stopColor="#0b1430" stopOpacity="0" />
            <stop offset="1" stopColor="#0b1430" stopOpacity=".32" />
          </radialGradient>
          <clipPath id="moonDisc">
            <circle cx="120" cy="88" r="17" />
          </clipPath>
          <linearGradient id="heat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff6a3d" stopOpacity="0" />
            <stop offset="1" stopColor="#ff6a3d" stopOpacity=".34" />
          </linearGradient>
          <radialGradient id="reservoir" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ffb27a" stopOpacity=".95" />
            <stop offset=".45" stopColor="#ff6a3d" stopOpacity=".5" />
            <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="plant" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#44527a" />
            <stop offset="1" stopColor="#2a3556" />
          </linearGradient>
          <linearGradient id="town" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c3a5e" />
            <stop offset="1" stopColor="#1b2542" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="mare" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <linearGradient id="milky" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#9fb6ff" stopOpacity="0" />
            <stop offset=".35" stopColor="#b9c7ff" stopOpacity=".16" />
            <stop offset=".6" stopColor="#e7c8ff" stopOpacity=".12" />
            <stop offset="1" stopColor="#9fb6ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="starGlow">
            <stop offset="0" stopColor="#cfe0ff" stopOpacity=".75" />
            <stop offset="1" stopColor="#cfe0ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonFace" cx="40%" cy="38%" r="70%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".7" stopColor="#e3e9ff" />
            <stop offset="1" stopColor="#bcc7ee" />
          </radialGradient>
          <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="snowcap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f7ff" />
            <stop offset="1" stopColor="#b9c6ea" />
          </linearGradient>
          <clipPath id="skyClip">
            <rect width="800" height="334" />
          </clipPath>
        </defs>

        <rect width="800" height={GROUND + 4} fill="url(#sky)" />
        <rect width="800" height={GROUND + 4} fill="url(#horizon)" />

        <g className="layer l0">
          <ellipse
            cx="520"
            cy="130"
            rx="380"
            ry="34"
            transform="rotate(-22 520 130)"
            fill="url(#milky)"
            filter="url(#soft)"
            className="milky"
          />
          {band.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#e8eeff" opacity={b.o} />
          ))}
        </g>

        <g className="layer l1">
          {stars.map((st, i) => (
            <circle
              key={i}
              cx={st.x}
              cy={st.y}
              r={st.r}
              fill={st.c}
              className={st.r > 1.2 ? 'star bright' : 'star'}
              style={vars({ d: `${-st.d}s`, t: `${st.t}s`, o: st.o })}
            />
          ))}
          {glints.map((g, i) => (
            <g
              key={i}
              className="glint"
              transform={`translate(${g.x} ${g.y}) scale(${g.s})`}
              style={vars({ d: `${-g.d}s` })}
            >
              <circle r="9" fill="url(#starGlow)" />
              <path d="M0 -11 L1 -1 L11 0 L1 1 L0 11 L-1 1 L-11 0 L-1 -1Z" fill="#f4f7ff" />
              <circle r="1.6" fill="#fff" />
            </g>
          ))}
          <g className="shooting">
            <path d="M0 0 L-90 -34" stroke="url(#trail)" strokeWidth="1.6" strokeLinecap="round" />
            <circle r="1.8" fill="#fff" filter="url(#glow)" />
          </g>
          <circle cx="120" cy="88" r="150" fill="url(#moon)" className="moon-halo" />
          <circle cx="120" cy="88" r="34" fill="url(#corona)" />
          <g clipPath="url(#moonDisc)">
            <circle cx="120" cy="88" r="17" fill="url(#moonFace)" />
            {/* the maria: soft grey seas, and a few craters */}
            <ellipse
              cx="114"
              cy="83"
              rx="5.5"
              ry="4"
              fill="#aeb9d8"
              opacity=".45"
              filter="url(#mare)"
            />
            <ellipse
              cx="124"
              cy="85"
              rx="4"
              ry="3"
              fill="#aeb9d8"
              opacity=".35"
              filter="url(#mare)"
            />
            <ellipse
              cx="119"
              cy="93"
              rx="6"
              ry="3.2"
              fill="#b4bfdc"
              opacity=".3"
              filter="url(#mare)"
            />
            <circle cx="127" cy="95" r="1.6" fill="#c3cce6" opacity=".7" />
            <circle cx="111" cy="92" r="1" fill="#c3cce6" opacity=".6" />
            <circle cx="120" cy="88" r="17" fill="url(#limb)" />
          </g>
        </g>

        <g className="layer l2">
          <ellipse className="cloud c1" cx="180" cy="150" rx="86" ry="11" filter="url(#soft)" />
          <ellipse className="cloud c2" cx="560" cy="205" rx="110" ry="10" filter="url(#soft)" />
          <path
            d="M0 300 C70 268 150 290 230 276 S380 262 470 286 S660 268 800 292 V334 H0Z"
            fill="#0c1430"
          />
        </g>
        <path
          d="M0 318 C90 300 190 312 300 304 S520 296 640 310 S760 304 800 312 V334 H0Z"
          fill="#0a1128"
        />

        {/* town */}
        <g>
          {[...left, ...right].map((b) => (
            <rect
              key={b.x}
              x={b.x}
              y={GROUND - b.h}
              width={b.w}
              height={b.h}
              rx="2.5"
              fill="url(#town)"
            />
          ))}
          {wins.map((w, i) => (
            <rect
              key={i}
              x={w.x}
              y={w.y}
              width="6"
              height="8"
              rx="1"
              className={w.lit ? 'win lit' : 'win'}
              style={vars({ d: `${w.d}s` })}
            />
          ))}
        </g>

        {/* plant */}
        <g>
          <rect x="338" y="238" width="16" height="40" rx="2" fill="#35426a" />
          <rect x="364" y="252" width="14" height="26" rx="2" fill="#35426a" />
          <rect x="322" y="268" width="156" height="62" rx="7" fill="url(#plant)" />
          <rect x="322" y="268" width="156" height="4" rx="2" fill="#6577a8" opacity=".6" />
          <rect x="404" y="252" width="52" height="20" rx="8" fill="#3c4a74" />
          <g className="fan">
            <circle cx="430" cy="262" r="8" fill="#26304f" />
            <path
              d="M430 255 V269 M423 262 H437"
              stroke="#8fa0cf"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={338 + i * 26}
              y="290"
              width="14"
              height="9"
              rx="1.5"
              className="win lit"
              style={vars({ d: `${i * 1.3}s` })}
            />
          ))}
          <circle cx="346" cy="232" r="8" className="steam" />
          <circle cx="346" cy="232" r="8" className="steam s2" />
          <circle cx="346" cy="232" r="8" className="steam s3" />
          <circle cx="371" cy="246" r="6" className="steam s2" />
        </g>

        {/* snow on the roofs */}
        <g className="snowcaps">
          {[...left, ...right].map((b) => (
            <path
              key={b.x}
              d={`M${b.x - 1.5} ${GROUND - b.h + 1.5} q0 -4 4 -4 h${b.w - 5} q4 0 4 4 q-3 2.200 -6 .800 q-3 1.800 -6 .200 q-3 1.600 -${b.w - 15} -.600 q-2 .800 -2 -.400 z`}
              fill="url(#snowcap)"
            />
          ))}
          <path
            d="M320 270 q0 -4.500 5 -4.500 h150 q5 0 5 4.500 q-30 3 -80 1.600 q-50 1.400 -80 -1.600z"
            fill="url(#snowcap)"
          />
          <rect x="337" y="235.500" width="18" height="4" rx="2" fill="url(#snowcap)" />
          <rect x="363" y="249.500" width="16" height="4" rx="2" fill="url(#snowcap)" />
          <rect x="403" y="250" width="54" height="4" rx="2" fill="url(#snowcap)" />
        </g>

        {/* ground */}
        <rect x="0" y={GROUND} width="800" height={600 - GROUND} fill="#2a2436" />
        <path d="M0 404 C140 392 260 420 400 406 S660 392 800 410 V600 H0Z" fill="#231d2d" />
        <path d="M0 474 C160 460 280 488 410 472 S650 458 800 478 V600 H0Z" fill="#1d1826" />
        <path d="M0 546 C150 534 290 558 420 544 S660 532 800 550 V600 H0Z" fill="#1a1420" />
        <rect x="0" y="380" width="800" height="220" fill="url(#heat)" />
        <path
          d="M0 326 C40 323 70 327 110 325 S190 322 240 326 S330 323 400 325 S520 322 580 326 S700 322 800 325 V334 C700 333 560 335 400 333.500 S120 335 0 333.500Z"
          fill="url(#snowcap)"
          opacity=".92"
        />
        <path d="M0 334 H800" stroke="#ffffff" strokeOpacity=".08" />
        {[366, 432, 500, 570].map((y) => (
          <path
            key={y}
            d={`M0 ${y} H800`}
            stroke="#ffffff"
            strokeOpacity=".035"
            strokeDasharray="2 9"
          />
        ))}

        {/* falling snow, in three depths */}
        <g clipPath="url(#skyClip)" className="snow">
          {snow.map((f, i) => (
            <circle
              key={i}
              cx={f.x}
              cy={-8}
              r={f.r}
              className={`flake z${f.z}`}
              style={vars({ dur: `${f.dur}s`, d: `${f.d}s`, sway: `${f.sway}px` })}
            />
          ))}
        </g>

        {/* reservoir */}
        <g className="reservoir">
          <ellipse cx="400" cy="532" rx="250" ry="52" fill="url(#reservoir)" />
          <ellipse className="ring" cx="400" cy="532" rx="120" ry="26" />
          <ellipse className="ring r2" cx="400" cy="532" rx="120" ry="26" />
          <ellipse className="ring r3" cx="400" cy="532" rx="120" ry="26" />
        </g>

        {/* district heating network: supply above, return below */}
        <path d="M360 346 H18 M360 346 H782" className="pipe" />
        <path d="M18 358 H440 M782 358 H440" className="pipe" />
        <path d="M360 346 H18 M360 346 H782" className="flow hot" />
        <path d="M18 358 H440 M782 358 H440" className="flow cold" />
        {[...left, ...right].map((b) => (
          <path key={b.x} d={`M${b.x + b.w / 2} ${GROUND} V346`} className="riser" />
        ))}

        {/* wells */}
        <rect x="355" y="330" width="10" height="196" rx="3" className="casing" />
        <rect x="435" y="330" width="10" height="212" rx="3" className="casing" />
        <path d="M360 526 V332" className="flow hot well" />
        <path d="M440 332 V542" className="flow cold well" />
        {[500, 508, 516].map((y) => (
          <path
            key={y}
            d={`M349 ${y} H355 M365 ${y} H371`}
            stroke="#ffb27a"
            strokeOpacity=".7"
            strokeWidth="1.4"
          />
        ))}
        {[516, 524, 532].map((y) => (
          <path
            key={y}
            d={`M429 ${y + 8} H435 M445 ${y + 8} H451`}
            stroke="#7cb7ff"
            strokeOpacity=".7"
            strokeWidth="1.4"
          />
        ))}

        <g filter="url(#glow)">
          {hot('M360 526 V334', 6, 3.4)}
          {cold('M440 334 V542', 6, 3.8)}
          {hot('M360 346 H18', 7, 6, 2)}
          {hot('M360 346 H782', 8, 7, 2)}
          {cold('M18 358 H440', 7, 6.4, 2)}
          {cold('M782 358 H440', 8, 7.4, 2)}
        </g>

        {/* annotations */}
        <g className="notes">
          <path d="M355 420 H300" />
          <text x="294" y="424" textAnchor="end">
            production well
          </text>
          <path d="M445 420 H500" />
          <text x="506" y="424">
            injection well
          </text>
          <text x="400" y="580" textAnchor="middle">
            reservoir
          </text>
          <text x="22" y="384">
            heat network
          </text>
        </g>
      </svg>
    </div>
  );
}

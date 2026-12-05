import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

/**
 * The closing call sits in the middle of a geothermal district heating system, drawn the way
 * GEMINI builds it, modules joined port to port, with the fluid moving.
 *
 * Below the card is the plant: brine rises from the reservoir up the production well into the
 * heat exchanger and sinks back down the injection well; the heat pump lifts the heat. The
 * card's border is the heating grid. The hot supply leaves the heat pump, enters at the middle
 * of the card's bottom edge, runs round the right side to the middle of the top edge and rises
 * into the town above. The cold return comes down from the town at the middle of the top edge,
 * runs round the left side to the middle of the bottom edge and sinks into the exchanger. The
 * card is measured, so the pipes follow it on every screen.
 */

const W = 2000;
const VH = 1100;
const GROUND = 968;
const ROW = 878; // centre line of the plant's modules
const MH = 80;
const RES_Y = 1068;
const UNDER = 948; // hot brine runs under the row, above the ground
const c = 14; // pipe corner radius
const RAD = 30; // corner radius of the card's pipes
const GAP = 14; // half the distance between the two pipes where they meet
const MAIN = 34; // height of the town's main above the card

type Mod = { id: string; x: number; w: number; name: string; sub: string };
const pw: Mod = { id: 'pw', x: 1370, w: 260, name: 'ProductionWell', sub: 'brine rises' };
const iw: Mod = { id: 'iw', x: 370, w: 260, name: 'InjectionWell', sub: 'brine returns' };
const hx: Mod = { id: 'hx', x: 703, w: 260, name: 'HeatExchanger', sub: 'two loops meet' };
const hp: Mod = { id: 'hp', x: 1037, w: 260, name: 'HeatPump', sub: 'lifts the heat' };
const mid = (m: Mod) => m.x + m.w / 2;
const mTop = ROW - MH / 2;
const mBottom = ROW + MH / 2;

type Box = { x1: number; y1: number; x2: number; y2: number };
/** Until the card is measured: where it sits on a 16:10 screen. */
const FALLBACK: Box = { x1: 560, y1: 330, x2: 1440, y2: 772 };

function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}
const rand = lcg(19);
const pores = Array.from({ length: 150 }, () => ({
  x: Math.round(560 + rand() * 880),
  y: Math.round(RES_Y - 30 + rand() * 60),
  r: +(0.9 + rand() * 2).toFixed(2),
}));
const stars = Array.from({ length: 70 }, () => ({
  x: Math.round(rand() * W),
  y: Math.round(rand() * 600),
  r: +(0.6 + rand() * 1.3).toFixed(2),
  d: +(rand() * 6).toFixed(2),
}));
const HOUSE_H = [30, 44, 34, 52, 28, 40, 48, 32, 42, 28, 50, 36, 46, 30, 38, 34];
const windowsOf = (h: number, w: number, seed: number) => {
  const r = lcg(seed);
  const out: { x: number; y: number; on: boolean; d: number }[] = [];
  for (let y = 10; y < h - 10; y += 14)
    for (let x = 6; x < w - 8; x += 10)
      out.push({ x, y, on: r() > 0.35, d: +(r() * 5).toFixed(2) });
  return out;
};

/** Everything that depends on where the card is. */
const PAD = 46; // the pipes run this far outside the card

function geometry(card: Box) {
  const b = { x1: card.x1 - PAD, y1: card.y1 - PAD, x2: card.x2 + PAD, y2: card.y2 + PAD };
  const { x1, y1, x2, y2 } = b;
  const cx = Math.round((x1 + x2) / 2);
  const hotX = cx + GAP; // the supply runs right of the middle
  const coldX = cx - GAP; // the return runs left of it
  const top = y1 - MAIN; // the town's main, above the card
  // supply: up from the plant at the bottom middle, round the right, up into the town
  const hot = `M${hotX} ${y2} H${x2 - RAD} Q${x2} ${y2} ${x2} ${y2 - RAD} V${y1 + RAD} Q${x2} ${y1} ${x2 - RAD} ${y1} H${hotX + c} Q${hotX} ${y1} ${hotX} ${y1 - c} V${top - 14}`;
  // return: down from the town at the top middle, round the left, down to the plant
  const cold = `M${coldX} ${top} V${y1 - c} Q${coldX} ${y1} ${coldX - c} ${y1} H${x1 + RAD} Q${x1} ${y1} ${x1} ${y1 + RAD} V${y2 - RAD} Q${x1} ${y2} ${x1 + RAD} ${y2} H${coldX}`;
  // the town's mains: supply to the right, return from the left, both along the houses
  const left = x1 + 40;
  const right = x2 - 40;
  const supplyY = top - 14; // the supply main runs above the return main
  const mainHot = `M${left} ${supplyY} H${right}`;
  const mainCold = `M${left} ${top} H${right}`;
  // streaks: the supply spreads out from the riser, the return gathers back to its riser
  const mainHotStreaks = [`M${hotX} ${supplyY} H${right}`, `M${hotX} ${supplyY} H${left}`];
  const mainColdStreaks = [`M${left} ${top} H${coldX}`, `M${right} ${top} H${coldX}`];
  // the heat pump feeds the supply; the return sinks into the exchanger
  // the risers bend halfway between the pipes round the card and the modules, never lower
  const turn = Math.round(y2 + Math.max(10, (mTop - y2) * 0.45));
  const lift = `M${hx.x + hx.w} ${ROW} H${hp.x} M${mid(hp)} ${mTop} V${turn + c} Q${mid(hp)} ${turn} ${mid(hp) - c} ${turn} H${hotX + c} Q${hotX} ${turn} ${hotX} ${turn - c} V${y2}`;
  const liftStreak = `M${hx.x + hx.w} ${ROW} H${mid(hp) - c} Q${mid(hp)} ${ROW} ${mid(hp)} ${ROW - c} V${turn + c} Q${mid(hp)} ${turn} ${mid(hp) - c} ${turn} H${hotX + c} Q${hotX} ${turn} ${hotX} ${turn - c} V${y2}`;
  const drop = turn;
  const back = `M${coldX} ${y2} V${drop - c} Q${coldX} ${drop} ${coldX - c} ${drop} H${mid(hx) + c} Q${mid(hx)} ${drop} ${mid(hx)} ${drop + c} V${mTop}`;
  // houses along the mains: taller towers at the ends and either side of the middle
  const n = Math.max(6, Math.min(16, Math.floor((right - left) / 62)));
  const step = (right - left) / (n - 1);
  const houses = Array.from({ length: n }, (_, i) => {
    const x = left + i * step;
    const nearMid = Math.abs(x - cx) < step * 0.6;
    const tower =
      i === 0 || i === n - 1 || i === Math.floor(n / 4) || i === Math.ceil((3 * n) / 4) - 1;
    const w = tower ? 40 : 30;
    const h = tower ? HOUSE_H[i % HOUSE_H.length] + 36 : HOUSE_H[i % HOUSE_H.length];
    // the hot water reaches a house later the farther it is from the riser
    const delay = +(Math.abs(x - hotX) / 260).toFixed(2);
    return { x: x - w / 2, w, h, tower, skip: nearMid, delay };
  }).filter((h) => !h.skip);
  return {
    ring: b,
    cx,
    hotX,
    coldX,
    top,
    supplyY,
    hot,
    cold,
    mainHot,
    mainCold,
    mainHotStreaks,
    mainColdStreaks,
    lift,
    liftStreak,
    back,
    houses,
  };
}

const brineHot = `M${mid(pw)} ${RES_Y} V${mBottom} M${pw.x} ${ROW + 14} H${pw.x - 22 + c} Q${pw.x - 22} ${ROW + 14} ${pw.x - 22} ${ROW + 14 + c} V${UNDER - c} Q${pw.x - 22} ${UNDER} ${pw.x - 22 - c} ${UNDER} H${hx.x + hx.w - 40 + c} Q${hx.x + hx.w - 40} ${UNDER} ${hx.x + hx.w - 40} ${UNDER - c} V${mBottom}`;
const brineHotStreak = `M${mid(pw)} ${RES_Y} V${ROW + 14 + c} Q${mid(pw)} ${ROW + 14} ${mid(pw) - c} ${ROW + 14} H${pw.x - 22 + c} Q${pw.x - 22} ${ROW + 14} ${pw.x - 22} ${ROW + 14 + c} V${UNDER - c} Q${pw.x - 22} ${UNDER} ${pw.x - 22 - c} ${UNDER} H${hx.x + hx.w - 40 + c} Q${hx.x + hx.w - 40} ${UNDER} ${hx.x + hx.w - 40} ${UNDER - c} V${ROW}`;
const brineCold = `M${hx.x} ${ROW} H${iw.x + iw.w} M${mid(iw)} ${mBottom} V${RES_Y}`;
const brineColdStreak = `M${hx.x} ${ROW} H${mid(iw) + c} Q${mid(iw)} ${ROW} ${mid(iw)} ${ROW + c} V${RES_Y}`;

function Streak({
  d,
  cls,
  dur,
  delay = 0,
}: {
  d: string;
  cls: string;
  dur: number;
  delay?: number;
}) {
  const style = vars({ dur: `${dur}s`, dl: `${-delay}s` });
  return <path d={d} pathLength={1000} className={`cf-streak ${cls}`} style={style} />;
}

/** A label on a pipe, the way a piping drawing tags its lines. */
function PipeTag({
  x,
  y,
  text,
  cls,
  small = false,
}: {
  x: number;
  y: number;
  text: string;
  cls: string;
  small?: boolean;
}) {
  const w = text.length * (small ? 8 : 9.4) + 26;
  const h = small ? 22 : 26;
  return (
    <g className={`cf-pipetag ${cls}${small ? ' small' : ''}`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} />
      <text x={x} y={y + (small ? 4 : 4.5)} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

function Card({ m, icon, i }: { m: Mod; icon: ReactNode; i: number }) {
  return (
    <g className="cf-card" style={vars({ i })}>
      <rect x={m.x} y={mTop} width={m.w} height={MH} rx="18" className="cf-glass" />
      <rect
        x={m.x + 1.5}
        y={mTop + 1.5}
        width={m.w - 3}
        height={MH / 2 - 2}
        rx="13"
        className="cf-sheen"
      />
      <rect x={m.x + 14} y={ROW - 26} width="52" height="52" rx="14" className="cf-icon-bg" />
      <g transform={`translate(${m.x + 40} ${ROW}) scale(1.3)`}>{icon}</g>
      <text x={m.x + 80} y={ROW - 3} className="cf-name">
        {m.name}
      </text>
      <text x={m.x + 80} y={ROW + 19} className="cf-sub">
        {m.sub}
      </text>
      <circle cx={m.x + m.w - 16} cy={mTop + 16} r="3.6" className="cf-led" />
      <circle cx={m.x} cy={ROW} r="4" className="cf-port" />
      <circle cx={m.x + m.w} cy={ROW} r="4" className="cf-port" />
    </g>
  );
}

const icons = {
  // a production well: casing, a wellhead valve on top, hot brine rising
  up: (
    <g className="ic ic-well i-hot">
      <path d="M-5 13 V-6 M5 13 V-6" className="i-casing" />
      <path d="M-9 -6 H9 M0 -6 V-11 M-4 -11 H4" className="i-head" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx="0" cy="8" r="1.8" className="i-drop" style={vars({ k })} />
      ))}
    </g>
  ),
  // an injection well: the same casing, cooled brine sinking
  down: (
    <g className="ic ic-well i-cold">
      <path d="M-5 13 V-6 M5 13 V-6" className="i-casing" />
      <path d="M-9 -6 H9 M0 -6 V-11 M-4 -11 H4" className="i-head" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx="0" cy="-2" r="1.8" className="i-drop" style={vars({ k })} />
      ))}
    </g>
  ),
  // a plate exchanger: the two streams weave between the plates, in counterflow
  hx: (
    <g className="ic ic-hx">
      <rect x="-14" y="-12" width="28" height="24" rx="4" className="i-frame" />
      {[-7, 0, 7].map((x) => (
        <path key={x} d={`M${x} -12 V12`} className="i-plate" />
      ))}
      <path
        d="M-14 -5 L-10.5 -8 L-3.5 -2 L3.5 -8 L10.5 -2 L14 -5"
        className="i-hot"
        pathLength={1}
      />
      <path d="M14 5 L10.5 8 L3.5 2 L-3.5 8 L-10.5 2 L-14 5" className="i-cold" pathLength={1} />
    </g>
  ),
  // a heat pump: the refrigerant cycle from cold to hot, driven by electricity
  hp: (
    <g className="ic ic-hp">
      <g className="i-cycle">
        <path d="M-11 4 A11.5 11.5 0 0 1 3 -11" className="i-arc i-cold" />
        <path d="M11 -4 A11.5 11.5 0 0 1 -3 11" className="i-arc i-hot" />
        <path d="M0.5 -14 L4 -11 L0.5 -8" className="i-tip i-cold" />
        <path d="M-0.5 14 L-4 11 L-0.5 8" className="i-tip i-hot" />
      </g>
      <path d="M1.5 -6 L-3 1 H1 L-1.5 6.5 L3.5 -1 H-0.5Z" className="i-bolt" />
    </g>
  ),
};

/** Where the card is, in drawing units: the drawing fills the section with "slice". */
function useCardBox(
  wrap: RefObject<HTMLDivElement | null>,
  card: RefObject<HTMLDivElement | null>,
) {
  const [box, setBox] = useState<Box>(FALLBACK);
  useLayoutEffect(() => {
    const measure = () => {
      const w = wrap.current;
      const k = card.current;
      if (!w || !k) return;
      const outer = w.getBoundingClientRect();
      if (outer.width === 0) return;
      const scale = Math.max(outer.width / W, outer.height / VH);
      const tx = (outer.width - W * scale) / 2;
      const ty = (outer.height - VH * scale) / 2;
      // the card as drawn, relative to the drawing's box
      const r = k.getBoundingClientRect();
      const left = r.left - outer.left;
      const topPx = r.top - outer.top;
      const toX = (px: number) => Math.round((px - tx) / scale);
      const toY = (px: number) => Math.round((px - ty) / scale);
      const next = {
        x1: toX(left),
        y1: toY(topPx),
        x2: toX(left + r.width),
        y2: toY(topPx + r.height),
      };
      setBox((b) =>
        b.x1 === next.x1 && b.y1 === next.y1 && b.x2 === next.x2 && b.y2 === next.y2 ? b : next,
      );
    };
    measure();
    const later = [300, 1000, 2500].map((ms) => window.setTimeout(measure, ms));
    document.fonts?.ready.then(measure).catch(() => {});
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    if (card.current) ro.observe(card.current);
    window.addEventListener('resize', measure);
    return () => {
      later.forEach((t) => window.clearTimeout(t));
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [wrap, card]);
  return box;
}

export function CtaFlow({ card }: { card: RefObject<HTMLDivElement | null> }) {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.05);
  const back = useRef<SVGSVGElement>(null);
  const front = useRef<SVGSVGElement>(null);
  const box = useCardBox(wrap, card);
  const g = geometry(box);

  useEffect(() => {
    for (const el of [back.current, front.current]) {
      if (!el) continue;
      if (reduced || !inView) el.pauseAnimations();
      else el.unpauseAnimations();
    }
  }, [reduced, inView]);

  const plantStreams = [0, 0.5].map((f) => (
    <g key={f}>
      <Streak d={brineHotStreak} cls="hot" dur={5.4} delay={5.4 * f} />
      <Streak d={brineColdStreak} cls="cold" dur={4.4} delay={4.4 * f} />
      <Streak d={g.liftStreak} cls="warm" dur={4} delay={4 * f} />
      <Streak d={g.back} cls="ret" dur={2.4} delay={2.4 * f} />
    </g>
  ));
  const gridStreams = [0, 1 / 3, 2 / 3].map((f) => (
    <g key={f}>
      <Streak d={g.hot} cls="warm big" dur={6} delay={6 * f} />
      <Streak d={g.cold} cls="ret big" dur={6} delay={6 * f} />
    </g>
  ));
  const mainStreams = [0, 0.5].map((f) => (
    <g key={f}>
      {g.mainHotStreaks.map((d) => (
        <Streak key={d} d={d} cls="warm" dur={3} delay={3 * f} />
      ))}
      {g.mainColdStreaks.map((d) => (
        <Streak key={d} d={d} cls="ret" dur={3} delay={3 * f} />
      ))}
    </g>
  ));

  return (
    <div ref={wrap} className={inView ? 'cta-flow live' : 'cta-flow'} aria-hidden="true">
      {/* ---------- behind the card: sky, ground, reservoir, the plant ---------- */}
      <svg
        ref={back}
        viewBox={`0 0 ${W} ${VH}`}
        preserveAspectRatio="xMidYMid slice"
        className="cf-back"
      >
        <defs>
          <linearGradient id="cfEarth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cf-earth-1)" />
            <stop offset="1" stopColor="var(--cf-earth-2)" />
          </linearGradient>
          <radialGradient id="cfRes" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ffd9b8" stopOpacity=".95" />
            <stop offset=".35" stopColor="#ff8a4d" stopOpacity=".65" />
            <stop offset=".75" stopColor="#ff6a3d" stopOpacity=".16" />
            <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cfHaze" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ff7a45" stopOpacity=".3" />
            <stop offset="1" stopColor="#ff7a45" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cfCardGlow" cx="50%" cy="50%" r="50%">
            <stop offset=".55" stopColor="var(--accent)" stopOpacity=".14" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <clipPath id="cfResClip">
            <ellipse cx="1000" cy={RES_Y} rx="560" ry="44" />
          </clipPath>
          <linearGradient
            id="cfHotGrad"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={RES_Y}
            x2="0"
            y2={UNDER}
          >
            <stop offset="0" stopColor="#ffd2a8" />
            <stop offset="1" stopColor="#ff6a3d" />
          </linearGradient>
          <linearGradient id="cfFadeTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".12" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="cfMask">
            <rect width={W} height={VH} fill="url(#cfFadeTop)" />
          </mask>
          <filter id="cfBloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="cfBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>

        <g mask="url(#cfMask)">
          {stars.map((s, k) => (
            <circle
              key={k}
              cx={s.x}
              cy={s.y}
              r={s.r}
              className="cf-star"
              style={vars({ d: `${s.d}s` })}
            />
          ))}

          {/* a soft glow behind the card */}
          <ellipse
            cx={g.cx}
            cy={(box.y1 + box.y2) / 2}
            rx={(box.x2 - box.x1) * 0.75}
            ry={(box.y2 - box.y1) * 0.85}
            fill="url(#cfCardGlow)"
          />

          {/* ground in section */}
          <rect x="0" y={GROUND} width={W} height={VH - GROUND} fill="url(#cfEarth)" />
          <path
            d={`M0 ${GROUND + 52} C320 ${GROUND + 40} 680 ${GROUND + 66} 1020 ${GROUND + 54} S1680 ${GROUND + 42} ${W} ${GROUND + 58} V${VH} H0Z`}
            className="cf-layer"
          />
          <path
            d={`M0 ${GROUND + 110} C360 ${GROUND + 98} 740 ${GROUND + 124} 1080 ${GROUND + 112} S1700 ${GROUND + 100} ${W} ${GROUND + 116} V${VH} H0Z`}
            className="cf-layer deep"
          />
          {[GROUND + 26, GROUND + 80, GROUND + 150].map((y) => (
            <path key={y} d={`M0 ${y} H${W}`} className="cf-strata" />
          ))}
          <path d={`M0 ${GROUND} H${W}`} className="cf-ground" />

          {/* the reservoir: a porous lens of hot rock and water */}
          <ellipse cx="1000" cy={RES_Y} rx="760" ry="120" fill="url(#cfHaze)" className="cf-haze" />
          <ellipse cx="1000" cy={RES_Y} rx="560" ry="44" fill="url(#cfRes)" className="cf-res" />
          <g clipPath="url(#cfResClip)" className="cf-pores">
            {pores.map((p, k) => (
              <circle key={k} cx={p.x} cy={p.y} r={p.r} />
            ))}
          </g>
          <ellipse cx="1000" cy={RES_Y} rx="560" ry="44" className="cf-res-edge" />
          {[pw, iw].map((m) => (
            <g key={m.id}>
              {[0, 1, 2, 3].map((k) => (
                <path
                  key={k}
                  d={`M${mid(m) - 9} ${RES_Y - 18 + k * 9} h4 M${mid(m) + 5} ${RES_Y - 18 + k * 9} h4`}
                  className={m.id === 'pw' ? 'cf-perf in' : 'cf-perf out'}
                />
              ))}
            </g>
          ))}

          {/* the plant's pipes */}
          {[brineHot, brineCold, g.lift, g.back].map((d) => (
            <path key={d} d={d} className="cf-casing" />
          ))}
          <path d={brineHot} className="cf-core" stroke="url(#cfHotGrad)" />
          <path d={brineCold} className="cf-core cold" />
          <path d={g.lift} className="cf-core warm" />
          <path d={g.back} className="cf-core ret" />
          {plantStreams}

          <PipeTag x={hp.x + hp.w / 2} y={UNDER} text="← hot brine" cls="hot" />
          <Card m={pw} icon={icons.up} i={0} />
          <Card m={iw} icon={icons.down} i={3} />
          <Card m={hx} icon={icons.hx} i={1} />
          <Card m={hp} icon={icons.hp} i={2} />
        </g>
      </svg>

      {/* ---------- in front: the card's border is the heating grid, the town sits on top ---------- */}
      <svg
        ref={front}
        viewBox={`0 0 ${W} ${VH}`}
        preserveAspectRatio="xMidYMid slice"
        className="cf-front"
      >
        <defs>
          <linearGradient id="cfWarm" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff8a4d" stopOpacity=".55" />
            <stop offset=".6" stopColor="#ffb27a" stopOpacity=".2" />
            <stop offset="1" stopColor="#ffb27a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="cf-town">
          {g.houses.map((h, k) => {
            const base = g.top - 28;
            const tap = h.x + h.w / 2;
            const body = base - h.h;
            const hd = vars({ hd: `${h.delay}s` });
            return (
              <g key={k} className="cf-home" style={hd}>
                <path d={`M${tap} ${g.supplyY} V${base}`} className="cf-tap" />
                <clipPath id={`home-${k}`}>
                  <rect x={h.x} y={body} width={h.w} height={h.h} rx={h.tower ? 3 : 1} />
                </clipPath>
                {h.tower ? (
                  <rect x={h.x} y={body} width={h.w} height={h.h} rx="3" className="cf-house" />
                ) : (
                  <path
                    d={`M${h.x} ${base} V${body} l${h.w / 2} -12 l${h.w / 2} 12 V${base}Z`}
                    className="cf-house"
                  />
                )}
                {/* warmth rises inside as the hot water arrives */}
                <rect
                  x={h.x}
                  y={body}
                  width={h.w}
                  height={h.h}
                  clipPath={`url(#home-${k})`}
                  className="cf-warmth"
                  fill="url(#cfWarm)"
                />
                {h.tower
                  ? windowsOf(h.h, h.w, k + 3).map((wd, j) => (
                      <rect
                        key={j}
                        x={h.x + wd.x}
                        y={body + wd.y}
                        width="5"
                        height="7"
                        rx="1"
                        className={wd.on ? 'cf-win on' : 'cf-win'}
                      />
                    ))
                  : null}
                {/* the radiator: cold blue, then glowing as the heat arrives */}
                <g className="cf-rad">
                  <rect x={tap - 8} y={base - 11} width="16" height="8" rx="2" />
                  {[-4, 0, 4].map((dx) => (
                    <path key={dx} d={`M${tap + dx} ${base - 10} v6`} />
                  ))}
                </g>
                {/* heat waves off the roof */}
                {[-5, 5].map((dx, j) => (
                  <path
                    key={dx}
                    d={`M${tap + dx} ${body - (h.tower ? 6 : 16)} q4 -6 0 -12 q-4 -6 0 -12`}
                    className="cf-wave"
                    style={vars({ hd: `${h.delay}s`, j })}
                  />
                ))}
              </g>
            );
          })}
        </g>

        {[g.mainHot, g.mainCold, g.hot, g.cold].map((d, i) => (
          <path
            key={d}
            d={d}
            className={i < 2 ? 'cf-casing cf-main-pipe' : 'cf-casing cf-ring-pipe'}
          />
        ))}
        <path d={g.mainHot} className="cf-core warm" />
        <path d={g.mainCold} className="cf-core ret" />
        <path d={g.hot} className="cf-core warm big" />
        <path d={g.cold} className="cf-core ret big" />
        {gridStreams}
        {mainStreams}
        {/* the joints where the pipes leave the card */}
        {[
          [g.hotX, g.ring.y1, 'warm'],
          [g.coldX, g.ring.y1, 'ret'],
          [g.hotX, g.ring.y2, 'warm'],
          [g.coldX, g.ring.y2, 'ret'],
        ].map(([x, y, k]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="8" className={`cf-joint ${k}`} />
        ))}

        <PipeTag x={g.ring.x2} y={(g.ring.y1 + g.ring.y2) / 2} text="supply ↑" cls="warm" />
        <PipeTag x={g.ring.x1} y={(g.ring.y1 + g.ring.y2) / 2} text="return ↓" cls="ret" />
        <PipeTag x={g.ring.x2 - 90} y={g.supplyY} text="supply main" cls="warm" small />
        <PipeTag x={g.ring.x1 + 90} y={g.top} text="return main" cls="ret" small />
      </svg>
    </div>
  );
}

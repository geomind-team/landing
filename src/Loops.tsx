import { useEffect, useRef } from 'react';
import { loops } from './content';
import { useInView, useReducedMotion } from './hooks';

function useSmil(): [
  React.RefObject<HTMLDivElement | null>,
  React.RefObject<SVGSVGElement | null>,
] {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.2);
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (reduced || !inView) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [reduced, inView]);
  return [wrap, svg];
}

function Dot({ path, dur, begin = 0 }: { path: string; dur: number; begin?: number }) {
  return (
    <circle r="4" className="packet">
      <animateMotion dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" path={path} />
    </circle>
  );
}

function Box({
  x,
  y,
  w = 78,
  label,
  accent = false,
}: {
  x: number;
  y: number;
  w?: number;
  label: string;
  accent?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="36" rx="10" className={accent ? 'lbox accent' : 'lbox'} />
      <text x={x + w / 2} y={y + 22} textAnchor="middle" className="llabel">
        {label}
      </text>
    </g>
  );
}

function DesignLoop() {
  const [wrap, svg] = useSmil();
  return (
    <div ref={wrap}>
      <svg
        ref={svg}
        viewBox="0 0 340 170"
        role="img"
        aria-label="DesignLoop: design, verify, and go round again until the result is verified."
      >
        <path d="M108 100 H152 M232 100 H266" className="edge" />
        <path d="M190 82 C190 30, 70 30, 70 82" className="edge dash" />
        <Dot path="M70 100 H190 H297" dur={3.6} />
        <Dot path="M190 82 C190 30, 70 30, 70 82" dur={3.6} begin={1.8} />
        <Box x={30} y={82} label="Design" />
        <Box x={152} y={82} label="Verify" />
        <Box x={262} y={82} w={70} label="Result" accent />
        <text x="130" y="28" textAnchor="middle" className="lnote">
          not yet: refine
        </text>
      </svg>
    </div>
  );
}

function CompareLoop() {
  const [wrap, svg] = useSmil();
  const lanes = [34, 84, 134];
  return (
    <div ref={wrap}>
      <svg
        ref={svg}
        viewBox="0 0 340 170"
        role="img"
        aria-label="CompareLoop: each alternative is designed and verified on its own, then compared."
      >
        {lanes.map((y) => (
          <path
            key={y}
            d={`M96 ${y} H116 M196 ${y} H224 C 244 ${y}, 244 84, 262 84`}
            className="edge"
          />
        ))}
        {lanes.map((y, i) => (
          <Dot
            key={y}
            path={`M58 ${y} H156 H224 C 244 ${y}, 244 84, 276 84`}
            dur={4.2}
            begin={i * 0.7}
          />
        ))}
        {lanes.map((y, i) => (
          <g key={y}>
            <Box x={20} y={y - 18} w={76} label={`Option ${'ABC'[i]}`} />
            <Box x={116} y={y - 18} w={80} label="Verify" />
          </g>
        ))}
        <Box x={262} y={66} w={68} label="Compare" accent />
      </svg>
    </div>
  );
}

export function Loops() {
  const art = [<DesignLoop key="d" />, <CompareLoop key="c" />];
  return (
    <ul className="loops">
      {loops.map((l, i) => (
        <li key={l.name} className="card" data-reveal data-spot style={{ ['--i' as string]: i }}>
          {art[i]}
          <h3 className="mono">{l.name}</h3>
          <p>{l.text}</p>
        </li>
      ))}
    </ul>
  );
}

import { useEffect, useRef, useState } from 'react';
import { twin } from './content';
import { useInView, useReducedMotion } from './hooks';

const W = 640;
const H = 250;
const demand = (u: number) =>
  0.5 +
  0.2 * Math.sin(u * 6.283 * 1.1 + 0.6) +
  0.1 * Math.sin(u * 6.283 * 2.9 + 1.3) +
  0.05 * Math.sin(u * 6.283 * 6.2 + 0.2);
const output = (u: number) => 0.55 * demand(u - 0.015) + 0.45 * demand(u - 0.045) + 0.012;
const X = (u: number) => u * W;
const Y = (v: number) => H - 24 - v * (H - 60);

function line(fn: (u: number) => number, a: number, b: number, shift = 0, n = 90) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    d += `${i ? 'L' : 'M'}${X(u - shift).toFixed(1)} ${Y(fn(u)).toFixed(1)}`;
  }
  return d;
}

const MODES = ['sim', 'replay', 'live'] as const;
const checks = ['Units', 'Requirements', 'Economics'] as const;

/** Illustrative chart of a plant following a demand series, in the three ways GEMINI runs. */
export function TwinChart() {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.25);
  const [mode, setMode] = useState(0);
  const dem = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const out = useRef<SVGPathElement>(null);
  const rec = useRef<SVGPathElement>(null);
  const head = useRef<SVGGElement>(null);
  const hover = useRef<number | null>(null);
  const kind = MODES[mode];

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      let a = 0;
      let b = 1;
      let head_u = 1;
      if (kind === 'sim') {
        const p = (t % 9) / 6.5;
        head_u = Math.min(p, 1);
        b = head_u;
      } else if (kind === 'replay') {
        head_u = hover.current ?? (t % 8) / 8;
      } else {
        a = t * 0.05;
        b = a + 1;
        head_u = b;
      }
      const shift = kind === 'live' ? a : 0;
      const from = kind === 'live' ? a : 0;
      const to = kind === 'replay' ? head_u : b;
      const d = line(demand, from, to, shift);
      dem.current?.setAttribute('d', d);
      area.current?.setAttribute(
        'd',
        `${d} L${X(to - shift).toFixed(1)} ${H - 24} L${X(from - shift).toFixed(1)} ${H - 24}Z`,
      );
      out.current?.setAttribute('d', line(output, from, to, shift));
      if (kind === 'replay') rec.current?.setAttribute('d', line(demand, 0, 1));
      const hx = X(head_u - shift);
      head.current?.setAttribute('transform', `translate(${hx.toFixed(1)} 0)`);
      head.current?.querySelector('circle')?.setAttribute('cy', Y(demand(head_u)).toFixed(1));
      head.current?.querySelectorAll('circle')[1]?.setAttribute('cy', Y(output(head_u)).toFixed(1));
    };
    draw(performance.now());
    if (reduced || !inView) return;
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [kind, inView, reduced]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (kind !== 'replay') return;
    const r = e.currentTarget.getBoundingClientRect();
    hover.current = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
  };

  return (
    <div ref={wrap} className="twin-demo" data-spot>
      <div className="tabs" role="tablist" aria-label="How the twin runs">
        {twin.map((t, i) => (
          <button
            key={t.name}
            role="tab"
            aria-selected={i === mode}
            className={i === mode ? 'tab on' : 'tab'}
            onClick={() => setMode(i)}
          >
            {t.name}
          </button>
        ))}
      </div>
      <p className="tab-text" aria-live="polite">
        {twin[mode].text}
      </p>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart"
        role="img"
        aria-label="Illustration: a plant's output follows a demand series over time."
        onPointerMove={onMove}
        onPointerLeave={() => (hover.current = null)}
      >
        <defs>
          <linearGradient id="demand-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".35" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.2, 0.45, 0.7, 0.95].map((v) => (
          <line key={v} x1="0" x2={W} y1={Y(v)} y2={Y(v)} className="grid" />
        ))}
        {kind === 'replay' && <path ref={rec} className="recorded" />}
        <path ref={area} fill="url(#demand-fill)" />
        <path ref={dem} className="s-demand" />
        <path ref={out} className="s-output" />
        <g ref={head} className="head">
          <line x1="0" x2="0" y1="14" y2={H - 24} />
          <circle r="5" className="d1" />
          <circle r="5" className="d2" />
        </g>
        <text x="8" y="16" className="axis">
          demand
        </text>
        <text x={W - 8} y="16" textAnchor="end" className="axis out">
          plant output
        </text>
        <text x={W - 8} y={H - 6} textAnchor="end" className="axis">
          time
        </text>
      </svg>

      <div className="checks-row">
        <span className="tag">Illustrative</span>
        <ul key={kind} className="checks">
          {checks.map((c, i) => (
            <li key={c} style={{ ['--i' as string]: i }}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              {c} checked
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

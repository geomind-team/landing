import { useEffect, useState } from 'react';
import { useInView, useReducedMotion } from './hooks';

const layers = [
  {
    id: 'web',
    name: 'Web app',
    product: 'GeoMind',
    what: 'Chat, case, flowsheet, studies, results and report, with every run streaming live.',
    tech: 'React · React Flow · ELK · WebSocket',
  },
  {
    id: 'api',
    name: 'Backend',
    product: 'GeoMind',
    what: 'Projects, files, runs and studies; long work runs on workers and resumes after a restart.',
    tech: 'FastAPI · Celery · Postgres · MinIO',
  },
  {
    id: 'agents',
    name: 'Agents',
    product: 'GeoMind',
    what: 'Seventeen agents that set the case, design, cost and explain, each value with its source.',
    tech: '17 agents · 16 skills · event log',
  },
  {
    id: 'gemini',
    name: 'Digital twin',
    product: 'GEMINI',
    what: 'The physics and engine: plants, units, economics and studies. The source of truth.',
    tech: '48 modules · 16 plants · 6 studies',
  },
] as const;

const CX = 230;
const W = 300;
const H = 150;
const GAP = 86;
const TOP = 70;

const plate = (y: number) =>
  `M${CX} ${y - H / 2} L${CX + W / 2} ${y} L${CX} ${y + H / 2} L${CX - W / 2} ${y} Z`;
const side = (y: number, t = 12) =>
  `M${CX - W / 2} ${y} L${CX} ${y + H / 2} L${CX + W / 2} ${y} L${CX + W / 2} ${y + t} L${CX} ${y + H / 2 + t} L${CX - W / 2} ${y + t} Z`;

/** The four layers as stacked isometric plates; a request goes down, a checked answer comes up. */
export function Stack() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (reduced || !inView || hover) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % layers.length), 2600);
    return () => window.clearInterval(id);
  }, [reduced, inView, hover]);

  const cur = layers[active];
  const ys = layers.map((_, i) => TOP + i * GAP);
  const last = ys[ys.length - 1];

  return (
    <div
      ref={ref}
      className="stackviz"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <svg viewBox="0 0 460 420" className="stack-svg" aria-hidden="true">
        <defs>
          <linearGradient id="plateGeo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--plate-a)" />
            <stop offset="1" stopColor="var(--plate-b)" />
          </linearGradient>
          <linearGradient id="plateGem" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffb27a" stopOpacity=".55" />
            <stop offset="1" stopColor="#ff6a3d" stopOpacity=".35" />
          </linearGradient>
        </defs>
        {/* the line through all layers */}
        <path d={`M${CX} ${TOP - 40} V${last + 40}`} className="stack-axis" />
        {ys
          .map((y, i) => ({ y, i }))
          .reverse()
          .map(({ y, i }) => {
            const l = layers[i];
            const on = i === active;
            return (
              <g
                key={l.id}
                className={`plate-g${on ? ' on' : ''}${l.product === 'GEMINI' ? ' gem' : ''}`}
                style={{ transform: on ? 'translateY(-10px)' : undefined }}
              >
                <path d={side(y)} className="plate-side" />
                <path
                  d={plate(y)}
                  className="plate-top"
                  fill={l.product === 'GEMINI' ? 'url(#plateGem)' : 'url(#plateGeo)'}
                />
                <path d={plate(y)} className="plate-edge" />
                {/* small grid on the plate */}
                {[-1, 0, 1].map((k) => (
                  <path
                    key={k}
                    className="plate-grid"
                    d={`M${CX - W / 4 + k * 30} ${y - H / 4 + k * 15} L${CX + W / 4 + k * 30} ${y + H / 4 + k * 15}`}
                  />
                ))}
              </g>
            );
          })}
        <circle r="5" className="stack-packet down">
          <animateMotion dur="2.6s" repeatCount="indefinite" path={`M${CX} ${TOP - 30} V${last}`} />
        </circle>
        <circle r="5" className="stack-packet up">
          <animateMotion
            dur="2.6s"
            begin="1.3s"
            repeatCount="indefinite"
            path={`M${CX + 6} ${last} V${TOP - 30}`}
          />
        </circle>
      </svg>

      <ol className="stack-list">
        {layers.map((l, i) => (
          <li key={l.id}>
            <button
              type="button"
              className={i === active ? 'stack-item on' : 'stack-item'}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              onPointerEnter={() => setActive(i)}
            >
              <span className={l.product === 'GEMINI' ? 'stack-prod gem' : 'stack-prod'}>
                {l.product}
              </span>
              <strong>{l.name}</strong>
              <span className="stack-tech mono">{l.tech}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="stack-what" aria-live="polite" key={cur.id}>
        {cur.what}
      </p>
    </div>
  );
}

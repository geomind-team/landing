import { useEffect, useState } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

/**
 * gm.study.evolve, as gemini/study/evolve.py and study/_utils/genetic.py implement it: NSGA-II
 * over structure and sizes at once. The chart is an illustration of how a population moves
 * toward the Pareto front over generations; it is not a run.
 */

const N = 40;
const GENS = 22;

function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

type P = { x: number; y: number; bad: boolean };
/** The front the illustration converges to: lower cost costs more CO2. */
const front = (x: number) => 0.06 + 0.11 / (x - 0.08);

function generations(): P[][] {
  const r = lcg(42);
  let pop: P[] = Array.from({ length: N }, () => ({
    x: 0.22 + r() * 0.74,
    y: 0.25 + r() * 0.7,
    bad: r() < 0.28,
  }));
  const out = [pop];
  for (let g = 1; g <= GENS; g++) {
    const k = 0.22 + 0.02 * g;
    pop = pop.map((p, i) => {
      const tx = Math.min(0.95, Math.max(0.2, p.x + (r() - 0.5) * 0.08 * (1 - g / GENS)));
      const ty = Math.max(front(tx), 0.06);
      const jitter = (r() - 0.3) * 0.12 * (1 - g / GENS);
      // failing designs rank last: they are replaced by feasible children early
      const bad = p.bad && g < 3 + (i % 5);
      return { x: tx, y: p.y + (ty + Math.max(jitter, 0) - p.y) * k, bad };
    });
    out.push(pop);
  }
  return out;
}

/** The designs no other design beats on both figures. */
function paretoOf(pop: P[]): P[] {
  const ok = pop.filter((p) => !p.bad);
  return ok
    .filter((p) => !ok.some((q) => q !== p && q.x <= p.x && q.y <= p.y && (q.x < p.x || q.y < p.y)))
    .sort((a, b) => a.x - b.x);
}

/** Area dominated by the front up to the reference point (1.1, 1.1), as evolve reports it. */
function hypervolume(f: P[]): number {
  let area = 0;
  let prevY = 1.1;
  for (const p of f) {
    area += (1.1 - p.x) * (prevY - p.y);
    prevY = p.y;
  }
  return area;
}

const X = (x: number) => 40 + x * 330;
const Y = (y: number) => 230 - y * 210;

const ops = [
  [
    'Genome',
    'continuous, integer and categorical genes: sizes, doublet count, optional equipment, choices',
  ],
  ['Crossover', 'simulated binary (SBX), uniform for choices'],
  ['Mutation', 'polynomial; random reset for choices'],
  ['Ranking', 'non-dominated fronts and crowding distance'],
  ['Constraints', 'feasibility first: a failing design ranks after every feasible one'],
  ['Local search', 'half the children are compass steps from the best structures'],
  ['Repeatable', 'one seed gives the same front, however many processes run it'],
] as const;

const ALL = generations();

export function Evolve() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [g, setG] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setG((v) => (v >= GENS + 6 ? 0 : v + 1)), 420);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  const gen = reduced ? GENS : Math.min(g, GENS);
  const pop = ALL[gen];
  const f = paretoOf(pop);
  const hv = hypervolume(f);
  const line = f.map((p, i) => `${i ? 'L' : 'M'}${X(p.x)} ${Y(p.y)}`).join(' ');

  return (
    <div ref={ref} className="evolve">
      <div className="card evo-card" data-spot>
        <div className="evo-head">
          <span className="tag">Illustrative run</span>
          <span className="mono evo-gen">
            generation <strong>{gen}</strong> · front <strong>{f.length}</strong> · hypervolume{' '}
            <strong>{hv.toFixed(3)}</strong>
          </span>
        </div>
        <svg viewBox="0 0 400 260" className="evo-svg" aria-hidden="true">
          <path d="M40 20 V230 H385" className="evo-axis" />
          <text x="385" y="250" textAnchor="end" className="evo-lab">
            cost of heat →
          </text>
          <text x="46" y="16" className="evo-lab">
            ↑ CO2
          </text>
          <path d={line} className="evo-front" />
          {pop.map((p, i) => {
            const onFront = f.includes(p);
            return (
              <g
                key={i}
                className={p.bad ? 'evo-pt bad' : onFront ? 'evo-pt front' : 'evo-pt'}
                style={{ transform: `translate(${X(p.x)}px, ${Y(p.y)}px)` }}
              >
                {p.bad ? <path d="M-4 -4 L4 4 M4 -4 L-4 4" /> : <circle r={onFront ? 5 : 3.6} />}
              </g>
            );
          })}
        </svg>
        <div className="genome" aria-hidden="true">
          {[
            ['doublets', 'int', '2'],
            ['heat_pump', 'on/off', 'on'],
            ['chiller', 'choice', 'absorption'],
            ['depth', 'm', '2,400'],
            ['hp size', 'MW', '6.5'],
          ].map(([name, kind, v], i) => (
            <span key={name} className="gene" style={vars({ i })}>
              <i className="mono">{name}</i>
              <b className="mono">{v}</b>
              <small>{kind}</small>
            </span>
          ))}
        </div>
        <p className="note">An example genome; values are illustrative.</p>
      </div>
      <ul className="evo-ops">
        {ops.map(([k, v], i) => (
          <li key={k} data-reveal style={vars({ i: i % 4 })}>
            <strong>{k}</strong>
            <span>{v}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

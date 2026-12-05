import { useEffect, useState } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

/** How gemini/compiler turns a plant into one computation graph and runs it on whole arrays. */
const stages = [
  {
    k: 'Trace',
    t: 'Each module’s real forward() runs once on proxy values. Every operation it makes becomes a node; a whole plant traces into one graph.',
  },
  {
    k: 'Simplify',
    t: 'Repeated work is merged: common subexpressions are found in one sweep. On the ESP model, 120 nodes become 109, with identical results.',
  },
  {
    k: 'Cache',
    t: 'One graph per plant structure, shared by every copy. Parameters are inputs, so changing a number never traces again.',
  },
  {
    k: 'Run',
    t: 'The parts that hold no state run once over all time steps as arrays; state advances in one scan; a recycle loop is one fixed-point node.',
  },
  {
    k: 'Batch',
    t: 'Study trials run in lockstep: trials of one structure stack as rows of one pass, up to 40,000 rows at a time.',
  },
] as const;

// a small graph: inlets on the left, ops in the middle, outlets on the right
const nodes = [
  { id: 'm_in', x: 40, y: 50, op: 'm_dot', role: 'in' },
  { id: 'T_in', x: 40, y: 120, op: 'T', role: 'in' },
  { id: 'p_in', x: 40, y: 190, op: 'p', role: 'in' },
  { id: 'k', x: 40, y: 260, op: 'opening', role: 'param' },
  { id: 'cp', x: 150, y: 85, op: 'cp(T)', role: 'op' },
  { id: 'mul', x: 150, y: 160, op: 'mul', role: 'op' },
  { id: 'kv', x: 150, y: 235, op: 'interp', role: 'op' },
  { id: 'dp', x: 260, y: 200, op: 'pow', role: 'op' },
  { id: 'dup', x: 260, y: 120, op: 'mul', role: 'dup' },
  { id: 'chk', x: 360, y: 235, op: 'check', role: 'check' },
  { id: 'loop', x: 360, y: 150, op: 'fixed_point', role: 'loop' },
  { id: 'scan', x: 460, y: 110, op: 'scan', role: 'loop' },
  { id: 'T_out', x: 560, y: 80, op: 'T', role: 'out' },
  { id: 'p_out', x: 560, y: 190, op: 'p', role: 'out' },
] as const;
const edges: [string, string][] = [
  ['m_in', 'mul'],
  ['T_in', 'cp'],
  ['cp', 'mul'],
  ['T_in', 'dup'],
  ['cp', 'dup'],
  ['p_in', 'dp'],
  ['k', 'kv'],
  ['kv', 'dp'],
  ['mul', 'loop'],
  ['dup', 'loop'],
  ['dp', 'chk'],
  ['dp', 'loop'],
  ['loop', 'scan'],
  ['scan', 'T_out'],
  ['chk', 'p_out'],
  ['loop', 'p_out'],
];
const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
/** Each box is as wide as its label. */
const half = (op: string) => Math.max(30, op.length * 3.6 + 11);

export function Compiler() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setStage((s) => (s + 1) % stages.length), 2600);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  const s = reduced ? 3 : stage;
  return (
    <div ref={ref} className={`compiler stage-${s}`}>
      <div className="card graph-card" data-spot>
        <div className="graph-top">
          <span className="tag">Illustrative graph</span>
          <span className="mono graph-step">
            {String(s + 1).padStart(2, '0')} · {stages[s].k}
          </span>
        </div>
        <svg viewBox="0 0 600 300" className="cg-svg" aria-hidden="true">
          {edges.map(([a, b], i) => {
            const p = at[a];
            const q = at[b];
            const mx = (p.x + q.x) / 2;
            const dead = a === 'dup' || b === 'dup';
            return (
              <path
                key={a + b}
                d={`M${p.x + half(p.op)} ${p.y} C${mx} ${p.y} ${mx} ${q.y} ${q.x - half(q.op)} ${q.y}`}
                className={dead ? 'cg-edge dup' : 'cg-edge'}
                pathLength={1}
                style={vars({ i })}
              />
            );
          })}
          {nodes.map((n, i) => (
            <g key={n.id} className={`cg-node r-${n.role}`} style={vars({ i })}>
              <rect x={n.x - half(n.op)} y={n.y - 14} width={half(n.op) * 2} height="28" rx="8" />
              <text x={n.x} y={n.y + 4} textAnchor="middle">
                {n.op}
              </text>
            </g>
          ))}
          <g className="cg-cache">
            <rect x="430" y="232" width="150" height="44" rx="10" />
            <text x="505" y="251" textAnchor="middle">
              GraphCache
            </text>
            <text x="505" y="267" textAnchor="middle" className="small">
              one graph per structure
            </text>
          </g>
        </svg>
        <div className="cg-rows" aria-hidden="true">
          {Array.from({ length: 4 }, (_, t) => (
            <div key={t} className="cg-trial" style={vars({ t })}>
              <span className="mono">trial {t + 1}</span>
              <div className="cg-cells">
                {Array.from({ length: 36 }, (_, i) => (
                  <i key={i} style={vars({ i })} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <ol className="cg-stages">
        {stages.map((st, i) => (
          <li key={st.k} className={i === s ? 'on' : ''}>
            <button type="button" onClick={() => setStage(i)}>
              <span className="mono cg-n">{String(i + 1).padStart(2, '0')}</span>
              <strong>{st.k}</strong>
            </button>
            <p>{st.t}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

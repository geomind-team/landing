import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

type N = { id: string; x: number; y: number; t: string; s?: string; w?: number; kind?: string };
const nodes: N[] = [
  { id: 'browser', x: 80, y: 200, t: 'Browser', s: 'React app' },
  { id: 'cf', x: 240, y: 200, t: 'Cloudflare', s: 'outbound tunnel' },
  { id: 'traefik', x: 400, y: 200, t: 'Traefik', s: 'TLS, routing' },
  { id: 'api', x: 580, y: 200, t: 'FastAPI', s: '95 operations', kind: 'hub' },
  { id: 'worker', x: 580, y: 330, t: 'Workers', s: 'agents and GEMINI', kind: 'hub' },
  { id: 'pg', x: 850, y: 70, t: 'Postgres', s: '17 tables' },
  { id: 'redis', x: 850, y: 150, t: 'Redis', s: 'queue, live events' },
  { id: 'minio', x: 850, y: 230, t: 'MinIO', s: 'files, reports' },
  { id: 'searx', x: 850, y: 310, t: 'SearXNG', s: 'private web search' },
  { id: 'sandbox', x: 850, y: 390, t: 'Python sandbox', s: 'no network' },
];
const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
const BW = 132;
const BH = 50;

function path(a: string, b: string) {
  const p = at[a];
  const q = at[b];
  if (p.y === q.y) return `M${p.x + BW / 2} ${p.y} H${q.x - BW / 2}`;
  if (p.x === q.x) return `M${p.x} ${p.y + BH / 2} V${q.y - BH / 2}`;
  const x1 = p.x + BW / 2;
  const x2 = q.x - BW / 2;
  const m = Math.round((x1 + x2) / 2);
  const r = 10;
  const dy = q.y > p.y ? 1 : -1;
  return `M${x1} ${p.y} H${m - r} Q${m} ${p.y} ${m} ${p.y + dy * r} V${q.y - dy * r} Q${m} ${q.y} ${m + r} ${q.y} H${x2}`;
}

const links: [string, string, number][] = [
  ['browser', 'cf', 0],
  ['cf', 'traefik', 0.5],
  ['traefik', 'api', 1],
  ['api', 'worker', 1.6],
  ['api', 'pg', 1.6],
  ['api', 'redis', 1.8],
  ['api', 'minio', 2],
  ['worker', 'searx', 2.4],
  ['worker', 'sandbox', 2.6],
];

const facts = [
  { k: 'Live', v: 'WebSocket with a heartbeat, server-sent events as the fallback' },
  {
    k: 'Runs',
    v: 'An event log per run: resumed after a restart, replayed, exported as JSON or Markdown',
  },
  {
    k: 'Control',
    v: 'Four permission modes (auto, ask, read-only, plan) with allow, ask or deny per tool',
  },
  { k: 'Limits', v: 'Token, cost, time and project budgets stop a run before it overspends' },
  { k: 'Context', v: 'The Summarizer compacts long chats so a run never loses the thread' },
  {
    k: 'Sandbox',
    v: 'Agent Python runs in Docker with no network, a read-only root and CPU, memory and time limits',
  },
];

/** The eval suites of geomind/evals/tasks and how many tasks each holds: 19 in all. */
const suiteSizes = [
  ['challenge2', 7],
  ['analysis_lead', 5],
  ['design_lead', 3],
  ['alternatives', 1],
  ['compare', 1],
  ['coordinator', 1],
  ['explainer', 1],
] as const;
const suites = suiteSizes.map(([name, n], k) => ({
  name,
  n,
  start: suiteSizes.slice(0, k).reduce((t, [, m]) => t + m, 0),
}));

const tests = [
  { name: 'geomind', n: 1890 },
  { name: 'backend', n: 698 },
  { name: 'frontend', n: 460 },
];
const MAXT = 1890;

export function Platform({ part }: { part: 'arch' | 'detail' }) {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.2);
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (reduced || !inView) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [reduced, inView]);

  return (
    <div ref={wrap} className={`platform part-${part}`}>
      {part === 'arch' ? (
        <div className="arch card" data-spot data-reveal>
          <svg
            ref={svg}
            viewBox="0 0 960 440"
            role="img"
            aria-label="Production: the browser reaches Traefik through a Cloudflare tunnel; FastAPI serves the app, workers run the agents and GEMINI, with Postgres, Redis, MinIO, a private search engine and a Python sandbox."
          >
            <path
              d={`M${at.api.x} ${at.api.y - BH / 2} V120 Q${at.api.x} 110 ${at.api.x - 10} 110 H${at.browser.x + 10} Q${at.browser.x} 110 ${at.browser.x} 120 V${at.browser.y - BH / 2}`}
              className="arch-live"
            />
            <text
              x={(at.browser.x + at.api.x) / 2}
              y="100"
              textAnchor="middle"
              className="arch-note"
            >
              live stream of every agent step
            </text>
            {links.map(([a, b]) => (
              <path key={a + b} d={path(a, b)} className="arch-edge" />
            ))}
            {links.map(([a, b, t]) => (
              <circle key={a + b} r="3.5" className="arch-packet">
                <animateMotion
                  dur="3.4s"
                  begin={`${t}s`}
                  repeatCount="indefinite"
                  path={path(a, b)}
                />
              </circle>
            ))}
            <circle r="4" className="arch-packet live">
              <animateMotion
                dur="2.4s"
                repeatCount="indefinite"
                path={`M${at.api.x} ${at.api.y - BH / 2} V120 Q${at.api.x} 110 ${at.api.x - 10} 110 H${at.browser.x + 10} Q${at.browser.x} 110 ${at.browser.x} 120 V${at.browser.y - BH / 2}`}
              />
            </circle>
            {nodes.map((n) => (
              <g key={n.id} className={`arch-node ${n.kind ?? ''}`}>
                <rect x={n.x - BW / 2} y={n.y - BH / 2} width={BW} height={BH} rx="11" />
                <text x={n.x} y={n.y - 3} textAnchor="middle" className="an-t">
                  {n.t}
                </text>
                <text x={n.x} y={n.y + 14} textAnchor="middle" className="an-s">
                  {n.s}
                </text>
              </g>
            ))}
          </svg>
        </div>
      ) : null}
      {part === 'arch' ? null : (
        <>
          <ul className="facts">
            {facts.map((f, i) => (
              <li key={f.k} data-reveal style={vars({ i: i % 3 })}>
                <span className="mono fact-k">{f.k}</span>
                <p>{f.v}</p>
              </li>
            ))}
          </ul>

          <div className="quality">
            <div className="card" data-reveal data-spot>
              <h3>Evals judged by code</h3>
              <p>
                Nineteen tasks in seven suites check what the agents did: numbers, tools, questions,
                sources and whether the design was verified. Every criterion is checked by code,
                never by another model.
              </p>
              <ul className="eval-suites" aria-label="Eval suites and their tasks">
                {suites.map((su) => (
                  <li key={su.name}>
                    <span className="mono">{su.name}</span>
                    <span className="eval-cells" aria-hidden="true">
                      {Array.from({ length: su.n }, (_, j) => (
                        <i key={j} style={vars({ i: su.start + j })}>
                          <svg viewBox="0 0 16 16">
                            <path d="M4 8.500l2.500 2.500 5.500-6" />
                          </svg>
                        </i>
                      ))}
                    </span>
                    <span className="eval-n mono">{su.n}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card" data-reveal data-spot style={vars({ i: 1 })}>
              <h3>Tests in every repo</h3>
              <p>Unit, integration and end-to-end tests, offline and without a model.</p>
              <ul className="bars">
                {tests.map((t, i) => (
                  <li key={t.name} style={vars({ w: t.n / MAXT, i })}>
                    <span className="mono">{t.name}</span>
                    <span className="tbar">
                      <i />
                    </span>
                    <strong>{t.n.toLocaleString('en')}</strong>
                  </li>
                ))}
              </ul>
              <p className="note">Counted test functions, before parametrisation.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

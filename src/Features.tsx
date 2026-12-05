import type { ReactNode } from 'react';
import { skills } from './content';
import { vars } from './hooks';

/* ---------- small looping illustrations (CSS-only, paused with reduced motion) ---------- */

function LiveTree() {
  const rows = [
    { d: 0, name: 'Coordinator', what: 'routing' },
    { d: 1, name: 'ProjectLead', what: 'planning' },
    { d: 2, name: 'CaseLead', what: 'set_case' },
    { d: 2, name: 'DesignLead', what: 'sizing' },
    { d: 3, name: 'WellEngineer', what: 'proposal' },
    { d: 3, name: 'ReservoirEngineer', what: 'proposal' },
  ];
  return (
    <div className="ill tree" aria-hidden="true">
      {rows.map((r, i) => (
        <div key={r.name} className="tree-row" style={vars({ i, d: r.d })}>
          <span className="spin" />
          <span className="mono">{r.name}</span>
          <span className="tree-what">{r.what}</span>
        </div>
      ))}
      <div className="tokens mono">
        <span className="count" /> tokens
      </div>
    </div>
  );
}

function Approval() {
  return (
    <div className="ill approval" aria-hidden="true">
      <div className="ap-card">
        <div className="ap-head">
          <span className="ap-icon">?</span>
          <div className="ap-text">
            <strong className="mono">ProjectLead</strong>
            <span>
              asks to run <code>set_case</code>
            </span>
          </div>
        </div>
        <div className="ap-foot">
          <div className="ap-actions">
            <span className="ap-btn deny">Deny</span>
            <span className="ap-btn allow">
              Allow
              <span className="cursor" />
            </span>
          </div>
          <div className="ap-done">
            <span className="ap-tick">✓</span> Allowed · run continues
          </div>
        </div>
      </div>
    </div>
  );
}

function Flowsheet() {
  const nodes = [
    { x: 14, y: 22, t: 'ProductionWell' },
    { x: 150, y: 22, t: 'HeatExchanger' },
    { x: 150, y: 96, t: 'HeatPump' },
    { x: 286, y: 96, t: 'HeatingGrid' },
  ];
  return (
    <svg className="ill flow-ill" viewBox="0 0 400 150" aria-hidden="true">
      <path pathLength="1" className="wire w1" d="M124 40 H150" />
      <path pathLength="1" className="wire w2" d="M205 58 V96" />
      <path pathLength="1" className="wire w3" d="M260 114 H286" />
      <path pathLength="1" className="wire w4" d="M69 58 V104 Q69 114 79 114 H150" />
      {nodes.map((n, i) => (
        <g key={n.t} className="fs-node" style={vars({ i })}>
          <rect x={n.x} y={n.y} width="110" height="36" rx="8" />
          <text x={n.x + 55} y={n.y + 22} textAnchor="middle">
            {n.t}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Knowledge() {
  const files = [
    { n: 'brief.pdf', k: 'pdf' },
    { n: 'demand-2025.csv', k: 'csv' },
    { n: 'tariffs.pdf', k: 'pdf' },
    { n: 'site-survey.md', k: 'md' },
  ];
  return (
    <div className="ill know" aria-hidden="true">
      <ul className="know-files">
        {files.map((f, i) => (
          <li key={f.n} style={vars({ i })}>
            <span className={`know-kind k-${f.k}`}>{f.k}</span>
            <span className="mono know-name">{f.n}</span>
            <span className="know-ok">indexed</span>
          </li>
        ))}
      </ul>
      <div className="know-search">
        <div className="know-q mono">
          <svg viewBox="0 0 24 24">
            <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.300-4.300" />
          </svg>
          <span className="know-typed">gas price</span>
        </div>
        <div className="know-hit" style={vars({ i: 0 })}>
          <span className="mono know-src">tariffs.pdf · page 4</span>
          <span>
            … the <mark>gas price</mark> for the heating plant …
          </span>
        </div>
        <div className="know-hit" style={vars({ i: 1 })}>
          <span className="mono know-src">brief.pdf · page 2</span>
          <span>
            … assume the <mark>gas price</mark> of the tariff sheet …
          </span>
        </div>
      </div>
    </div>
  );
}

function Health() {
  return (
    <ul className="ill health" aria-hidden="true">
      {['reachable', 'initialize', 'auth', 'tools'].map((s, i) => (
        <li key={s} style={vars({ i })}>
          <span className="hc-dot" />
          <span className="mono">{s}</span>
          <span className="hc-ok">ok</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- icons ---------- */

const I = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const icons = {
  case: I('M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6'),
  study: I('M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9'),
  results: I('M4 20V10M10 20V4M16 20v-7M22 20H2'),
  report: I('M6 2h9l5 5v15H6zM15 2v5h5M9 12h8M9 16h8M9 8h3'),
  knowledge: I('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13'),
  runs: I('M3 12h4l3-8 4 16 3-8h4'),
  memory: I(
    'M12 3a6 6 0 0 0-6 6c0 2.200 1.200 3.500 2 4.500V17h8v-3.500c.800-1 2-2.300 2-4.500a6 6 0 0 0-6-6zM9 21h6',
  ),
  tools: I(
    'M14.700 6.300a4 4 0 0 0-5.400 5.400L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.500 2.500-2.500-.500-.500-2.500z',
  ),
  usage: I('M12 2v20M17 6H9.500a3.500 3.500 0 0 0 0 7h5a3.500 3.500 0 0 1 0 7H6'),
  team: I(
    'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-2a4 4 0 0 0-3-3.900M16 2.100a4 4 0 0 1 0 7.800',
  ),
};

type Tile = {
  title: string;
  text: string;
  size?: 'wide' | 'tall';
  art?: ReactNode;
  icon?: keyof typeof icons;
  chips?: readonly string[];
};

const tiles: Tile[] = [
  {
    title: 'Watch every agent work, live',
    size: 'wide',
    text: 'Replies stream word by word. A tree of nested agents shows who is doing what, with tool cards and running token use.',
    art: <LiveTree />,
  },
  {
    title: 'You stay in control',
    text: 'A tool that changes anything asks first: allow it, or deny it with a reason. Agents can ask you questions with options. Turn on auto-approve per chat, or cancel a run at any time.',
    art: <Approval />,
  },
  {
    title: 'A case you can trust',
    text: 'A JSON case with a schema and server validation, file uploads and demand series. Versions with a note each, restored in one click. A missing value shows as missing, never guessed.',
    icon: 'case',
  },
  {
    title: 'Draw the plant',
    size: 'wide',
    text: 'A flowsheet canvas with a module palette, templates, port suggestions, validation, auto layout, parameters, ranges and a version history.',
    art: <Flowsheet />,
  },
  {
    title: 'Studies in the background',
    text: 'Studies queue as jobs, wait as blocked until their inputs exist, and can be pinned to a plant version.',
    icon: 'study',
  },
  {
    title: 'Results you can compare',
    text: 'KPIs, constraint checks, capacities and daily coverage by source. Compare feasible results with Pareto flags, then adopt the best one as the plant.',
    icon: 'results',
  },
  {
    title: 'Reports, ready to send',
    text: 'Preview the sections, then export Markdown or PDF with the flowsheet. Costs show their source; Persian and Arabic names print correctly.',
    icon: 'report',
  },
  {
    title: 'Plug in your own tools',
    text: 'Add MCP servers over HTTP or SSE, with bearer or header auth. A health check proves each one; every project picks its connectors.',
    art: <Health />,
  },
  {
    title: 'Knowledge from your documents',
    size: 'wide',
    text: 'Upload documents to a project, or share them across projects as an admin. Each file is indexed with its pages; the agents search them while they work and cite the page.',
    art: <Knowledge />,
    chips: ['.pdf', '.csv', '.tsv', '.md', '.json', '.yaml', '.yml', '.xml', '.txt', '.log'],
  },
  {
    title: 'Every run is on the record',
    size: 'wide',
    text: 'Each run is an event log: step timing, approvals waited for, every tool call. Export it, replay it; runs pick up again after a restart.',
    icon: 'runs',
  },
  {
    title: 'A memory that learns',
    text: 'After a run, the Curator keeps the general lessons for each role. Later runs recall them by similarity; switch it on or off per project.',
    icon: 'memory',
  },
  {
    title: 'Cost under control',
    text: 'Tokens and cost for every agent on every run, and a budget per project in tokens and in money.',
    icon: 'usage',
  },
  {
    title: 'Tools for the agents',
    size: 'wide',
    text: 'A sandboxed Python with time, memory and CPU limits, web search, a calculator, knowledge search and sixteen skills.',
    icon: 'tools',
    chips: skills,
  },
  {
    title: 'Projects for a team',
    size: 'wide',
    text: 'Import and export projects, start from another project’s case, follow the activity feed. Showcase projects anyone can open; your own stay private to you and the admins.',
    icon: 'team',
  },
];

const PARTS = { 1: [0, 6], 2: [6, 12], 3: [12, 14] } as const;

export function Features({ part }: { part: 1 | 2 | 3 }) {
  const shown = tiles.slice(...PARTS[part]);
  return (
    <ul className={`bento part-${part}`}>
      {shown.map((t, i) => (
        <li
          key={t.title}
          className={`card tile ${t.size ?? ''}`}
          data-reveal
          data-spot
          style={vars({ i: i % 4 })}
        >
          {t.art}
          {t.icon && <span className="tile-icon">{icons[t.icon]}</span>}
          <h3>{t.title}</h3>
          <p>{t.text}</p>
          {t.chips && (
            <ul className="chips">
              {t.chips.map((c) => (
                <li key={c} className="mono">
                  {c}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

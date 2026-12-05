import { useEffect, useRef, useState } from 'react';
import { agents, type Team } from './content';
import { useInView, useReducedMotion } from './hooks';

type Id = (typeof agents)[number]['name'];
type Kind = 'top' | 'lead' | 'member';
type Node = { x: number; y: number; kind: Kind };

const W = { top: 172, lead: 172, member: 188 } as const;
const H = { top: 48, lead: 48, member: 34 } as const;
const MEMBER_DY = 44;

const COLS: Record<Exclude<Team, 'Project'>, number> = {
  Case: 110,
  Design: 360,
  Analysis: 610,
  Support: 860,
};
const LEAD_Y = 272;
const FIRST_MEMBER_Y = 350;

function layout(): Record<Id, Node> {
  const pos = {
    Coordinator: { x: 500, y: 44, kind: 'top' },
    ProjectLead: { x: 500, y: 148, kind: 'top' },
    Reviewer: { x: 250, y: 148, kind: 'top' },
    Explainer: { x: 750, y: 148, kind: 'top' },
  } as Record<Id, Node>;
  for (const team of Object.keys(COLS) as (keyof typeof COLS)[]) {
    const members = agents.filter((a) => a.team === team);
    members.forEach((a, i) => {
      pos[a.name] =
        i === 0
          ? { x: COLS[team], y: LEAD_Y, kind: 'lead' }
          : { x: COLS[team] + 26, y: FIRST_MEMBER_Y + (i - 1) * MEMBER_DY, kind: 'member' };
    });
  }
  return pos;
}
const pos = layout();

const CYCLE = 15;
const TRAVEL = 1.3;
/** [from, to, start second]: one request through the teams. */
const edges: [Id, Id, number][] = [
  ['Coordinator', 'ProjectLead', 0.2],
  ['ProjectLead', 'CaseLead', 1.7],
  ['ProjectLead', 'SupportLead', 1.9],
  ['CaseLead', 'Geoscientist', 3.2],
  ['SupportLead', 'Curator', 3.4],
  ['SupportLead', 'Summarizer', 3.4],
  ['ProjectLead', 'DesignLead', 4.6],
  ['DesignLead', 'ProcessEngineer', 6.1],
  ['DesignLead', 'IntegrationEngineer', 6.1],
  ['DesignLead', 'ReservoirEngineer', 6.1],
  ['DesignLead', 'WellEngineer', 6.1],
  ['DesignLead', 'EnergySystemsEngineer', 6.1],
  ['ProjectLead', 'AnalysisLead', 7.9],
  ['AnalysisLead', 'Economist', 9.3],
  ['ProjectLead', 'Reviewer', 10.7],
  ['ProjectLead', 'Explainer', 12.2],
];

function edgePath(a: Id, b: Id) {
  const p = pos[a];
  const q = pos[b];
  if (q.kind === 'member') {
    const bus = p.x - W.lead / 2 + 10;
    return `M${bus} ${p.y + H.lead / 2} V${q.y} H${q.x - W.member / 2}`;
  }
  if (Math.abs(p.y - q.y) < 4) {
    const dir = q.x > p.x ? 1 : -1;
    return `M${p.x + (dir * W.top) / 2} ${p.y} H${q.x - (dir * W.top) / 2}`;
  }
  const y1 = p.y + H[p.kind] / 2;
  const y2 = q.y - H[q.kind] / 2;
  const m = Math.round((y1 + y2) / 2);
  if (p.x === q.x) return `M${p.x} ${y1} V${y2}`;
  // org-chart style: down, across, down, with soft corners
  const r = 10;
  const dir = q.x > p.x ? 1 : -1;
  return `M${p.x} ${y1} V${m - r} Q${p.x} ${m} ${p.x + dir * r} ${m} H${q.x - dir * r} Q${q.x} ${m} ${q.x} ${m + r} V${y2}`;
}

const arrival = (id: Id) => {
  const e = edges.find((x) => x[1] === id);
  return e ? e[2] + TRAVEL : 0;
};

const teamOf = (id: Id) => agents.find((a) => a.name === id)!.team;

export function AgentGraph() {
  const reduced = useReducedMotion();
  const [wrap, inView] = useInView<HTMLDivElement>(0.15);
  const svg = useRef<SVGSVGElement>(null);
  const [sel, setSel] = useState<Id>('ProjectLead');
  const agent = agents.find((a) => a.name === sel)!;
  const from = edges.filter((e) => e[1] === sel).map((e) => e[0]);
  const to = edges.filter((e) => e[0] === sel).map((e) => e[1]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (reduced || !inView) el.pauseAnimations();
    else el.unpauseAnimations();
  }, [reduced, inView]);

  const teams = ['Project', 'Case', 'Design', 'Analysis', 'Support'] as const;

  return (
    <div ref={wrap} className="graph">
      <div className="graph-canvas" data-spot>
        <svg
          ref={svg}
          viewBox="0 0 1000 560"
          role="group"
          aria-label="The agent teams and how one request travels through them"
        >
          <defs>
            <filter id="pglow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {(Object.keys(COLS) as (keyof typeof COLS)[]).map((team) => (
            <text
              key={team}
              x={COLS[team] - 12}
              y={LEAD_Y - 34}
              textAnchor="end"
              className="team-label"
            >
              {team} team
            </text>
          ))}
          <text x={500 - W.top / 2 - 250} y={112} className="team-label">
            Project team
          </text>

          {edges.map(([a, b]) => (
            <path
              key={a + b}
              d={edgePath(a, b)}
              className={sel === a || sel === b ? 'edge hl' : 'edge'}
            />
          ))}
          {edges.map(([a, b, t]) => (
            <circle key={a + b} r="4.5" className="packet" opacity="0" filter="url(#pglow)">
              <animateMotion
                dur={`${CYCLE}s`}
                begin={`${t}s`}
                repeatCount="indefinite"
                path={edgePath(a, b)}
                keyPoints="0;1;1"
                keyTimes={`0;${(TRAVEL / CYCLE).toFixed(4)};1`}
                calcMode="linear"
              />
              <animate
                attributeName="opacity"
                dur={`${CYCLE}s`}
                begin={`${t}s`}
                repeatCount="indefinite"
                values="0;1;1;0;0"
                keyTimes={`0;0.01;${(TRAVEL / CYCLE - 0.01).toFixed(4)};${(TRAVEL / CYCLE).toFixed(4)};1`}
              />
            </circle>
          ))}

          {agents.map((a) => {
            const { x, y, kind } = pos[a.name];
            const w = W[kind];
            const h = H[kind];
            return (
              <g
                key={a.name}
                className={`node ${kind}${sel === a.name ? ' sel' : ''}`}
                tabIndex={0}
                role="button"
                aria-pressed={sel === a.name}
                aria-label={`${a.name}, ${a.team} team: ${a.role}`}
                onPointerEnter={() => setSel(a.name)}
                onFocus={() => setSel(a.name)}
                onClick={() => setSel(a.name)}
              >
                <rect
                  x={x - w / 2}
                  y={y - h / 2}
                  width={w}
                  height={h}
                  rx={kind === 'member' ? 10 : 13}
                  className="node-box"
                />
                <rect
                  x={x - w / 2}
                  y={y - h / 2}
                  width={w}
                  height={h}
                  rx={kind === 'member' ? 10 : 13}
                  className="node-pulse"
                  opacity="0"
                >
                  <animate
                    attributeName="opacity"
                    dur={`${CYCLE}s`}
                    begin={`${arrival(a.name)}s`}
                    repeatCount="indefinite"
                    values="0;1;0;0"
                    keyTimes="0;0.02;0.14;1"
                  />
                </rect>
                <circle
                  cx={x - w / 2 + 16}
                  cy={y}
                  r={kind === 'member' ? 3 : 4}
                  className={`node-dot t-${a.team}`}
                />
                <text
                  x={x - w / 2 + 28}
                  y={y + 4.5}
                  className={kind === 'member' ? 'node-label small' : 'node-label'}
                >
                  {a.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="graph-detail" aria-live="polite">
        <span className={`tag team t-${teamOf(sel)}`}>{teamOf(sel)} team</span>
        <h3 className="mono">{agent.name}</h3>
        <p>{agent.role}</p>
        <dl>
          <div>
            <dt>Receives work from</dt>
            <dd>{from.length ? from.join(', ') : 'You, through the chat'}</dd>
          </div>
          <div>
            <dt>Hands work to</dt>
            <dd>{to.length ? to.join(', ') : 'Back to its lead'}</dd>
          </div>
        </dl>
        <p className="note">
          One request, drawn as it can travel through the teams. Hover or tab through the agents.
        </p>
      </div>

      <div className="agent-list">
        {teams.map((team) => (
          <div key={team} className="card team-card">
            <span className={`tag team t-${team}`}>{team} team</span>
            <ul>
              {agents
                .filter((a) => a.team === team)
                .map((a) => (
                  <li key={a.name}>
                    <strong className="mono">{a.name}</strong>
                    <span>{a.role}</span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

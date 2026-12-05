import { useEffect, useRef, useState } from 'react';
import {
  equipment,
  geminiStats,
  grids,
  guarantees,
  kpis,
  moduleNotes,
  physics,
  plants,
  standards,
  studyKinds,
} from './content';
import { useInView, useReducedMotion, vars } from './hooks';

/* ---------- counters ---------- */

export function Count({ to }: { to: number }) {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLSpanElement>(0.6);
  const out = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = out.current;
    if (!el || done.current) return;
    if (reduced) {
      el.textContent = to.toLocaleString('en');
      return;
    }
    if (!inView) return;
    done.current = true;
    const start = performance.now();
    const dur = 1400 + Math.min(to, 3000) * 0.15;
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * eased).toLocaleString('en');
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, to]);

  return (
    <span ref={ref}>
      <span ref={out}>{to.toLocaleString('en')}</span>
    </span>
  );
}

export function GeminiStats() {
  return (
    <ul className="stats">
      {geminiStats.map((s, i) => (
        <li key={s.label} data-reveal style={vars({ i })}>
          <strong>
            <Count to={s.value} />
          </strong>
          <span>{s.label}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- equipment explorer ---------- */

export function Equipment() {
  const [group, setGroup] = useState(0);
  const items = equipment[group].items;
  const [pick, setPick] = useState<string>(items[0]);
  const note = moduleNotes[pick];
  return (
    <div className="explorer card" data-spot>
      <div className="explorer-head">
        <div>
          <h3>Forty process modules, connected through ports</h3>
          <p>
            Build a plant in code or from a JSON file. Everything that crosses between modules goes
            through a typed port: brine, hot or chilled water, gas, electricity, fuel, heat, air,
            waste or chemicals.
          </p>
        </div>
        <div className="tabs small" role="tablist" aria-label="Equipment groups">
          {equipment.map((g, i) => (
            <button
              key={g.group}
              role="tab"
              aria-selected={i === group}
              className={i === group ? 'tab on' : 'tab'}
              onClick={() => {
                setGroup(i);
                setPick(g.items[0]);
              }}
            >
              {g.group}
              <span className="tab-count">{g.items.length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="explorer-body">
        <ul key={group} className="modules">
          {items.map((m, i) => (
            <li key={m} style={vars({ i })}>
              <button
                type="button"
                className={m === pick ? 'module mono on' : 'module mono'}
                aria-pressed={m === pick}
                onClick={() => setPick(m)}
                onPointerEnter={() => setPick(m)}
                onFocus={() => setPick(m)}
              >
                <span className="port in" />
                {m}
                <span className="port out" />
              </button>
            </li>
          ))}
        </ul>
        <aside className="inspector" aria-live="polite">
          <span className="tag">Module</span>
          <h4 className="mono" key={pick}>
            gm.modules.{pick}
          </h4>
          <p>{note?.text}</p>
          {note?.model && (
            <p className="insp-model">
              <span>Model</span> {note.model}
            </p>
          )}
          <svg viewBox="0 0 220 70" className="insp-art" aria-hidden="true">
            <path d="M6 35 H70" className="insp-wire" />
            <path d="M150 35 H214" className="insp-wire out" />
            <rect x="70" y="12" width="80" height="46" rx="10" />
            <circle cx="70" cy="35" r="4" className="insp-port" />
            <circle cx="150" cy="35" r="4" className="insp-port out" />
            <text x="110" y="39" textAnchor="middle">
              forward()
            </text>
          </svg>
        </aside>
      </div>
      <div className="edges-row">
        <span className="tag">8 boundaries</span>
        {grids.map((g) => (
          <span key={g} className="mono edge-chip">
            {g}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- superstructure: one plant, many structures ---------- */

const combos = Array.from({ length: 8 }, (_, i) => ({
  choice: i & 1 ? 'AbsorptionUnit' : 'HeatPump',
  storage: Boolean(i & 2),
  bypass: Boolean(i & 4),
}));

export function Superstructure() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [k, setK] = useState(0);
  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setK((v) => (v + 1) % combos.length), 1700);
    return () => window.clearInterval(id);
  }, [reduced, inView]);
  const c = combos[k];
  const hp = c.choice === 'HeatPump';

  return (
    <div ref={ref} className="superviz card" data-spot>
      <div className="super-head">
        <div>
          <h3>One superstructure, many plants</h3>
          <p>
            Mark equipment optional, give a choice between alternatives or allow a bypass. GEMINI
            counts every valid structure and the evolve study searches them all; the hackathon
            superstructure has 32.
          </p>
        </div>
        <div className="super-count mono" aria-live="polite">
          <span className="tag">Illustrative</span>
          <span>
            structure <strong key={k}>{k + 1}</strong> of {combos.length}
          </span>
        </div>
      </div>
      <svg viewBox="0 0 760 210" className="super-svg" aria-hidden="true">
        <path d="M150 105 H200" className={`sw on`} />
        <path d="M310 105 H340 V60 H380" className={hp ? 'sw on' : 'sw'} />
        <path d="M310 105 H340 V150 H380" className={!hp ? 'sw on' : 'sw'} />
        <path d="M490 60 H520 V105 H545" className={hp ? 'sw on' : 'sw'} />
        <path d="M490 150 H520 V105 H545" className={!hp ? 'sw on' : 'sw'} />
        <path d="M667 105 H695" className="sw on" />
        <path d="M545 105 H555" className={c.storage ? 'sw on' : 'sw'} />
        <path
          d="M545 105 Q545 30 606 30 Q667 30 667 105"
          className={!c.storage ? 'sw on dashy' : 'sw'}
        />
        <path d="M255 128 V185 H725 V128" className={c.bypass ? 'sw on bypass' : 'sw bypass'} />

        <g className="sn on">
          <rect x="40" y="82" width="110" height="46" rx="10" />
          <text x="95" y="110">
            Doublet
          </text>
        </g>
        <g className="sn on">
          <rect x="200" y="82" width="110" height="46" rx="10" />
          <text x="255" y="110">
            HeatExchanger
          </text>
        </g>
        <g className={hp ? 'sn on' : 'sn'}>
          <rect x="380" y="37" width="110" height="46" rx="10" />
          <text x="435" y="65">
            HeatPump
          </text>
        </g>
        <g className={!hp ? 'sn on' : 'sn'}>
          <rect x="380" y="127" width="110" height="46" rx="10" />
          <text x="435" y="155">
            AbsorptionUnit
          </text>
        </g>
        <g className={c.storage ? 'sn on' : 'sn'}>
          <rect x="555" y="82" width="112" height="46" rx="10" strokeDasharray="5 4" />
          <text x="611" y="110">
            ThermalStorage
          </text>
        </g>
        <g className="sn on grid">
          <rect x="695" y="82" width="60" height="46" rx="10" />
          <text x="725" y="110">
            Grid
          </text>
        </g>
        <text x="435" y="22" className="super-lab">
          choice
        </text>
        <text x="611" y="22" className="super-lab">
          optional
        </text>
        <text x="485" y="202" className="super-lab">
          bypass
        </text>
      </svg>
    </div>
  );
}

export function PlantMarquee() {
  const row = plants.map((p) => (
    <span key={p} className="mono">
      {p}
    </span>
  ));
  return (
    <div className="plant-marquee" aria-label={`Ready plant classes: ${plants.join(', ')}`}>
      <div className="track">
        <div>{row}</div>
        <div aria-hidden="true">{row}</div>
      </div>
    </div>
  );
}

/* ---------- study kinds with small looping charts ---------- */

function StudyArt({ id }: { id: (typeof studyKinds)[number]['id'] }) {
  switch (id) {
    case 'run':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          <path
            pathLength="1"
            className="sa-line draw"
            d="M4 52 C20 52 26 22 44 26 S68 54 86 40 S112 12 130 20 S150 34 156 30"
          />
          <path d="M4 64 H156" className="sa-axis" />
        </svg>
      );
    case 'minimize':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          <path className="sa-soft" d="M6 10 C40 12 52 60 82 60 S128 20 154 8" />
          <circle r="5" className="sa-ball">
            <animateMotion
              dur="3.2s"
              repeatCount="indefinite"
              keyPoints="0;0.5;0.5"
              keyTimes="0;0.6;1"
              calcMode="spline"
              keySplines=".4 0 .2 1;0 0 1 1"
              path="M6 10 C40 12 52 60 82 60 S128 20 154 8"
            />
          </circle>
          <path d="M82 66 V60" className="sa-axis" />
        </svg>
      );
    case 'evolve':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          {[
            [20, 18],
            [34, 30],
            [28, 46],
            [50, 22],
            [62, 40],
            [76, 30],
            [90, 52],
            [104, 38],
            [120, 48],
            [56, 56],
            [138, 30],
            [46, 12],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" className="sa-pt" style={vars({ i })} />
          ))}
          <path pathLength="1" className="sa-line draw ember" d="M14 8 C30 34 60 48 150 58" />
        </svg>
      );
    case 'sample':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          {[8, 16, 28, 42, 52, 46, 34, 22, 12, 6].map((h, i) => (
            <rect
              key={i}
              x={10 + i * 14.5}
              y={64 - h}
              width="11"
              height={h}
              rx="2"
              className="sa-bar"
              style={vars({ i })}
            />
          ))}
        </svg>
      );
    case 'sensitivity':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          {[60, 46, 34, 22, 12].map((w, i) => (
            <g key={i} style={vars({ i })}>
              <rect x={80 - w} y={6 + i * 12} width={w} height="8" rx="2" className="sa-tor lo" />
              <rect x={80} y={6 + i * 12} width={w * 0.8} height="8" rx="2" className="sa-tor hi" />
            </g>
          ))}
          <path d="M80 2 V68" className="sa-axis" />
        </svg>
      );
    case 'size':
      return (
        <svg viewBox="0 0 160 70" aria-hidden="true">
          <path d="M8 22 H152" className="sa-demand" />
          <rect x="60" y="22" width="40" height="44" rx="4" className="sa-grow" />
          <text x="152" y="16" textAnchor="end" className="sa-text">
            demand
          </text>
        </svg>
      );
  }
}

export function Studies() {
  return (
    <ul className="studies">
      {studyKinds.map((k, i) => (
        <li key={k.id} className="card study" data-reveal data-spot style={vars({ i: i % 3 })}>
          <div className="study-art">
            <StudyArt id={k.id} />
          </div>
          <span className="mono study-id">
            {k.id} <span className="study-method">· {k.method}</span>
          </span>
          <h3>{k.title}</h3>
          <p>{k.text}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---------- figures, physics and guarantees ---------- */

export function Figures({ part }: { part: 'figures' | 'guarantees' }) {
  if (part === 'guarantees') return <Guarantees />;
  return (
    <div className="figures">
      <div className="card" data-reveal data-spot>
        <h3>Every figure that matters</h3>
        <p>
          Costs, levelised costs of heat, cold and total supply, emissions and coverage from every
          run, each with its unit.
        </p>
        <ul className="chips big">
          {kpis.map((k, i) => (
            <li key={k} className="mono" style={vars({ i })}>
              {k}
            </li>
          ))}
        </ul>
      </div>
      <div className="card" data-reveal data-spot style={vars({ i: 1 })}>
        <h3>Eighteen physics topics underneath</h3>
        <p>
          Fluid properties, heat transfer and hydraulics through to corrosion and erosion, so each
          module behaves like the real thing.
        </p>
        <ul className="chips big">
          {physics.map((k, i) => (
            <li key={k} className="mono" style={vars({ i })}>
              {k}
            </li>
          ))}
        </ul>
      </div>
      <div className="card wide-card" data-reveal data-spot>
        <h3>Standards and correlations, named in the code</h3>
        <p>
          Steam tables, corrosion and erosion standards, valve sizing and well flow: each module
          says which model it uses.
        </p>
        <ul className="chips big std">
          {standards.map((k, i) => (
            <li key={k} style={vars({ i })}>
              {k}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Guarantees() {
  return (
    <ul className="guarantees">
      {guarantees.map((g, i) => (
        <li key={g.title} data-reveal style={vars({ i })}>
          <span className="g-check" aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M3.500 8.500l3 3 6-7" />
            </svg>
          </span>
          <div>
            <strong>{g.title}</strong>
            <p>{g.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useInView, useReducedMotion } from './hooks';

/** Real public API calls, taken from gemini's guide and examples. */
const snippets = [
  {
    id: 'simulate',
    label: 'Simulate',
    file: 'docs/guide.md',
    code: `import gemini as gm

case = gm.Case.from_json("examples/shallow_district/case.json")
plant = gm.Plant.from_json("examples/shallow_district/plants/HeatingHeatPumpCoolingPlant.json")
results = gm.simulate(plant, case)
lcts = gm.evaluate.report(plant, case, results)["lcts"]
print(lcts.to("EUR/MWh").value)`,
    steps: [
      'Read the case: demand, site, prices',
      'Build the plant from JSON',
      'Run every time step',
      'Cost of total supply, in any unit',
    ],
  },
  {
    id: 'build',
    label: 'Build in code',
    file: 'tests/unit/plants/_utils/test_plan.py',
    code: `plant = gm.Plant("Loop")
plant.add("Doublet", "doublet")
plant.add("Pipe", "pipe")
plant.connect("doublet.supply_out", "pipe.fluid_in")
plant.connect("pipe.fluid_out", "doublet.return_in")
plant.connect("power_in", "doublet.power_in")
plant.connect("air", "pipe.air_in")
plant.connect("pipe.loss_out", "loss")`,
    steps: [
      'Add modules by name',
      'Connect port to port',
      'A recycle loop is closed by Wegstein iteration',
      'Boundaries feed and take the rest',
    ],
  },
  {
    id: 'super',
    label: 'Superstructure',
    file: 'tests/integration/test_evolve.py, adapted',
    code: `sized.set_optional("heat_pump")
sized.set_choice(
    "chiller", {"absorption": ["chiller", "chiller_cooler"], "none": []}
)
print(len(sized.structures()))`,
    steps: [
      'Mark equipment optional',
      'Offer a choice between alternatives',
      'GEMINI counts every valid structure',
    ],
  },
  {
    id: 'size',
    label: 'Size and check',
    file: 'docs/guide.md',
    code: `sized = gm.study.size(plant, case)
results = gm.simulate(sized, case)
checks = gm.evaluate.requirements(sized, case, results)`,
    steps: [
      'Size the equipment from the demand',
      'Simulate the sized plant',
      'A verdict per requirement',
    ],
  },
  {
    id: 'replay',
    label: 'Replay and resume',
    file: 'docs/guide.md',
    code: `results = gm.replay(plant, data, checkpoint="runs/replay.ckpt")
assert len(gm.resume("runs/replay.ckpt")) == len(results)

fit = gm.study.calibrate(
    plant, data, params=[plant.get("heat_exchanger.thermal_conductance")]
)`,
    steps: [
      'Feed measured history through the plant',
      'Resume gives the same rows, bit for bit',
      'Fit a parameter to the measurements',
    ],
  },
  {
    id: 'evolve',
    label: 'Evolve',
    file: 'examples/evolve.py, condensed',
    code: `plant = gm.study.size(gm.Plant.from_json(PLANT), case)
print(f"Valid structures: {len(plant.structures())}")

found = gm.study.evolve(
    plant, case, ["lcts", "co2"], EVALUATIONS, SEED,
    population=POPULATION, polish=0,
)
for design in found["front"]:
    print(design["metrics"]["lcts"].to("EUR/MWh").value)`,
    steps: [
      'A superstructure of optional equipment',
      'Count every valid structure',
      'Search cost and CO2 at once: a Pareto front',
    ],
  },
  {
    id: 'parallel',
    label: 'Studies in parallel',
    file: 'examples/hackathon.py',
    code: `with gm.runtime.settings(processes=PROCESSES):
    standard = gm.Study.from_json(folder / "study.json").run()`,
    steps: [
      'A whole study from one JSON file',
      'Spread over processes',
      'The same numbers as a serial run',
    ],
  },
  {
    id: 'units',
    label: 'Units',
    file: 'examples/plant.py, adapted',
    code: `COOLER = gm.units.Quantity(1.0, "MW")
plant.set_params("compression_cooler", {"capacity": COOLER})

# every value travels as value and unit; free text is refused
flow = {"value": 150, "unit": "m3/h"}`,
    steps: [
      'Quantities carry their unit',
      'Converted on the way in',
      '"150 m3/h" as text is refused',
    ],
  },
  {
    id: 'study',
    label: 'Study file',
    file: 'examples/hackathon_2026/study.json, shortened',
    code: `{
  "format": 1, "kind": "study", "name": "hackathon_2026",
  "cases": ["case.json"],
  "plants": ["plants/HackathonPlant.json", "plants/HeatingCoolingPlant.json"],
  "prepare": ["size"], "method": "minimize", "objective": "lcts",
  "metrics": ["co2"], "evaluations": 20, "seed": 0
}`,
    steps: [
      'A whole study in one file',
      'Size first, then search',
      'One seed, the same answer every time',
    ],
  },
] as const;

const KW = new Set(['import', 'as', 'with', 'for', 'in', 'assert', 'from', 'return']);
const BUILTIN = new Set(['print', 'len']);

/** A tiny Python highlighter: enough for these snippets, no library. */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re =
    /(#.*$)|(f?"[^"\n]*")|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)(?=\s*\()|(\b[A-Za-z_][A-Za-z0-9_]*\b)|([=()[\]{},.:])/gm;
  let last = 0;
  let k = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const [t] = m;
    let cls = '';
    if (m[1]) cls = 'c-com';
    else if (m[2]) cls = 'c-str';
    else if (m[3]) cls = 'c-num';
    else if (m[4]) cls = BUILTIN.has(t) ? 'c-bi' : 'c-fn';
    else if (m[5])
      cls = KW.has(t)
        ? 'c-kw'
        : t === 'gm'
          ? 'c-gm'
          : /^[A-Z][A-Z_]+$/.test(t)
            ? 'c-const'
            : /^[A-Z]/.test(t)
              ? 'c-cls'
              : '';
    else if (m[6]) cls = 'c-punc';
    out.push(
      cls ? (
        <span key={k++} className={cls}>
          {t}
        </span>
      ) : (
        t
      ),
    );
    last = m.index + t.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function CodeDemo() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [tab, setTab] = useState(0);
  const [n, setN] = useState(0);
  const [copied, setCopied] = useState(false);
  const snip = snippets[tab];
  const full = snip.code.length;
  const typing = !reduced && inView;

  useEffect(() => {
    if (!typing) return;
    let raf = 0;
    let start = 0;
    const speed = 900 / Math.max(full, 1); // whole snippet in roughly 0.9 to 1.6 s
    const tick = (now: number) => {
      if (!start) start = now;
      const v = Math.min(full, Math.floor((now - start) / Math.max(speed * 1.6, 4)));
      setN(v);
      if (v < full) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tab, typing, full]);

  // after a pause on a finished snippet, move on to the next one
  useEffect(() => {
    if (!typing || n < full) return;
    const id = window.setTimeout(() => {
      setN(0);
      setTab((t) => (t + 1) % snippets.length);
    }, 5200);
    return () => window.clearTimeout(id);
  }, [n, full, typing]);

  const shown = typing ? n : full;
  const html = useMemo(() => highlight(snip.code.slice(0, shown)), [snip, shown]);
  const lines = snip.code.split('\n').length;
  const progress = shown / full;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snip.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div ref={ref} className="code-demo">
      <div className="tabs small" role="tablist" aria-label="GEMINI examples">
        {snippets.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === tab}
            className={i === tab ? 'tab on' : 'tab'}
            onClick={() => {
              setN(0);
              setTab(i);
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="code-grid">
        <div className="editor">
          <div className="editor-bar">
            <span className="dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="mono editor-file">{snip.file}</span>
            <button type="button" className="copy mono" onClick={copy}>
              {copied ? 'copied' : 'copy'}
            </button>
          </div>
          <div className="editor-body">
            <ol className="gutter mono" aria-hidden="true">
              {Array.from({ length: lines }, (_, i) => (
                <li key={i}>{i + 1}</li>
              ))}
            </ol>
            <pre className="mono" aria-label={snip.code}>
              <code>
                {html}
                {shown < full && <span className="caret" />}
              </code>
            </pre>
          </div>
        </div>
        <ol className="code-steps">
          {snip.steps.map((s, i) => {
            const on = progress >= (i + 1) / snip.steps.length - 0.001;
            return (
              <li key={s} className={on ? 'on' : ''}>
                <span className="cs-dot" />
                {s}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

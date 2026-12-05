import { useMemo, useState } from 'react';
import { highlight } from './CodeDemo';
import { vars } from './hooks';

/** The forward function of three real modules, copied from gemini/modules/piping. */
const modules = [
  {
    id: 'Mixer',
    file: 'gemini/modules/piping/mixer.py',
    ins: ['branch1_in', 'branch2_in'],
    outs: ['fluid_out'],
    out: 'pressure_imbalance',
    notes: [
      'Mass adds up; the temperature mixes by heat capacity.',
      'The lower inlet pressure wins; the difference is an output, not lost silently.',
      'ops.minimum and ops.abs run on one value, a year of rows or a traced graph.',
    ],
    code: `class Mixer(Module):
    """Adiabatic tee mixing two streams of one fluid into a single outlet."""

    def forward(self, inputs, inlets, state):
        """Combine both inlet streams at the lower inlet pressure."""

        # Outlets
        branch1_in = inlets.branch1_in
        branch2_in = inlets.branch2_in
        self._check(branch1_in, branch2_in)
        fluid_out = branch1_in._with_si(
            m_dot=branch1_in.m_dot + branch2_in.m_dot,
            T=heat_transfer.mixed_temperature(
                branch1_in.heat_capacity_rate(),
                branch1_in.T,
                branch2_in.heat_capacity_rate(),
                branch2_in.T,
            ),
            p=ops.minimum(branch1_in.p, branch2_in.p),
        )

        # Outputs
        outputs = dict(pressure_imbalance=ops.abs(branch1_in.p - branch2_in.p))

        outlets = dict(fluid_out=fluid_out)
        return outputs, outlets`,
  },
  {
    id: 'Splitter',
    file: 'gemini/modules/piping/splitter.py',
    ins: ['fluid_in', 'split_fraction'],
    outs: ['branch1_out', 'branch2_out'],
    out: null,
    notes: [
      'A control, split_fraction, sets the share of the second branch.',
      'A missing inlet flow is an error that names its path, never a guess.',
      'The outlets keep the fluid, temperature and pressure of the feed.',
    ],
    code: `class Splitter(Module):
    """Ideal tee dividing a feed into two branches at the commanded mass-flow split."""

    def forward(self, inputs, inlets, state):
        """Divide the feed mass flow between the two branches."""

        # Outlets
        fluid_in = inlets.fluid_in
        require_forward(self.path, "fluid_in.m_dot", fluid_in.m_dot)
        first_flow, second_flow = separation.split_flow(fluid_in.m_dot, inputs["split_fraction"])
        branch1_out = fluid_in._with_si(m_dot=first_flow)
        branch2_out = fluid_in._with_si(m_dot=second_flow)

        outputs = {}
        outlets = dict(branch1_out=branch1_out, branch2_out=branch2_out)
        return outputs, outlets`,
  },
  {
    id: 'Valve',
    file: 'gemini/modules/piping/valve.py',
    ins: ['fluid_in', 'opening'],
    outs: ['fluid_out'],
    out: 'pressure_drop',
    notes: [
      'Sizing equation of IEC 60534; the temperature is unchanged (isenthalpic).',
      'ops.check works on arrays: a row that fails carries its own error code.',
      'The message says what to do: open the valve or reduce the flow.',
    ],
    code: `class Valve(Module):
    """Control valve throttling a liquid stream; isenthalpic, so the temperature is unchanged."""

    def forward(self, inputs, inlets, state):
        """Throttle the inlet stream by the sizing-equation pressure drop."""
        opening = inputs["opening"]

        # Outlets
        inlet = inlets.fluid_in
        drop = self._pressure_drop(inlet, opening)
        ops.check(
            drop <= inlet.p,
            PhysicsError,
            "{path}: pressure drop = {drop} Pa; expected at most fluid_in.p = {inlet_p} Pa "
            "(open the valve or reduce the flow)",
            path=self.path,
            drop=drop,
            inlet_p=inlet.p,
        )
        outlet = inlet._with_si(p=inlet.p - drop)

        # Outputs
        outputs = dict(
            pressure_drop=inlet.p - outlet.p,
            effective_flow_coefficient=self._effective_flow_coefficient(opening),
        )

        outlets = dict(fluid_out=outlet)
        return outputs, outlets`,
  },
] as const;

/** A module drawn as GEMINI sees it: ports in, one pure forward, ports out. */
function Diagram({ m }: { m: (typeof modules)[number] }) {
  const h = 150;
  const ys = (n: number) => Array.from({ length: n }, (_, i) => (h / (n + 1)) * (i + 1));
  return (
    <svg viewBox={`0 0 360 ${h}`} className="anat-svg" aria-hidden="true" key={m.id}>
      <rect x="110" y="20" width="140" height={h - 40} rx="14" className="anat-box" />
      <text x="180" y={h / 2 - 4} textAnchor="middle" className="anat-name">
        {m.id}
      </text>
      <text x="180" y={h / 2 + 14} textAnchor="middle" className="anat-fn">
        forward()
      </text>
      {ys(m.ins.length).map((y, i) => (
        <g key={m.ins[i]} style={vars({ i })} className="anat-port">
          <path d={`M8 ${y} H110`} className="anat-wire in" pathLength={1} />
          <circle cx="110" cy={y} r="4.5" />
          <text x="8" y={y - 7}>
            {m.ins[i]}
          </text>
        </g>
      ))}
      {ys(m.outs.length).map((y, i) => (
        <g key={m.outs[i]} style={vars({ i: i + 2 })} className="anat-port">
          <path d={`M250 ${y} H352`} className="anat-wire out" pathLength={1} />
          <circle cx="250" cy={y} r="4.5" />
          <text x="352" y={y - 7} textAnchor="end">
            {m.outs[i]}
          </text>
        </g>
      ))}
      {m.out ? (
        <text x="180" y={h - 6} textAnchor="middle" className="anat-out">
          output: {m.out}
        </text>
      ) : null}
    </svg>
  );
}

export function Anatomy() {
  const [k, setK] = useState(0);
  const m = modules[k];
  const code = useMemo(() => highlight(m.code), [m]);
  return (
    <div className="anat">
      <div className="anat-side">
        <div className="tabs small" role="tablist" aria-label="Modules">
          {modules.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={i === k}
              className={i === k ? 'tab on' : 'tab'}
              onClick={() => setK(i)}
            >
              {x.id}
            </button>
          ))}
        </div>
        <div className="card anat-card" data-spot>
          <Diagram m={m} />
          <ul className="anat-notes">
            {m.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="editor anat-editor">
        <div className="editor-bar">
          <span className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="mono editor-file">{m.file}</span>
          <span className="mono editor-tag">real source, the forward function</span>
        </div>
        <pre className="mono anat-pre" key={m.id}>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

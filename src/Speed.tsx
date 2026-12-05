import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

/**
 * Measured on the GeoMind server (Intel Core i9-13950HX) with GEMINI 0.6.35 and its own
 * scripts/bench_year.py, 5 December 2026: median of three calls after one warm-up call,
 * compiled engine. A year at hourly steps is 8,760 steps.
 */
const runs = [
  { plant: 'Doublet heat plant', note: 'no loop', s: 0.055 },
  { plant: 'Shallow district plant', note: 'heat pump and cooling', s: 0.151 },
  { plant: 'Hackathon structure', note: 'optional equipment', s: 0.194 },
  { plant: 'Heating and absorption cooling', note: 'recycle loop', s: 0.237 },
  { plant: 'Hackathon heating and cooling', note: 'two doublets', s: 0.346 },
] as const;
const MAX = 0.346;
const STEPS = 8760;

/** A year of hours fills in, slowed down so it can be seen, with the real time beside it. */
function YearRun() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const bar = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const set = (p: number) => {
      bar.current?.style.setProperty('--p', String(p));
      if (steps.current) steps.current.textContent = Math.round(p * STEPS).toLocaleString('en');
      if (clock.current) clock.current.textContent = (p * 0.151).toFixed(3);
    };
    if (reduced || !inView) {
      set(1);
      return;
    }
    let raf = 0;
    let start = 0;
    const SLOW = 2600; // the 0.151 s run, slowed about 17 times
    const tick = (now: number) => {
      if (!start) start = now;
      const p = Math.min((now - start) / SLOW, 1);
      set(p);
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setRound((r) => r + 1), 2200);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, round]);

  return (
    <div ref={ref} className="year card" data-spot>
      <div className="year-head">
        <div>
          <span className="tag">Shallow district plant</span>
          <p className="year-big">
            <span ref={steps} className="mono">
              8,760
            </span>
            <span className="unit"> hourly steps</span>
          </p>
        </div>
        <p className="year-clock mono">
          <span ref={clock}>0.151</span> s
        </p>
      </div>
      <div ref={bar} className="year-strip" aria-hidden="true">
        {Array.from({ length: 12 }, (_, m) => (
          <span key={m} className="month" style={vars({ m })}>
            <i />
          </span>
        ))}
      </div>
      <div className="year-months mono" aria-hidden="true">
        {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
      <p className="note">Shown about 17 times slower than it runs.</p>
    </div>
  );
}

export function Speed() {
  const [ref, inView] = useInView<HTMLUListElement>(0.3);
  return (
    <div className="speed">
      <div className="speed-left">
        <YearRun />
        <ul className="speed-facts">
          <li>
            <strong className="mono">≈ 58,000</strong>
            <span>plant steps a second</span>
          </li>
          <li>
            <strong className="mono">0.067 s</strong>
            <span>a daily year of the hackathon plant</span>
          </li>
          <li>
            <strong className="mono">up to 109</strong>
            <span>daily-year trials in one batched pass</span>
          </li>
        </ul>
      </div>
      <div className="card bars-card" data-spot>
        <h3>One year, hour by hour</h3>
        <p className="sub-sm">Every plant of the examples, the whole year at hourly steps.</p>
        <ul ref={ref} className={inView ? 'race on' : 'race'}>
          {runs.map((r, i) => (
            <li key={r.plant} style={vars({ w: r.s / MAX, i })}>
              <div className="race-label">
                <span>{r.plant}</span>
                <span className="race-note">{r.note}</span>
              </div>
              <span className="race-bar">
                <i />
              </span>
              <strong className="mono">{r.s.toFixed(3)} s</strong>
            </li>
          ))}
        </ul>
        <p className="note">
          Measured on our server (Intel Core i9-13950HX) with GEMINI 0.6.35 and its own benchmark,
          the median of three runs after a warm-up.
        </p>
      </div>
    </div>
  );
}

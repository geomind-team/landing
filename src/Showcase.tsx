import { useEffect, useRef, useState } from 'react';
import { Frame } from './Frame';
import { screens } from './content';
import { useShownTheme } from './prefs';
import { useInView, useReducedMotion, vars } from './hooks';

const DWELL = 6500;

export function Showcase() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const tilt = useRef<HTMLDivElement>(null);
  const current = screens[active];
  const theme = useShownTheme();
  const running = auto && inView && !paused && !reduced;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % screens.length), DWELL);
    return () => clearTimeout(id);
  }, [running, active]);

  const pick = (i: number) => {
    setActive(i);
    setAuto(false);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.current.style.setProperty('--rx', `${(-y * 3.2).toFixed(2)}deg`);
    tilt.current.style.setProperty('--ry', `${(x * 4.5).toFixed(2)}deg`);
  };
  const onLeave = () => {
    tilt.current?.style.setProperty('--rx', '0deg');
    tilt.current?.style.setProperty('--ry', '0deg');
    setPaused(false);
  };

  return (
    <div
      ref={ref}
      className="showcase"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={onLeave}
    >
      <div className="tabs" role="tablist" aria-label="Screens of the app">
        {screens.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            id={`tab-${s.id}`}
            aria-selected={i === active}
            aria-controls="screen-panel"
            className={i === active ? 'tab on' : 'tab'}
            onClick={() => pick(i)}
          >
            {s.label}
            {i === active && auto && !reduced && (
              <span
                key={active}
                className={running ? 'bar-fill run' : 'bar-fill'}
                style={vars({ dwell: `${DWELL}ms` })}
              />
            )}
          </button>
        ))}
      </div>
      <p className="tab-text" aria-live="polite">
        <strong>{current.title}</strong> {current.text}
      </p>
      <div className="stage" onPointerMove={onMove}>
        <div className="glow" aria-hidden="true" />
        <div ref={tilt} className="tilt">
          <Frame url="app.geomind.team">
            <div
              id="screen-panel"
              role="tabpanel"
              aria-labelledby={`tab-${current.id}`}
              className="stack"
            >
              {screens.map((s, i) => (
                <img
                  key={s.id}
                  src={`/screens/${s.id}-${theme}.webp`}
                  alt={s.alt}
                  width={1440}
                  height={900}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className={i === active ? 'shot on' : 'shot'}
                />
              ))}
            </div>
          </Frame>
        </div>
      </div>
      <p className="note">Screens of an example project with sample data.</p>
    </div>
  );
}

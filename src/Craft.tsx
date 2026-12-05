import { useEffect, useRef, useState } from 'react';
import { useInView, vars } from './hooks';
import { setMotion, setTheme, useMotionPref, useTheme, type Theme } from './prefs';

const crafts = [
  {
    k: 'Drawn in code',
    v: 'Every scene, chart and diagram here is SVG written by hand. The only pictures are the screens of the app.',
  },
  {
    k: 'No animation library',
    v: 'CSS keyframes, SVG motion paths, requestAnimationFrame and the View Transitions API, nothing else.',
  },
  {
    k: 'Two runtime dependencies',
    v: 'React and React DOM, plus two self-hosted fonts. No UI kit, no CSS framework, no icon font.',
  },
  {
    k: 'Respects your settings',
    v: 'Reduced motion and colour scheme from your system, a switch for each here, and every animation pauses off screen.',
  },
  {
    k: 'Keyboard first',
    v: 'A command menu on ⌘K or Ctrl K, every control reachable by Tab, and visible focus rings.',
  },
  {
    k: 'Every claim from the source',
    v: 'Each number on this page was counted in the code of GeoMind and GEMINI, not written from memory.',
  },
];

/** Frames per second and running CSS animations, measured live while the panel is on screen. */
function Live() {
  const [ref, inView] = useInView<HTMLDivElement>(0.2);
  const [fps, setFps] = useState(0);
  const [anims, setAnims] = useState(0);
  const frames = useRef(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frames.current++;
      if (now - last >= 500) {
        setFps(Math.round((frames.current * 1000) / (now - last)));
        frames.current = 0;
        last = now;
        setAnims(
          document.getAnimations
            ? document.getAnimations().filter((a) => a.playState === 'running').length
            : 0,
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  return (
    <div ref={ref} className="live-meter">
      <div>
        <strong className="mono">{fps || '–'}</strong>
        <span>frames per second, now</span>
      </div>
      <div>
        <strong className="mono">{anims || '0'}</strong>
        <span>CSS animations running</span>
      </div>
    </div>
  );
}

export function Craft() {
  const theme = useTheme();
  const motion = useMotionPref();
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  const openPalette = () =>
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: isMac, ctrlKey: !isMac }),
    );

  return (
    <div className="craft">
      <div className="console card" data-reveal data-spot>
        <span className="tag">Try it</span>
        <div className="ctl">
          <span className="ctl-label">Theme</span>
          <div className="seg" role="radiogroup" aria-label="Theme">
            {(['light', 'dark', 'system'] as Theme[]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={theme === t}
                className={theme === t ? 'on' : ''}
                onClick={(e) => setTheme(t, e.clientX, e.clientY)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="ctl">
          <span className="ctl-label">Motion</span>
          <button
            type="button"
            role="switch"
            aria-checked={motion === 'on'}
            className={motion === 'on' ? 'switch on' : 'switch'}
            onClick={() => setMotion(motion === 'on' ? 'off' : 'on')}
          >
            <span className="knob" />
            <span className="sr">Motion</span>
          </button>
        </div>
        <div className="ctl">
          <span className="ctl-label">Command menu</span>
          <button type="button" className="kbd-big" onClick={openPalette}>
            <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd>
            <kbd>K</kbd>
          </button>
        </div>
        <Live />
      </div>
      <ul className="craft-list">
        {crafts.map((c, i) => (
          <li key={c.k} data-reveal style={vars({ i: i % 3 })}>
            <span className="craft-n mono">{String(i + 1).padStart(2, '0')}</span>
            <strong>{c.k}</strong>
            <p>{c.v}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

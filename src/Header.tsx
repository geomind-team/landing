import { useEffect, useState } from 'react';
import { CommandPalette } from './CommandPalette';
import { Logo } from './Logo';
import { APP_URL, GITHUB_URL } from './content';
import { setMotion, setTheme, useMotionPref, useShownTheme } from './prefs';

const links = [
  {
    id: 'geomind',
    label: 'GeoMind',
    also: [
      'app',
      'how',
      'journey',
      'agents',
      'loops',
      'trust',
      'features',
      'features-2',
      'features-3',
      'platform',
      'quality',
    ],
  },
  {
    id: 'gemini',
    label: 'GEMINI',
    also: [
      'code',
      'anatomy',
      'speed',
      'compiler',
      'evolve',
      'equipment',
      'plants',
      'twin',
      'studies',
      'physics',
      'guarantees',
    ],
  },
  { id: 'craft', label: 'This page', also: [] },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);
  const [active, setActive] = useState('');
  const [palette, setPalette] = useState(false);
  const theme = useShownTheme();
  const motion = useMotionPref();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    const owner = new Map<string, string>();
    links.forEach((l) => [l.id, ...l.also].forEach((id) => owner.set(id, l.id)));
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.isIntersecting && setActive(owner.get(e.target.id) ?? '')),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    owner.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (e.key === '/' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
      observer.disconnect();
    };
  }, []);

  return (
    <header className={scrolled ? 'site-header scrolled' : 'site-header'} data-chapter={active}>
      <div className="progress" aria-hidden="true" />
      <div className="container bar">
        <a className="brand" href="#top">
          <Logo size={26} />
          GeoMind
        </a>
        <nav aria-label="Main">
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className={active === l.id ? `nav on n-${l.id}` : `nav n-${l.id}`}
              aria-current={active === l.id ? 'true' : undefined}
            >
              {l.label}
            </a>
          ))}

          <button
            type="button"
            className="icon-link"
            aria-label={motion === 'off' ? 'Switch motion on' : 'Switch motion off'}
            aria-pressed={motion === 'off'}
            title={motion === 'off' ? 'Motion is off' : 'Motion is on'}
            onClick={() => setMotion(motion === 'off' ? 'on' : 'off')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
              {motion === 'off' ? (
                <path d="M8 5v14M16 5v14" />
              ) : (
                <path d="M2 12c2.500-5 5-5 7.500 0s5 5 7.500 0 3.500-3.500 5-1.500" />
              )}
            </svg>
          </button>
          <button
            type="button"
            className="icon-link"
            aria-label={theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'}
            onClick={(e) => setTheme(theme === 'dark' ? 'light' : 'dark', e.clientX, e.clientY)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
              {theme === 'dark' ? (
                <path d="M20.500 14.300A8.500 8.500 0 1 1 9.700 3.500a6.800 6.800 0 0 0 10.800 10.800z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4.500" />
                  <path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" />
                </>
              )}
            </svg>
          </button>
          <a className="icon-link" href={GITHUB_URL} aria-label="GeoMind on GitHub">
            <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.550-.170.550-.380 0-.190-.010-.820-.010-1.490-2.010.370-2.530-.490-2.690-.940-.090-.230-.480-.940-.820-1.130-.280-.150-.680-.520-.010-.530.630-.010 1.080.580 1.230.820.720 1.210 1.870.870 2.330.660.070-.520.280-.870.510-1.070-1.780-.2-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.2-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.600 7.600 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480 0 1.070-.010 1.930-.010 2.200 0 .210.150.460.550.380A8.010 8.010 0 0 0 16 8c0-4.420-3.580-8-8-8z"
              />
            </svg>
          </a>
          <a className="button small" href={APP_URL}>
            Open the app
          </a>
        </nav>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </header>
  );
}

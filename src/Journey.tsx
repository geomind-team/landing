import { useEffect, useRef, useState } from 'react';
import { Frame } from './Frame';
import { vars } from './hooks';
import { useShownTheme } from './prefs';

const chapters = [
  {
    id: 'case',
    step: 'Case',
    title: 'Set the case from your files',
    text: 'The case team reads the brief and the demand series and fills a case built from GEMINI’s schema.',
    points: [
      'Forms with units and validation, from the schema',
      'A missing value is named, never guessed',
      'Versions with a diff and one-click restore',
    ],
  },
  {
    id: 'plant',
    step: 'Plant',
    title: 'Design the plant as a flowsheet',
    text: 'The design team chooses modules, connects them port to port and fills every parameter.',
    points: [
      'Palette, templates and port suggestions',
      'Automatic layout and a problems list',
      'Parameters with ranges for the search',
    ],
  },
  {
    id: 'study',
    step: 'Study',
    title: 'Run the heavy studies in the background',
    text: 'Size, optimise and test the uncertainty while you keep working.',
    points: [
      'Blocked until its inputs exist, then queued',
      'Pinned to a plant version',
      'Ranked structures, any of them adoptable',
    ],
  },
  {
    id: 'results',
    step: 'Results',
    title: 'Compare, then adopt the best',
    text: 'Every result has its figures, capacities, coverage and checks, verified by the twin.',
    points: [
      'KPI tiles with units',
      'Constraint checks and findings',
      'Pareto compare, adopt in one click',
    ],
  },
  {
    id: 'report',
    step: 'Report',
    title: 'Send a report that holds up',
    text: 'Choose from thirteen sections, preview them, export Markdown or PDF with the flowsheet.',
    points: [
      'Costs with their source',
      'The agent log as an appendix',
      'Persian and Arabic names print correctly',
    ],
  },
] as const;

/** A sticky app window that changes screen as the visitor scrolls through the five steps. */
export function Journey() {
  const [active, setActive] = useState(0);
  const theme = useShownTheme();
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.n));
        }),
      { rootMargin: '-48% 0px -48% 0px' },
    );
    items.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="journey" style={vars({ n: active, total: chapters.length })}>
      <ol className="journey-steps">
        {chapters.map((c, i) => (
          <li
            key={c.id}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-n={i}
            className={i === active ? 'j-step on' : 'j-step'}
          >
            <span className="j-num mono">
              {String(i + 1).padStart(2, '0')} · {c.step}
            </span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <ul>
              {c.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <img
              className="j-inline"
              src={`/screens/${c.id}-${theme}.webp`}
              alt=""
              loading="lazy"
              width={1440}
              height={900}
            />
          </li>
        ))}
      </ol>
      <div className="journey-sticky" aria-hidden="true">
        <div className="j-rail">
          {chapters.map((c, i) => (
            <span key={c.id} className={i <= active ? 'on' : ''}>
              {c.step}
            </span>
          ))}
        </div>
        <Frame url={`app.geomind.team/design/${chapters[active].id}`}>
          <div className="stack">
            {chapters.map((c, i) => (
              <img
                key={c.id}
                src={`/screens/${c.id}-${theme}.webp`}
                alt=""
                loading="lazy"
                width={1440}
                height={900}
                className={i === active ? 'shot on' : 'shot'}
              />
            ))}
          </div>
        </Frame>
      </div>
    </div>
  );
}

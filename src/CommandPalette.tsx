import { useEffect, useMemo, useRef, useState } from 'react';
import { APP_URL, GITHUB_URL } from './content';
import { getMotion, setMotion, setTheme } from './prefs';

type Command = { id: string; label: string; group: string; hint?: string; run: () => void };

const go = (id: string) => () =>
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: getMotion() === 'off' ? 'auto' : 'smooth' });

/** Sections a visitor can jump to; ids exist in App. */
export const sections = [
  { id: 'top', label: 'Top of the page', group: 'Jump to' },
  { id: 'stack', label: 'Two products, one stack', group: 'Jump to' },
  { id: 'geomind', label: 'GeoMind: the agent workspace', group: 'GeoMind' },
  { id: 'app', label: 'Screens of the app', group: 'GeoMind' },
  { id: 'journey', label: 'A design, step by step', group: 'GeoMind' },
  { id: 'agents', label: 'The seventeen agents', group: 'GeoMind' },
  { id: 'trust', label: 'Every value has a source', group: 'GeoMind' },
  { id: 'features', label: 'Workspace features', group: 'GeoMind' },
  { id: 'platform', label: 'Under the hood', group: 'GeoMind' },
  { id: 'gemini', label: 'GEMINI: the digital twin', group: 'GEMINI' },
  { id: 'code', label: 'A plant in a few lines', group: 'GEMINI' },
  { id: 'anatomy', label: 'Inside a module', group: 'GEMINI' },
  { id: 'speed', label: 'Speed: a year in a fraction of a second', group: 'GEMINI' },
  { id: 'compiler', label: 'The compiler: one computation graph', group: 'GEMINI' },
  { id: 'evolve', label: 'Genetic search', group: 'GEMINI' },
  { id: 'equipment', label: 'Equipment', group: 'GEMINI' },
  { id: 'plants', label: 'Plants and superstructures', group: 'GEMINI' },
  { id: 'twin', label: 'Run modes', group: 'GEMINI' },
  { id: 'studies', label: 'Studies', group: 'GEMINI' },
  { id: 'physics', label: 'Figures and physics', group: 'GEMINI' },
  { id: 'guarantees', label: 'Guarantees', group: 'GEMINI' },
  { id: 'craft', label: 'How this page is built', group: 'This page' },
] as const;

/** ⌘K / Ctrl+K: search and jump to any section, switch the theme or the motion. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      ...sections.map((s) => ({ id: s.id, label: s.label, group: s.group, run: go(s.id) })),
      { id: 't-light', label: 'Light theme', group: 'Preferences', run: () => setTheme('light') },
      { id: 't-dark', label: 'Dark theme', group: 'Preferences', run: () => setTheme('dark') },
      { id: 't-sys', label: 'System theme', group: 'Preferences', run: () => setTheme('system') },
      {
        id: 'motion',
        label: 'Switch motion on or off',
        group: 'Preferences',
        run: () => setMotion(getMotion() === 'off' ? 'on' : 'off'),
      },
      {
        id: 'app-open',
        label: 'Open the app',
        group: 'Links',
        hint: 'app.geomind.team',
        run: () => window.open(APP_URL, '_self'),
      },
      {
        id: 'gh',
        label: 'GeoMind on GitHub',
        group: 'Links',
        hint: 'github.com',
        run: () => window.open(GITHUB_URL, '_blank', 'noopener'),
      },
    ],
    [],
  );

  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((c) =>
      words.every((w) => `${c.label} ${c.group}`.toLowerCase().includes(w)),
    );
  }, [q, commands]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setQ('');
      setI(0);
      requestAnimationFrame(() => input.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  const pick = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    // run after the dialog closes so scrolling and view transitions see the page
    requestAnimationFrame(c.run);
  };

  let lastGroup = '';
  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Command menu"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="palette-box">
        <div className="palette-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.300-4.300" />
          </svg>
          <input
            ref={input}
            value={q}
            placeholder="Jump to a section or change a setting…"
            aria-label="Search commands"
            aria-controls="palette-list"
            aria-activedescendant={shown[i] ? `cmd-${shown[i].id}` : undefined}
            role="combobox"
            aria-expanded="true"
            onChange={(e) => {
              setQ(e.target.value);
              setI(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setI((v) => Math.min(v + 1, shown.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setI((v) => Math.max(v - 1, 0));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                pick(shown[i]);
              }
            }}
          />
          <kbd>esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" className="palette-list">
          {shown.length === 0 && <li className="palette-empty">Nothing matches “{q}”.</li>}
          {shown.map((c, n) => {
            const head = c.group !== lastGroup;
            lastGroup = c.group;
            return (
              <li key={c.id} role="presentation">
                {head && <span className="palette-group">{c.group}</span>}
                <div
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={n === i}
                  className={n === i ? 'palette-item on' : 'palette-item'}
                  onPointerMove={() => setI(n)}
                  onClick={() => pick(c)}
                >
                  <span>{c.label}</span>
                  {c.hint && <span className="palette-hint mono">{c.hint}</span>}
                  {n === i && <kbd aria-hidden="true">↵</kbd>}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="palette-foot mono">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </dialog>
  );
}

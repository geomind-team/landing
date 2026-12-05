import { useEffect, useState } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

const sources = ['You', 'Project files', 'Knowledge', 'MCP server', 'Ask you'] as const;
/** Which source answers in the illustration; the ones before it have nothing. */
const FOUND = 2;
const LAST = 7;

const rules = [
  {
    title: 'No default values',
    text: 'A value nobody gave is named as missing. Agents never fill in a typical value or a rule of thumb.',
  },
  {
    title: 'Every value cites its source',
    text: 'A file and page, a document and row, or a server, tool and time. The case records who set each value.',
  },
  {
    title: 'You approve what you did not give',
    text: 'A value from the knowledge base or a connector enters the case only after you confirm it.',
  },
  {
    title: 'Your case stays yours',
    text: 'Every difference from your case is listed, and only you can approve it. A design counts as verified only on your original case.',
  },
  {
    title: 'Asked once',
    text: 'A question is asked once per run, also after a resume, so you never answer the same thing twice.',
  },
  {
    title: 'Physics by the twin',
    text: 'Agents never convert units or compute physics in their heads; GEMINI does, through tools.',
  },
] as const;

/** One missing value travels down the source order, is found, and waits for your OK. */
function SourceChain() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => setT((v) => (v >= LAST + 2 ? 0 : v + 1)), 1100);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  const step = reduced ? LAST : Math.min(t, LAST);
  const state =
    step === 0 ? 'missing' : step <= FOUND + 1 ? 'looking' : step < LAST - 1 ? 'found' : 'ok';

  return (
    <div ref={ref} className="chain card" data-spot>
      <div className="chain-head">
        <span className="tag">Illustrative</span>
        <span className="mono chain-path">case › economics › gas price</span>
      </div>
      <ol className="chain-row">
        {sources.map((s, i) => {
          const checked = step > i + 1 && i < FOUND;
          const found = step > FOUND + 1 && i === FOUND;
          const looking = step === i + 1 && i <= FOUND;
          return (
            <li
              key={s}
              className={`chain-node${checked ? ' no' : ''}${found ? ' yes' : ''}${looking ? ' look' : ''}${i > FOUND ? ' later' : ''}`}
              style={vars({ i })}
            >
              <span className="chain-dot">{found ? '✓' : checked ? '–' : i + 1}</span>
              <span>{s}</span>
            </li>
          );
        })}
      </ol>
      <div className={`value-card ${state}`}>
        <div className="vc-row">
          <span className="mono">gas price</span>
          <span className="vc-state">
            {state === 'missing' && 'missing'}
            {state === 'looking' && 'looking for a source…'}
            {state === 'found' && 'found · waits for your OK'}
            {state === 'ok' && 'approved'}
          </span>
        </div>
        <div className="vc-value mono">
          {state === 'missing' || state === 'looking' ? (
            <span className="vc-empty">no value</span>
          ) : (
            <>
              <span>value and unit from the document</span>
              <span className="vc-src">source: tariffs.pdf, page 4</span>
            </>
          )}
        </div>
        <div className="vc-actions" aria-hidden="true">
          <span className={state === 'found' ? 'vc-btn vc-wait' : 'vc-btn'}>Approve</span>
        </div>
      </div>
    </div>
  );
}

export function Guardrails() {
  return (
    <div className="guard">
      <div data-reveal>
        <SourceChain />
      </div>
      <ul className="guard-rules">
        {rules.map((r, i) => (
          <li key={r.title} data-reveal style={vars({ i: i % 3 })}>
            <span className="g-check" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="M3.500 8.500l3 3 6-7" />
              </svg>
            </span>
            <div>
              <strong>{r.title}</strong>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

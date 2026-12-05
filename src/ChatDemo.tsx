import { useEffect, useState } from 'react';
import { useInView, useReducedMotion, vars } from './hooks';

const PROMPT = 'Size a heating plant for this demand series.';
const STEPS = [
  { who: 'Coordinator', what: 'routed the request', doing: 'reading the request' },
  { who: 'DesignLead', what: 'sized a plant', doing: 'sizing a plant' },
  { who: 'Reviewer', what: 'checked the design', doing: 'checking the design' },
  { who: 'GEMINI', what: 'verified the result', doing: 'simulating the year' },
] as const;
const WORK = 1300; // how long each agent works before its tick
const GAP = 350;

/** A looping mock of the chat: a request is typed, the agents hand it on, the twin verifies. */
export function ChatDemo() {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(0);
  const [working, setWorking] = useState(-1);
  const animating = inView && !reduced;

  useEffect(() => {
    if (!animating) return;
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(() => !cancelled && fn(), ms));

    const cycle = () => {
      setTyped(0);
      setDone(0);
      setWorking(-1);
      PROMPT.split('').forEach((_, i) => at(500 + i * 34, () => setTyped(i + 1)));
      const typedAt = 500 + PROMPT.length * 34;
      STEPS.forEach((_, i) => {
        const start = typedAt + 500 + i * (WORK + GAP);
        at(start, () => setWorking(i));
        at(start + WORK, () => {
          setDone(i + 1);
          setWorking(-1);
        });
      });
      at(typedAt + 500 + STEPS.length * (WORK + GAP) + 4000, cycle);
    };
    at(0, cycle);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [animating]);

  const shownTyped = animating ? typed : PROMPT.length;
  const shownDone = animating ? done : STEPS.length;
  const typing = animating && typed < PROMPT.length;

  return (
    <div ref={ref} className="chat" aria-label="Example of a request to GeoMind">
      <div className="chat-head">
        <span className="chat-dot" />
        Chat · Example plant
      </div>
      <div className="bubble">
        {PROMPT.slice(0, shownTyped)}
        {typing && <i className="caret" />}
      </div>
      <ul className="run">
        {STEPS.map((s, i) => (
          <li
            key={s.who}
            className={i < shownDone ? 'on' : animating && i === working ? 'work' : ''}
            style={vars({ i })}
          >
            <span className="tick" aria-hidden="true">
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            </span>
            <strong>{s.who}</strong>{' '}
            {animating && i === working ? <span className="doing">{s.doing}…</span> : s.what}
          </li>
        ))}
      </ul>
    </div>
  );
}

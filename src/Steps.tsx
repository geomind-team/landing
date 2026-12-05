import { steps } from './content';
import { vars } from './hooks';

const icons = [
  <svg key="u" viewBox="0 0 48 48" aria-hidden="true">
    <path pathLength="1" d="M24 32V10M15 19l9-9 9 9" />
    <path pathLength="1" d="M8 30v8a2 2 0 0 0 2 2h28a2 2 0 0 0 2-2v-8" />
  </svg>,
  <svg key="c" viewBox="0 0 48 48" aria-hidden="true">
    <path
      pathLength="1"
      d="M8 12a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H19l-7 6v-6h-1a3 3 0 0 1-3-3z"
    />
    <path pathLength="1" d="M38 18h2a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-1v6l-7-6H24a3 3 0 0 1-3-3" />
  </svg>,
  <svg key="s" viewBox="0 0 48 48" aria-hidden="true">
    <path pathLength="1" d="M24 5l15 6v11c0 10-6.5 17.5-15 21C15.500 39.500 9 32 9 22V11z" />
    <path pathLength="1" d="M17 24l5 5 9-10" />
  </svg>,
];

export function Steps() {
  return (
    <ol className="steps">
      {steps.map((step, i) => (
        <li key={step.title} className="step" data-reveal data-spot style={vars({ i })}>
          <span className="step-num mono" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
            <span> / {String(steps.length).padStart(2, '0')}</span>
          </span>
          <div className="icon">{icons[i]}</div>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}

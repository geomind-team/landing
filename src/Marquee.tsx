const words = [
  'Heating',
  'Cooling',
  'Geothermal',
  'Digital twin',
  'AI agents',
  'Case',
  'Plant',
  'Study',
  'Results',
  'Report',
];

export function Marquee() {
  const row = words.map((w) => (
    <span key={w}>
      {w}
      <i aria-hidden="true" />
    </span>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        <div>{row}</div>
        <div>{row}</div>
      </div>
    </div>
  );
}

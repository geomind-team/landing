import { useId } from 'react';

type Props = { size?: number };

/** The Geomind mark: a heat exchanger. One hot pipe winds through the box from its inlet to its outlet and cools on the way, from ember to deep rose. A dark and a light version; the theme shows one (.gm-d, .gm-l). */
export function Logo({ size = 24 }: Props) {
  const p = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="gm-logo flex-none"
    >
      <defs>
        <linearGradient
          id={`${p}-bgD`}
          x1="8"
          y1="4"
          x2="56"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#17264f" />
          <stop offset=".55" stopColor="#0a1230" />
          <stop offset="1" stopColor="#05091a" />
        </linearGradient>
        <linearGradient
          id={`${p}-bgL`}
          x1="8"
          y1="4"
          x2="56"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9eef8" />
        </linearGradient>
        <radialGradient id={`${p}-amb`} cx="32" cy="26" r="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff7a45" stopOpacity=".2" />
          <stop offset="1" stopColor="#ff7a45" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`${p}-boxD`}
          x1="0"
          y1="12"
          x2="0"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#1f3168" />
          <stop offset="1" stopColor="#111a40" />
        </linearGradient>
        <linearGradient
          id={`${p}-boxL`}
          x1="0"
          y1="12"
          x2="0"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#f3f6fd" />
          <stop offset="1" stopColor="#dde5f4" />
        </linearGradient>
        <linearGradient
          id={`${p}-hot`}
          x1="0"
          y1="19"
          x2="0"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffc993" />
          <stop offset=".35" stopColor="#ff8a4d" />
          <stop offset=".7" stopColor="#f0605a" />
          <stop offset="1" stopColor="#c2457a" />
        </linearGradient>
        <filter id={`${p}-bloom`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <g className="gm-d">
        <rect width="64" height="64" rx="15" fill={`url(#${p}-bgD)`} />
        <rect width="64" height="64" rx="15" fill={`url(#${p}-amb)`} />
        <path
          d="M15 1h34a14 14 0 0 1 14 14v6C44 27 20 27 1 21v-6A14 14 0 0 1 15 1z"
          fill={`url(#${p}-sheen)`}
        />
        <rect
          x=".5"
          y=".5"
          width="63"
          height="63"
          rx="14.5"
          fill="none"
          stroke="#fff"
          strokeOpacity=".14"
        />
        <rect
          x="12"
          y="11"
          width="40"
          height="42"
          rx="10"
          fill={`url(#${p}-boxD)`}
          stroke="#fff"
          strokeOpacity=".34"
          strokeWidth="1.4"
        />
      </g>
      <g className="gm-l">
        <rect width="64" height="64" rx="15" fill={`url(#${p}-bgL)`} />
        <rect width="64" height="64" rx="15" fill={`url(#${p}-amb)`} opacity=".7" />
        <rect
          x=".5"
          y=".5"
          width="63"
          height="63"
          rx="14.5"
          fill="none"
          stroke="#0a0f1f"
          strokeOpacity=".12"
        />
        <rect
          x="12"
          y="11"
          width="40"
          height="42"
          rx="10"
          fill={`url(#${p}-boxL)`}
          stroke="#0a0f1f"
          strokeOpacity=".18"
          strokeWidth="1.4"
        />
      </g>
      <path
        d="M19 19 H40.7 A4.33 4.33 0 0 1 40.7 27.67 H23.3 A4.33 4.33 0 0 0 23.3 36.33 H40.7 A4.33 4.33 0 0 1 40.7 45 H19"
        fill="none"
        stroke={`url(#${p}-hot)`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity=".55"
        filter={`url(#${p}-bloom)`}
      />
      <path
        d="M19 19 H40.7 A4.33 4.33 0 0 1 40.7 27.67 H23.3 A4.33 4.33 0 0 0 23.3 36.33 H40.7 A4.33 4.33 0 0 1 40.7 45 H19"
        fill="none"
        stroke={`url(#${p}-hot)`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle
        cx="19"
        cy="19"
        r="4.2"
        fill="#ffd9b0"
        stroke="#ffd9b0"
        strokeWidth="1.6"
        className="gm-in"
      />
      <circle
        cx="19"
        cy="45"
        r="4.2"
        fill="#c2457a"
        stroke="#c2457a"
        strokeWidth="2"
        className="gm-out"
      />
    </svg>
  );
}

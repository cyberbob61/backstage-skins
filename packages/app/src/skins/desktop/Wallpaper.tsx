/** Original drawing: light rays over blue peaks. */
export const Wallpaper = () => (
  <svg className="dk-wall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <defs>
      <radialGradient id="cr-sky" cx="0.5" cy="0.45" r="0.8"><stop stopColor="#8fd0f5" /><stop offset="0.45" stopColor="#2f86cc" /><stop offset="1" stopColor="#0a3a78" /></radialGradient>
      <filter id="cr-soft"><feGaussianBlur stdDeviation="30" /></filter>
    </defs>
    <rect width="1600" height="900" fill="url(#cr-sky)" />
    <g fill="#fff" filter="url(#cr-soft)" opacity="0.22">
      <path d="M800 420L240 0H470Z" /><path d="M800 420L980 0H1180Z" /><path d="M800 420L1600 250V420Z" /><path d="M800 420L0 640V800Z" />
    </g>
    <g fill="#fff" opacity="0.1">
      <path d="M0 900L420 560 700 900Z" /><path d="M480 900L900 500 1330 900Z" /><path d="M1100 900L1420 600 1600 780V900Z" />
    </g>
  </svg>
);

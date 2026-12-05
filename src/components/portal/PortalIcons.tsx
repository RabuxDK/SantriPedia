import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
}

function Svg({ className = 'h-5 w-5', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const PortalIcons = {
  book: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
    </Svg>
  ),
  playCircle: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M10 8.8v6.4l5.2-3.2L10 8.8Z" fill="currentColor" stroke="none" />
    </Svg>
  ),
  award: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.8 13.5 7.5 21l4.5-2.4L16.5 21l-1.3-7.5" />
    </Svg>
  ),
  receipt: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V3Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </Svg>
  ),
  user: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.6-3.6 4.5-5 8-5s6.4 1.4 8 5" />
    </Svg>
  ),
  users: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="9" cy="8.5" r="3.5" />
      <path d="M2.5 19.5c1.3-3 3.7-4.5 6.5-4.5s5.2 1.5 6.5 4.5" />
      <circle cx="16.5" cy="9.5" r="2.5" />
      <path d="M17 15.2c2 .4 3.6 1.7 4.5 4.3" />
    </Svg>
  ),
  grid: (p?: IconProps) => (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </Svg>
  ),
  lock: (p?: IconProps) => (
    <Svg {...p}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
    </Svg>
  ),
  checkCircle: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.2 2.3 2.3 4.8-5" />
    </Svg>
  ),
  clock: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  ),
  xCircle: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="m9.5 9.5 5 5m0-5-5 5" />
    </Svg>
  ),
  download: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M12 4v11m0 0-4-4m4 4 4-4" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </Svg>
  ),
  printer: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M7 8V4h10v4" />
      <rect x="4" y="8" width="16" height="8" rx="2" />
      <path d="M7 14h10v6H7v-6Z" />
    </Svg>
  ),
  plus: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  ),
  edit: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M4 20h4l10.5-10.5a2 2 0 0 0-2.8-2.8L5.2 17.2 4 20Z" />
    </Svg>
  ),
  trash: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" />
    </Svg>
  ),
  menu: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M4 7h16M4 12h16M4 17h11" />
    </Svg>
  ),
  close: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  ),
  panelCollapse: (p?: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
    </Svg>
  ),
  logout: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M10 17l-5-5 5-5" />
      <path d="M5 12h10" />
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    </Svg>
  ),
  search: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  ),
  arrowLeft: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
    </Svg>
  ),
  external: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M14 4h6v6M10 14 20 4" />
      <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
    </Svg>
  ),
  refresh: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6L20 9" />
      <path d="M20 4v5h-5" />
    </Svg>
  ),
  eye: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </Svg>
  ),
  home: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M3.5 10.5 12 3.5l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-6h5v6" />
    </Svg>
  ),
  cart: (p?: IconProps) => (
    <Svg {...p}>
      <circle cx="9.5" cy="19.5" r="1.5" />
      <circle cx="17.5" cy="19.5" r="1.5" />
      <path d="M3 4.5h2.5l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.5a1.5 1.5 0 0 0 1.4-1.1L21 8H6.3" />
    </Svg>
  ),
  chevronDown: (p?: IconProps) => (
    <Svg {...p}>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </Svg>
  ),
  chevronLeft: (p?: IconProps) => (
    <Svg {...p}>
      <path d="m14.5 6.5-5.5 5.5 5.5 5.5" />
    </Svg>
  ),
  chevronRight: (p?: IconProps) => (
    <Svg {...p}>
      <path d="m9.5 6.5 5.5 5.5-5.5 5.5" />
    </Svg>
  ),
  image: (p?: IconProps) => (
    <Svg {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="m21 15.5-4.5-4.5-6 6-2.5-2.5L3 19" />
    </Svg>
  ),
  arrowUp: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M12 19V5m0 0-5 5m5-5 5 5" />
    </Svg>
  ),
  arrowDown: (p?: IconProps) => (
    <Svg {...p}>
      <path d="M12 5v14m0 0-5-5m5 5 5-5" />
    </Svg>
  ),
};

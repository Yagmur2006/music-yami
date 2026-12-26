import type { ReactNode } from "react";

type Props = { name: IconName; className?: string; filled?: boolean };

export type IconName =
  | "heart" | "play" | "pause" | "next" | "prev" | "shuffle" | "repeat" | "repeat-one"
  | "download" | "plus" | "check" | "home" | "library" | "user" | "settings"
  | "chevron-down" | "chevron-left" | "chevron-right" | "more" | "trash" | "upload"
  | "music" | "logout" | "search" | "pin" | "queue" | "hd" | "close" | "external";

const paths: Record<IconName, ReactNode> = {
  heart: <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.600 3.700 4.500 7 4.500c2 0 3.600 1 5 2.900 1.400-1.900 3-2.900 5-2.900 3.300 0 5.600 3.100 4.300 6.600-1.800 4.800-9.300 9.400-9.300 9.400Z" />,
  play: <path d="M8 5.500v13a1 1 0 0 0 1.500.9l10.500-6.500a1 1 0 0 0 0-1.800L9.500 4.600A1 1 0 0 0 8 5.500Z" />,
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" rx="1.200" />
      <rect x="14" y="5" width="4" height="14" rx="1.200" />
    </>
  ),
  next: (
    <>
      <path d="M6 5.700v12.600a.8.800 0 0 0 1.200.7l9-6.300a.8.800 0 0 0 0-1.400l-9-6.300A.8.800 0 0 0 6 5.700Z" />
      <rect x="17" y="5" width="2.600" height="14" rx="1.200" />
    </>
  ),
  prev: (
    <>
      <path d="M18 5.700v12.600a.8.800 0 0 1-1.200.7l-9-6.300a.8.800 0 0 1 0-1.400l9-6.300A.8.800 0 0 1 18 5.700Z" />
      <rect x="4.400" y="5" width="2.600" height="14" rx="1.200" />
    </>
  ),
  shuffle: <path d="M3 7h3.500c3 0 4 2 5.500 5s2.500 5 5.500 5H21m0 0-3-3m3 3-3 3M3 17h3.500c1.500 0 2.600-.6 3.500-1.700M14 8.700c.9-1 2-1.700 3.500-1.700H21m0 0-3-3m3 3-3 3" />,
  repeat: <path d="M17 3l4 4-4 4M3 11V9.500A2.500 2.500 0 0 1 5.500 7H21M7 21l-4-4 4-4m14 0v1.500a2.500 2.500 0 0 1-2.500 2.500H3" />,
  "repeat-one": <path d="M17 3l4 4-4 4M3 11V9.500A2.500 2.500 0 0 1 5.500 7H21M7 21l-4-4 4-4m14 0v1.500a2.500 2.500 0 0 1-2.500 2.500H3M11.500 10.500l1.500-1v6" />,
  download: <path d="M12 3v12m0 0-4.500-4.500M12 15l4.500-4.500M4 19.500h16" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  home: <path d="M3.500 11 12 4l8.500 7M5.500 9.500V20h13V9.500M10 20v-5.500h4V20" />,
  library: <path d="M4 5v14M9 5v14M14.500 6l5 12.500M2.500 5h8M2.500 19h8" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20.500c.8-3.800 4-5.500 8-5.500s7.200 1.700 8 5.500" />
    </>
  ),
  settings: <path d="M4 7h9m4 0h3M4 17h3m4 0h9M15 4.500v5M9 14.500v5" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-left": <path d="m15 5-7 7 7 7" />,
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  more: (
    <>
      <circle cx="12" cy="5.500" r="1.400" />
      <circle cx="12" cy="12" r="1.400" />
      <circle cx="12" cy="18.500" r="1.400" />
    </>
  ),
  trash: <path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l.8 12.500h9.400L17.500 7M10 11v5m4-5v5" />,
  upload: <path d="M12 16V4m0 0L7.500 8.500M12 4l4.500 4.500M4 19.500h16" />,
  music: <path d="M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />,
  logout: <path d="M10 4.500H5.500v15H10M15 8l4 4-4 4M19 12H9" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.500" />
      <path d="m20 20-4.200-4.200" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.500-5.800 6.500-11A6.500 6.500 0 0 0 5.500 10c0 5.200 6.500 11 6.500 11Z" />
      <circle cx="12" cy="10" r="2.300" />
    </>
  ),
  queue: <path d="M4 6h12M4 11h12M4 16h7m6 0v5m0 0 3-2.500M17 21l-3-2.500" />,
  hd: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="3" />
      <path d="M8 9.500v5m4-5v5m-4-2.500h4m3-2.500h1.200a2.500 2.500 0 0 1 0 5H15Z" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  external: <path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />,
};

const solid: IconName[] = ["play", "pause", "next", "prev"];

export function Icon({ name, className = "h-6 w-6", filled }: Props) {
  const isSolid = solid.includes(name);
  const fill = isSolid || filled ? "currentColor" : "none";
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={fill}
      stroke={isSolid ? "none" : "currentColor"}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

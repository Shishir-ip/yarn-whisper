// One line-icon set for the whole site: 24px grid, 1.5 stroke, currentColor.
const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></>,
  basket: <><path d="M4.5 9.5h15l-1.2 9.2a2 2 0 0 1-2 1.8H7.7a2 2 0 0 1-2-1.8L4.5 9.5Z" /><path d="m8 9.5 2.5-5M16 9.5l-2.5-5" /><path d="M9.5 13v3.5M14.5 13v3.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrowRight: <path d="M4 12h15m-6-6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  flower: <><circle cx="12" cy="6.8" r="2.7" /><circle cx="12" cy="17.2" r="2.7" /><circle cx="6.8" cy="12" r="2.7" /><circle cx="17.2" cy="12" r="2.7" /><circle cx="12" cy="12" r="2.1" /></>,
  bow: <><path d="M12 12 5.5 7.5v9L12 12l6.5 4.5v-9L12 12Z" /><circle cx="12" cy="12" r="1.6" /></>,
  key: <><circle cx="7.5" cy="15.5" r="3.5" /><path d="m10 13 9.5-9.5M16.5 6.5l3 3M13.5 9.5l2.5 2.5" /></>,
  bear: <><circle cx="12" cy="13.5" r="6.5" /><circle cx="6.5" cy="6.5" r="2.3" /><circle cx="17.5" cy="6.5" r="2.3" /><path d="M9.8 12.5h.01M14.2 12.5h.01" strokeWidth="2" /><path d="M10.8 15.5q1.2 1.2 2.4 0" /></>,
  home: <><path d="m4 11 8-7 8 7" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5h4v5" /></>,
  bag: <><path d="M5.5 8.5h13l-.8 11a1.5 1.5 0 0 1-1.5 1.4H7.8a1.5 1.5 0 0 1-1.5-1.4l-.8-11Z" /><path d="M9 11V6.5a3 3 0 0 1 6 0V11" /></>,
  yarn: <><circle cx="12" cy="12" r="8" /><path d="M5 9.5q7-3.5 14 0M5 14.5q7-3.5 14 0M9 4.8q3 7 0 14.4M14.5 5q2.5 7 0 14" /></>,
  truck: <><path d="M2.5 6.5h11v10h-11z" /><path d="M13.5 10h4l3 3v3.5h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  chat: <path d="M12 4a8 8 0 0 1 8 8 8 8 0 0 1-8 8H4.5l1.8-3A8 8 0 0 1 12 4Z" />,
  phone: <path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  note: <><path d="M6 3.5h9l4 4V20.5H6z" /><path d="M15 3.5v4h4M9 12h6M9 16h6" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  camera: <><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.2" /></>,
  image: <><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="m5 18 5-5 3 3 3.5-3.5 3 3" /></>,
  chart: <><path d="M4 4v16h16" /><path d="M8.5 16v-5M13 16V8M17.5 16v-3" /></>,
  box: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></>,
  tag: <><path d="M4 4h7l9 9-7 7-9-9V4Z" /><circle cx="8.5" cy="8.5" r="1.4" /></>,
  settings: <><path d="M4 7h9M17.5 7H20M4 12h3M11.5 12H20M4 17h11M19.5 17H20" /><circle cx="15" cy="7" r="1.8" /><circle cx="9" cy="12" r="1.8" /><circle cx="17" cy="17" r="1.8" /></>,
  logout: <><path d="M14 4H6v16h8" /><path d="M10 12h10m-4-4 4 4-4 4" /></>,
  needle: <><path d="M19 5 6.5 17.5 4 20" /><circle cx="18" cy="6" r="1.8" /></>,
  alert: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8v5M12 16h.01" /></>,
  star: <path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8L12 4Z" />,
  external: <><path d="M9 5H5v14h14v-4" /><path d="M14 5h5v5M19 5l-9 9" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></>,
  download: <><path d="M12 4v11m-5-4 5 5 5-5" /><path d="M4.5 19.5h15" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="m13.5 6.5 3 3" /></>,
  trash: <><path d="M4.5 6.5h15" /><path d="M8 6.5V4.5h8v2" /><path d="M6.5 6.5 7.5 20h9l1-13.5" /><path d="M10 10.5v6M14 10.5v6" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  send: <><path d="M20.5 3.5 3.5 10.5l6 2.5 2.5 6 8.5-15.5Z" /><path d="M9.5 13 20.5 3.5" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c-5.5 5-5.5 12 0 17 5.5-5 5.5-12 0-17Z" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
};

export function Icon({ name, size = 18, strokeWidth = 1.5, className = '', style }) {
  return (
    <svg
      className={className} style={style} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {PATHS[name] || PATHS.yarn}
    </svg>
  );
}
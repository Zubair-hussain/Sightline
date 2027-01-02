/** Icon paths come from web/components/Visuals.tsx (box, clock and stack were drawn for this film). */
const ICON_PATHS: Record<string, string> = {
  "gauge": "M12 14l4-4M3.5 17a9 9 0 1117 0M12 3v2M4.2 8.2l1.4 1.4M19.8 8.2l-1.4 1.4",
  "search": "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  "pulse": "M3 12h4l2-6 4 12 2-6h6",
  "code": "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  "link": "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  "globe": "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  "memory": "M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4",
  "phone": "M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2",
  "shield": "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  "cloud": "M7 18a5 5 0 01-.6-10A6 6 0 0118 9a4.5 4.5 0 01-.5 9z",
  "sitemap": "M10 3h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4zM12 7v5M5 17v-3h14v3M12 12v5",
  "eye": "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z",
  "chart": "M4 20V10M10 20V4M16 20v-7M22 20H2",
  "mail": "M3 5h18v14H3zM3 6l9 7 9-7",
  "type": "M4 7V5h16v2M9 19h6M12 5v14",
  "report": "M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h4",
  "wrench": "M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  "monitor": "M3 4h18v12H3zM8 20h8M12 16v4",
  "terminal": "M4 4h16v16H4zM8 9l3 3-3 3M13 15h3",
  "book": "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13M9 7h6",
  "lock": "M6 11h12v10H6zM8 11V7a4 4 0 018 0v4M12 15v2",
  "doc": "M6 2h9l5 5v15H6zM14 2v6h6M9 13h6M9 17h6",
  "pen": "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  "share": "M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  "news": "M4 5h13v14a2 2 0 002 2H6a2 2 0 01-2-2zM17 9h3v10a2 2 0 01-2 2M8 9h5M8 13h5M8 17h3",
  "spark": "M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6zM19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z",
  "box": "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  "clock": "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3.5 2",
  "stack": "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"
};
/** Sightline audit of https://sightaud.com on 2026-12-26. Lighthouse and Hreflang are left out: no valid score in that run. */
const REPORT_SCORES: [string, string, number][] = [
  ["SEO", "search", 100], ["Performance", "pulse", 96], ["Memory leaks", "memory", 100], ["Website health", "shield", 92], ["Exposed secrets", "lock", 100],
  ["Links", "link", 82], ["Code coverage", "code", 79], ["Cloudflare & DNS", "cloud", 77], ["iPhone & iPad", "phone", 71], ["Cloudflare security", "shield", 62],
];

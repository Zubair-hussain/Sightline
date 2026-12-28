/** The public address: canonical links, robots.txt and sitemap.xml use it. Set NEXT_PUBLIC_SITE_URL for your own copy. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://search-lab.sightaud.com').replace(/\/$/, '');

/** Feedback for every Sightline app is collected on one page, which opens a filled-in GitHub issue. */
export const FEEDBACK_URL = 'https://sightaud.com/feedback?from=search-lab';

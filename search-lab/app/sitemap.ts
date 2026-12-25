import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/** Dates are the day each page's content last changed. Update them when you edit a page; never use the build time. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: new Date('2026-12-25') },
    { url: `${SITE_URL}/google-indexing`, lastModified: new Date('2026-12-25') },
    { url: `${SITE_URL}/glossary`, lastModified: new Date('2026-12-07') },
  ];
}

/** JSON for a <script type="application/ld+json"> tag. Escaping "<" stops a title from closing the tag early. */
export const jsonLdHtml = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

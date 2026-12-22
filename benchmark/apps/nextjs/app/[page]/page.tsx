import type { Metadata } from 'next';

const PAGES: Record<string, string> = { starter: 'Our starter', cakes: 'Cakes to order', basket: 'Your basket', fr: 'Boulangerie' };
interface Props { params: Promise<{ page: string }> }

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((page) => ({ page }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = PAGES[(await params).page];
  return { title: `${title}: Harbour Street Bakery`, description: `${title} at Harbour Street Bakery, open from Tuesday to Sunday on the harbour.` };
}

export default async function Page({ params }: Props) {
  return <><h1>{PAGES[(await params).page]}</h1><p>More from the bakery.</p><a href="/">Back to the bakery</a></>;
}

import TraceabilityClient from './client-page';

export function generateStaticParams() {
  return [{ tag: 'AW-EWE-001' }];
}

export default async function TraceabilityPublicPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  return <TraceabilityClient tag={tag} />;
}

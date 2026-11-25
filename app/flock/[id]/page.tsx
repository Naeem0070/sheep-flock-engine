import AnimalPassportClient from './client-page';

export function generateStaticParams() {
  return [{ id: 'AW-EWE-001' }];
}

export default async function AnimalPassportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AnimalPassportClient animalId={id} />;
}

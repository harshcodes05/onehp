import { redirect } from 'next/navigation';
import { getObjectiveDetail } from '@/lib/actions/objectives';
import { CampaignBuilder } from '@/components/campaign/campaign-builder';
import type { ObjectiveDetail } from '@/types/database';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ObjectiveDetailPage({ params }: PageProps) {
  const { id } = await params;
  const objective = await getObjectiveDetail(id);

  if (!objective) {
    redirect('/objectives');
  }

  return <CampaignBuilder objective={objective as ObjectiveDetail} />;
}

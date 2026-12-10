import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicOrWorkspace } from '@/modules/m1-users/components/PublicOrWorkspace';
import {
  ProjectOverview,
  ProjectOverviewLoading,
} from '@/modules/m2-marketplace/components/ProjectOverview';

export const metadata: Metadata = { title: 'Project overview' };

// With cacheComponents, params are only known at request time, so reading them needs Suspense.
export default function ProjectOverviewPage({ params }: PageProps<'/projects/[projectId]'>) {
  return (
    <PublicOrWorkspace>
      <Suspense fallback={<ProjectOverviewLoading />}>
        {params.then(({ projectId }) => (
          <ProjectOverview key={projectId} projectId={projectId} />
        ))}
      </Suspense>
    </PublicOrWorkspace>
  );
}

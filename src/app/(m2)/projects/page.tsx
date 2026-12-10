import type { Metadata } from 'next';
import { PublicOrWorkspace } from '@/modules/m1-users/components/PublicOrWorkspace';
import { MarketplaceHome } from '@/modules/m2-marketplace/components/MarketplaceHome';

export const metadata: Metadata = { title: 'Explore projects' };

export default function ProjectsPage() {
  return (
    <PublicOrWorkspace>
      <MarketplaceHome />
    </PublicOrWorkspace>
  );
}

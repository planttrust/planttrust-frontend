import type { Metadata } from 'next';
import { RequireRole } from '@/modules/m1-users/components/RequireRole';
import { AssistantHome } from '@/modules/m3-mcp-ai/components/AssistantHome';

export const metadata: Metadata = { title: 'Assistant' };

export default function AssistantPage() {
  return (
    <RequireRole>
      <AssistantHome />
    </RequireRole>
  );
}

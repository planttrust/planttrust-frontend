import {
  BadgeCheck,
  Bot,
  FolderKanban,
  LayoutGrid,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/shared/auth/session';

/** One link in the workspace sidebar. Only add pages that exist. */
export interface WorkspaceLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface Workspace {
  role: Role;
  label: string;
  /** One line under the workspace buttons on the login page (from the HTML prototype). */
  help: string;
  /** Where the user lands after logging in. */
  home: string;
  /** Line icon, 24x24 viewBox, drawn with a stroke (from the HTML prototype). */
  icon: string;
  /** Sidebar links for this workspace, in order. */
  links: WorkspaceLink[];
}

const assistant: WorkspaceLink = { label: 'Assistant', href: '/assistant', icon: Bot };

export const WORKSPACES: Workspace[] = [
  {
    role: 'investor',
    label: 'Investor',
    help: 'Follow your investments and discover land projects.',
    home: '/projects',
    icon: 'M20 8H4V5l13-2v5M4 8v12h16V8M16 12h5v5h-5z',
    links: [
      { label: 'Explore projects', href: '/projects', icon: LayoutGrid },
      { label: 'My investments', href: '/investments', icon: Wallet },
      assistant,
    ],
  },
  {
    role: 'company',
    label: 'Company',
    help: 'Manage your projects and submit milestone evidence.',
    home: '/company/projects',
    icon: 'M4 21V3h12v18M16 10h4v11M8 7h4M8 11h4M8 15h4M2 21h20',
    links: [
      { label: 'My projects', href: '/company/projects', icon: FolderKanban },
      { label: 'Application', href: '/company/application', icon: BadgeCheck },
      assistant,
    ],
  },
  {
    role: 'admin',
    label: 'Administrator',
    help: 'Review company records and site evidence.',
    home: '/', // no admin screen yet
    icon: 'm5 12 4 4L19 6',
    links: [],
  },
  {
    role: 'regulator',
    label: 'Regulator',
    help: 'Monitor risk checks and inspect the audit trail.',
    home: '/regulator',
    icon: 'm12 3 8 4v6c0 4-8 8-8 8s-8-4-8-8V7zM8 12l3 3 5-6',
    links: [{ label: 'Audit overview', href: '/regulator', icon: ShieldCheck }],
  },
];

export function workspaceFor(role: Role): Workspace {
  return WORKSPACES.find((w) => w.role === role) ?? WORKSPACES[0];
}

/** Where "Go to your workspace" leads, or null while a role has no screens yet (administrators). */
export function workspaceHome(role: Role): string | null {
  const workspace = workspaceFor(role);
  return workspace.links.length > 0 ? workspace.home : null;
}

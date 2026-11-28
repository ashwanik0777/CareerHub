import {
  Activity,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  /** Key into the counts passed by the layout, shown as a badge. */
  countKey?: 'users';
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const ADMIN_NAV: NavGroup[] = [
  { items: [{ href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true }] },
  {
    label: 'Manage',
    items: [
      { href: '/admin/users', label: 'Users', icon: Users, countKey: 'users' },
      { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    ],
  },
  {
    label: 'Security',
    items: [
      { href: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText },
      { href: '/admin/security', label: 'Sessions & keys', icon: KeyRound },
    ],
  },
  {
    label: 'Platform',
    items: [
      { href: '/admin/system', label: 'System health', icon: Activity },
    ],
  },
];

/** Every destination, for the ⌘K palette (the account page lives in the account menu). */
export const ADMIN_PAGES: NavItem[] = [
  ...ADMIN_NAV.flatMap((g) => g.items),
  { href: '/admin/users/new', label: 'Add user', icon: Users },
  { href: '/admin/account', label: 'My account', icon: UserCog },
];

/** Breadcrumb labels for path segments. */
export const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Overview',
  users: 'Users',
  new: 'Add user',
  'audit-logs': 'Audit logs',
  security: 'Sessions & keys',
  announcements: 'Announcements',
  system: 'System health',
  account: 'My account',
};

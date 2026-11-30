import { BookIcon, HomeIcon, TargetIcon } from './NavIcons';

// The main destinations, shown in the sidebar on a computer and in the bottom bar on a phone.
export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: HomeIcon },
  { to: '/vocabulary', label: 'Vocabulary', icon: BookIcon },
  { to: '/practice', label: 'Practice', icon: TargetIcon },
];

import {
  Home,
  Users,
  Radar,
  HandHelping,
  BookOpen,
  BarChart3,
  Bell,
  User,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Community', path: '/community', icon: Users },
  { label: 'Problem Radar', path: '/problem-radar', icon: Radar },
  { label: 'Help Exchange', path: '/help-exchange', icon: HandHelping },
  { label: 'Resource Finder', path: '/resources', icon: BookOpen },
  { label: 'Impact Dashboard', path: '/impact', icon: BarChart3 },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];
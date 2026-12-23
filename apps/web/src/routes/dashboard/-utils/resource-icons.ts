import { Activity, AtSign, ChartNoAxesCombined, Inbox, Search, Settings } from 'lucide-react';

export const resourceIcons = {
  overview: ChartNoAxesCombined,
  activity: Activity,
  followUps: Inbox,
  trackers: AtSign,
  search: Search,
  settings: Settings,
} as const;

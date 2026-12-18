import { LayoutDashboard, ShieldCheck, Sofa, Sparkles, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PageId } from '../types/home';

export interface NavItem {
  id: PageId;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: '总览', icon: LayoutDashboard },
  { id: 'rooms', label: '房间', icon: Sofa },
  { id: 'scenes', label: '场景', icon: Sparkles },
  { id: 'security', label: '安防', icon: ShieldCheck },
  { id: 'energy', label: '能耗', icon: Zap },
];

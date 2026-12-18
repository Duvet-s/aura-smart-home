import { Bath, BedDouble, BookOpen, CookingPot, Sofa } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { RoomClimate, RoomId } from '../types/home';

export interface RoomDef {
  id: RoomId;
  /** 与 Device.room 对应的中文房间名 */
  name: string;
  tagline: string;
  icon: LucideIcon;
  from: string;
  to: string;
  rgb: string;
}

/** 房间页的五个空间标签 */
export const ROOMS: RoomDef[] = [
  {
    id: 'living',
    name: '客厅',
    tagline: '会客与影音中心',
    icon: Sofa,
    from: 'var(--accent-amber)',
    to: 'var(--accent-clay)',
    rgb: 'var(--rgb-accent-amber)',
  },
  {
    id: 'bedroom',
    name: '主卧',
    tagline: '安静舒适的休息空间',
    icon: BedDouble,
    from: 'var(--accent-clay)',
    to: 'var(--accent-terracotta)',
    rgb: 'var(--rgb-accent-clay)',
  },
  {
    id: 'study',
    name: '书房',
    tagline: '专注阅读与创作',
    icon: BookOpen,
    from: 'var(--accent-terracotta)',
    to: 'var(--accent-amber)',
    rgb: 'var(--rgb-accent-terracotta)',
  },
  {
    id: 'kitchen',
    name: '厨房',
    tagline: '美味诞生的地方',
    icon: CookingPot,
    from: 'var(--accent-clay)',
    to: 'var(--accent-honey)',
    rgb: 'var(--rgb-accent-clay)',
  },
  {
    id: 'bathroom',
    name: '卫生间',
    tagline: '洗去疲惫，放松身心',
    icon: Bath,
    from: 'var(--accent-sage)',
    to: 'var(--accent-amber)',
    rgb: 'var(--rgb-accent-sage)',
  },
];

/** 各房间初始温湿度（客厅与环境总览共用同一组数据） */
export const INITIAL_ROOM_CLIMATE: Record<RoomId, RoomClimate> = {
  living: { temperature: 24.6, humidity: 52 },
  bedroom: { temperature: 25.2, humidity: 50 },
  study: { temperature: 24.1, humidity: 48 },
  kitchen: { temperature: 23.4, humidity: 56 },
  bathroom: { temperature: 23.0, humidity: 62 },
};

export function getRoomDef(roomId: RoomId): RoomDef {
  return ROOMS.find((room) => room.id === roomId) ?? ROOMS[0];
}

import {
  Fingerprint,
  KeyRound,
  Lock,
  LockKeyhole,
  ScanFace,
  ShieldAlert,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { EntryLog, EntryMethod } from '../types/home';

/** 模拟摄像头画面的场景类型（由 CameraScene 用 SVG/CSS 绘制） */
export type CameraSceneId = 'living' | 'entry' | 'balcony' | 'garage';

export interface CameraDef {
  id: string;
  code: string;
  name: string;
  area: string;
  scene: CameraSceneId;
  rgb: string;
}

/** 摄像头墙：4 路本地模拟画面（无真实视频、无外部图片） */
export const CAMERAS: CameraDef[] = [
  { id: 'cam-living', code: 'CAM 01', name: '客厅', area: '主视角', scene: 'living', rgb: 'var(--rgb-success)' },
  { id: 'cam-entry', code: 'CAM 02', name: '玄关', area: '入户门', scene: 'entry', rgb: 'var(--rgb-accent-amber)' },
  { id: 'cam-balcony', code: 'CAM 03', name: '阳台', area: '落地窗', scene: 'balcony', rgb: 'var(--rgb-accent-mist)' },
  { id: 'cam-garage', code: 'CAM 04', name: '车库', area: '车位 B2-17', scene: 'garage', rgb: 'var(--rgb-accent-clay)' },
];

export interface EntryMethodMeta {
  label: string;
  icon: LucideIcon;
  color: string;
  rgb: string;
}

/** 开锁方式 → 图标 / 标签 / 颜色 */
export const ENTRY_METHOD_META: Record<EntryMethod, EntryMethodMeta> = {
  fingerprint: { label: '指纹开锁', icon: Fingerprint, color: 'var(--tag-success)', rgb: 'var(--rgb-success)' },
  face: { label: '人脸识别', icon: ScanFace, color: 'var(--tag-amber)', rgb: 'var(--rgb-accent-amber)' },
  password: { label: '密码开锁', icon: KeyRound, color: 'var(--tag-clay)', rgb: 'var(--rgb-accent-clay)' },
  app: { label: '手机 App', icon: Smartphone, color: 'var(--tag-mist)', rgb: 'var(--rgb-accent-mist)' },
  scene: { label: '场景联动', icon: Sparkles, color: 'var(--tag-terracotta)', rgb: 'var(--rgb-accent-terracotta)' },
  auto: { label: '自动上锁', icon: Lock, color: 'var(--tag-warm)', rgb: 'var(--rgb-warm-muted)' },
  manual: { label: '门内上锁', icon: LockKeyhole, color: 'var(--tag-warm)', rgb: 'var(--rgb-warm-muted)' },
  failed: { label: '验证失败', icon: ShieldAlert, color: 'var(--tag-danger)', rgb: 'var(--rgb-danger)' },
};

/** 出入记录时间线的初始数据（最新在上；含 1 条异常记录） */
export const INITIAL_ENTRY_LOGS: EntryLog[] = [
  {
    id: 'log-01',
    time: '20:41',
    date: '今天',
    actor: '我',
    method: 'fingerprint',
    note: '回家 · 玄关与客厅灯光已自动亮起',
  },
  {
    id: 'log-02',
    time: '18:06',
    date: '今天',
    actor: '妈妈',
    method: 'face',
    note: '人脸识别通过，进门后自动落锁',
  },
  {
    id: 'log-03',
    time: '16:22',
    date: '今天',
    actor: '未知访客',
    method: 'failed',
    note: '连续 3 次密码输入错误，门锁已自动锁定 5 分钟',
    abnormal: true,
  },
  {
    id: 'log-04',
    time: '12:30',
    date: '今天',
    actor: '我',
    method: 'app',
    note: '远程为快递员开门，30 秒后自动上锁',
  },
  {
    id: 'log-05',
    time: '09:14',
    date: '今天',
    actor: '爸爸',
    method: 'fingerprint',
    note: '晨练返回',
  },
  {
    id: 'log-06',
    time: '07:32',
    date: '今天',
    actor: '我',
    method: 'manual',
    note: '离家前在门内上锁',
  },
  {
    id: 'log-07',
    time: '23:18',
    date: '昨天',
    actor: '门锁',
    method: 'auto',
    note: '长时间未检测到活动，自动落锁',
  },
];

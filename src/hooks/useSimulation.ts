import { useEffect } from 'react';
import { TICK_INTERVAL_MS, useHomeStore } from '../store/useHomeStore';

/** 每 3 秒推进一次全屋模拟数据（温度、湿度、空气质量、功率等） */
export function useSimulation(intervalMs: number = TICK_INTERVAL_MS) {
  useEffect(() => {
    const timer = window.setInterval(() => {
      useHomeStore.getState().tick();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
}

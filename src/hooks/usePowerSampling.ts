import { useEffect } from 'react';
import { POWER_SAMPLE_INTERVAL_MS } from '../data/energy';
import { useHomeStore } from '../store/useHomeStore';

/**
 * 能耗页挂载期间，每 2 秒向 store 的功率序列追加一个当前全屋功率采样点。
 * 采样值由当前设备状态与基础负载计算，因此开关设备会直接反映在曲线上。
 */
export function usePowerSampling(intervalMs: number = POWER_SAMPLE_INTERVAL_MS) {
  useEffect(() => {
    const timer = window.setInterval(() => {
      useHomeStore.getState().samplePower();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
}

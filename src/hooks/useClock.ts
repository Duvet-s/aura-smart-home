import { useEffect, useState } from 'react';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'] as const;

export interface ClockParts {
  /** HH:mm */
  time: string;
  /** ss */
  seconds: string;
  /** 12月14日 星期日 */
  date: string;
  /** 2026-12-14 21:03:45（监控画面时间戳使用） */
  stamp: string;
}

function formatClock(now: Date): ClockParts {
  const pad = (value: number) => String(value).padStart(2, '0');
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return {
    time,
    seconds: pad(now.getSeconds()),
    date: `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`,
    stamp: `${date} ${time}:${pad(now.getSeconds())}`,
  };
}

/** 每秒更新的本地时间 */
export function useClock(): ClockParts {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return formatClock(now);
}

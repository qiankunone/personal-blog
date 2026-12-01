import type { CSSProperties, ReactNode } from 'react';
import type { TapeColor } from '@/types';

interface PunchCardProps {
  children: ReactNode;
  tape?: TapeColor;
  tilt?: number;
  holes?: number;
  className?: string;
  tapeAngle?: number;
  style?: CSSProperties;
}

/** 通用便签纸片：左侧打孔圆环 + 顶部斜贴胶带（验收项 4） */
export function PunchCard({
  children,
  tape = 'slate',
  tilt = 0,
  holes = 3,
  className = '',
  tapeAngle = -3,
  style,
}: PunchCardProps) {
  const holeTops = holes === 2 ? ['30%', '72%'] : ['20%', '50%', '80%'];

  return (
    <div
      className={`punch-card ${className}`}
      style={{ ['--tilt' as string]: `${tilt}deg`, ...style }}
    >
      <span className={`tape tape-${tape}`} style={{ transform: `rotate(${tapeAngle}deg)` }} aria-hidden="true" />
      {holeTops.map((top) => (
        <span key={top} className="punch-hole" style={{ top }} aria-hidden="true" />
      ))}
      <div className="py-6 pl-9 pr-5 sm:py-7 sm:pl-11 sm:pr-7">{children}</div>
    </div>
  );
}

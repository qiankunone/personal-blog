import { useMemo } from 'react';

const bubbleColors = [
  'rgba(169, 211, 216, 0.55)',
  'rgba(207, 195, 230, 0.42)',
  'rgba(238, 217, 176, 0.42)',
  'rgba(198, 214, 232, 0.5)',
  'rgba(191, 227, 210, 0.42)',
];

/** 固定星空背景层 + CSS 星点（验收项 1） */
export function SkyBackdrop() {
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => ({
        left: (i * 37.7 + 11) % 100,
        top: (i * 61.3 + 7) % 100,
        size: 1 + ((i * 7) % 4) * 0.6,
        dur: 2.6 + ((i * 13) % 40) / 10,
        delay: ((i * 17) % 50) / 10,
      })),
    [],
  );

  return (
    <>
      <div className="sky-layer" aria-hidden="true" />
      <div className="sky-wash" aria-hidden="true">
        {stars.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              ['--dur' as string]: `${s.dur}s`,
              ['--delay' as string]: `${s.delay}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}

/** 正文区上浮光斑（验收项 3） */
export function FloatingBubbles() {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: (i * 29.3 + 6) % 98,
        size: 26 + ((i * 23) % 70),
        dur: 18 + ((i * 11) % 18),
        delay: (i * 3.7) % 22,
        drift: ((i % 2 ? 1 : -1) * (30 + (i % 5) * 18)),
        color: bubbleColors[i % bubbleColors.length],
      })),
    [],
  );

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none" aria-hidden="true">
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            left: `${b.left}%`,
            width: `${b.size}px`,
            height: `${b.size}px`,
            ['--bubble-color' as string]: b.color,
            ['--dur' as string]: `${b.dur}s`,
            ['--delay' as string]: `${b.delay}s`,
            ['--drift' as string]: `${b.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

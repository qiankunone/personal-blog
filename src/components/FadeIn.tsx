import { useEffect, useRef, type ReactNode } from 'react';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/** 滚动渐入包装器（验收项 4）：进入视口才显示，首屏直接触发更稳 */
export function FadeIn({ children, delay = 0, className = '' }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      el.classList.add('is-visible');
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show();
          observer.disconnect();
        }
      },
      { threshold: 0 },
    );
    observer.observe(el);

    // 首屏元素兜底：某些无头/受限环境观察器不触发，避免内容一直透明
    const rect = el.getBoundingClientRect();
    const firstScreenTimer =
      rect.top < window.innerHeight && rect.bottom > 0 ? window.setTimeout(show, 120) : undefined;

    return () => {
      observer.disconnect();
      if (firstScreenTimer !== undefined) window.clearTimeout(firstScreenTimer);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`fade-up ${className}`}
      style={{ ['--fade-delay' as string]: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

import { ExternalLink, Gamepad2, Library, Clapperboard, Sparkles } from 'lucide-react';
import type { AiApp, AppIcon } from '@/types';
import { PunchCard } from './PunchCard';

interface AppCardProps {
  app: AiApp;
  index: number;
}

const iconMap: Record<AppIcon, typeof Gamepad2> = {
  gamepad: Gamepad2,
  library: Library,
  clapperboard: Clapperboard,
  sparkles: Sparkles,
};

/** AI 应用卡：上半部可点击缩略图 + 下半部介绍（验收项 5） */
export function AppCard({ app, index }: AppCardProps) {
  const Icon = iconMap[app.icon];
  const tilt = [0.5, -0.6, 0.3][index % 3];

  return (
    <PunchCard tape={app.tape} tilt={tilt} holes={3} className="h-full">
      {/* 上半部：整张缩略图可点击，新窗口打开 */}
      <a
        href={app.url}
        target="_blank"
        rel="noopener noreferrer"
        className="app-thumb relative -mt-1 block h-44 overflow-hidden rounded-[16px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        aria-label={`打开 ${app.name}`}
      >
        <div className={`thumb-inner flex h-full w-full items-center justify-center bg-gradient-to-br ${app.accent}`}>
          <div className="relative flex flex-col items-center">
            <span className="absolute -inset-8 rounded-full bg-white/30 blur-2xl" aria-hidden="true" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white/70 shadow-lg ring-1 ring-white/80 backdrop-blur-sm dark:bg-white/15 dark:ring-white/20">
              <Icon className="h-10 w-10 text-[#2b4e86] dark:text-sky-100" strokeWidth={1.8} />
            </div>
            <span className="relative mt-4 text-[0.7rem] font-bold tracking-[0.3em] text-[#2b4e86]/70 dark:text-sky-100/80">
              {app.name.toUpperCase()}
            </span>
          </div>
          {/* 极小装饰线，模拟应用界面缩略图 */}
          <span className="absolute bottom-4 left-5 h-1.5 w-20 rounded-full bg-white/60" aria-hidden="true" />
          <span className="absolute bottom-7 left-5 h-1.5 w-12 rounded-full bg-white/45" aria-hidden="true" />
          <span className="absolute right-5 top-5 h-2 w-2 rounded-full bg-white/70" aria-hidden="true" />
        </div>
        <span className="app-open-badge pill !px-2.5 !py-1 !text-[0.68rem]">
          打开 <ExternalLink className="h-3 w-3" />
        </span>
      </a>

      {/* 下半部：名称 + 定位 + 简介 + 标签 + 按钮 */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[1.12rem] font-extrabold text-[var(--ink)]">{app.name}</h3>
          <span className="text-[0.72rem] text-[var(--ink-muted)]">{app.tagline}</span>
        </div>
        <p className="mt-3 text-[0.85rem] leading-[1.8] text-[var(--ink-soft)]">{app.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {app.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#a9d3d8]/20 px-2.5 py-1 text-[0.68rem] font-semibold text-[var(--ink-soft)] dark:bg-sky-300/10"
            >
              # {tag}
            </span>
          ))}
        </div>
        <a
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          className="pill mt-5 w-fit"
        >
          打开应用 <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </PunchCard>
  );
}

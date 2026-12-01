import { Sparkles } from 'lucide-react';
import { profile } from '@/data/profile';
import { PunchCard } from './PunchCard';

/** Hero 介绍卡：站点名 + 状态小标签 + 一句自我介绍（验收项 3.1） */
export function HeroCard() {
  return (
    <PunchCard tape="apricot" tilt={-0.3} holes={4}>
      <div className="pointer-events-none absolute right-8 top-8 h-16 w-16 rounded-full bg-[#a9d3d8]/25 blur-xl" aria-hidden="true" />
      <div className="pointer-events-none absolute right-24 top-24 h-9 w-9 rounded-full bg-[#eed9b0]/30 blur-lg" aria-hidden="true" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-[0.68rem] font-bold tracking-[0.32em] text-[var(--ink-muted)]">
            WELCOME TO MY LITTLE CORNER
          </p>
          <h1 className="art-title text-3xl leading-tight sm:text-[2.6rem]">
            {profile.siteName}
            <span className="gold ml-2 text-2xl">✦</span>
          </h1>
        </div>
        <span className="pill bg-[#a9d3d8]/25 text-[var(--ink)]">
          <Sparkles className="h-3.5 w-3.5 text-[#e8a95c]" />
          Status: {profile.status}
        </span>
      </div>

      <p className="mt-6 max-w-3xl text-[0.98rem] leading-[1.9] text-[var(--ink-soft)] sm:text-[1.05rem]">
        {profile.intro}
      </p>
    </PunchCard>
  );
}

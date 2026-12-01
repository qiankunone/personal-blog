import { Github, Mail, Sparkles } from 'lucide-react';
import { profile } from '@/data/profile';
import { FadeIn } from '@/components/FadeIn';
import { PunchCard } from '@/components/PunchCard';
import { SectionHeading } from '@/components/SectionHeading';

/** About 页：个人介绍 + 联系方式 + 社交/仓库链接（验收项 3.5） */
export function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <FadeIn>
        <SectionHeading title="关于我" subtitle="ABOUT ME" icon={Sparkles} />
        <PunchCard tape="lilac" tilt={-0.3} holes={4}>
          <div className="space-y-5">
            {profile.about.map((paragraph, i) => (
              <p key={i} className="leading-[2] text-[var(--ink)]">{paragraph}</p>
            ))}
          </div>
        </PunchCard>
      </FadeIn>

      <FadeIn delay={100}>
        <div className="mt-12">
          <SectionHeading title="联系方式" subtitle="SAY HELLO" icon={Mail} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <PunchCard tape="mint" tilt={0.4} holes={2}>
              <p className="text-[0.72rem] font-bold tracking-[0.2em] text-[var(--ink-muted)]">EMAIL</p>
              <a
                href={`mailto:${profile.email}`}
                className="mt-3 flex items-center gap-2 break-all text-[1rem] font-bold text-[var(--ink)] hover:text-[#e8a95c]"
              >
                <Mail className="h-4 w-4 shrink-0" /> {profile.email}
              </a>
            </PunchCard>
            <PunchCard tape="sky" tilt={-0.5} holes={2}>
              <p className="text-[0.72rem] font-bold tracking-[0.2em] text-[var(--ink-muted)]">GITHUB</p>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center gap-2 text-[1rem] font-bold text-[var(--ink)] hover:text-[#e8a95c]"
              >
                <Github className="h-4 w-4 shrink-0" /> 我的代码仓库
              </a>
            </PunchCard>
          </div>
        </div>
      </FadeIn>
    </main>
  );
}

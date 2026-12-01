import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from 'lucide-react';
import { posts } from '@/data/posts';
import { FadeIn } from '@/components/FadeIn';
import { PunchCard } from '@/components/PunchCard';

interface PostDetailPageProps {
  id: string;
  onBack: () => void;
  onOpenPost: (id: string) => void;
}

function formatDate(date: string) {
  const [y, m, d] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1]} ${Number(d)}, ${y}`;
}

/** 文章详情页：正文按段落做成错落便签纸片（验收项 6） */
export function PostDetailPage({ id, onBack, onOpenPost }: PostDetailPageProps) {
  const index = posts.findIndex((p) => p.id === id);
  const post = posts[index];

  if (!post) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-lg text-[var(--ink-soft)]">这篇文章暂时找不到了。</p>
        <button type="button" onClick={onBack} className="pill mt-6">
          <ArrowLeft className="h-3.5 w-3.5" /> 返回首页
        </button>
      </main>
    );
  }

  const prev = index > 0 ? posts[index - 1] : undefined;
  const next = index < posts.length - 1 ? posts[index + 1] : undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <button type="button" onClick={onBack} className="pill mb-8">
        <ArrowLeft className="h-3.5 w-3.5" /> 返回文章列表
      </button>

      <FadeIn>
        <header className="mb-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-[0.75rem] font-semibold text-[var(--ink-muted)]">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" />
              <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>
            <span>Entry #{post.entry}</span>
            <span className="flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" /> {post.readTime}
            </span>
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-[#a9d3d8]/20 px-2 py-0.5 text-[0.68rem]">
                # {tag}
              </span>
            ))}
          </div>
          <h1 className="art-title text-[2rem] leading-tight sm:text-[2.6rem]">{post.title}</h1>
          <p className="mt-4 text-[1rem] leading-relaxed text-[var(--ink-soft)]">{post.excerpt}</p>
          <div className="section-rule mt-7" />
        </header>
      </FadeIn>

      <div className="space-y-7">
        {post.sections.map((section, i) =>
          section.kind === 'note' ? (
            <FadeIn key={i} delay={Math.min(i, 4) * 70}>
              <PunchCard
                tape={section.tape ?? 'slate'}
                tilt={section.tilt ?? 0}
                holes={3}
                className="note-sheet"
                tapeAngle={i % 2 === 0 ? -3 : 3}
              >
                <p className="whitespace-pre-wrap text-[var(--ink)]">{section.text}</p>
              </PunchCard>
            </FadeIn>
          ) : (
            <FadeIn key={i} delay={Math.min(i, 4) * 70}>
              <p className="px-3 leading-[2] text-[var(--ink-soft)]">{section.text}</p>
            </FadeIn>
          ),
        )}
      </div>

      {/* 上一篇 / 下一篇导航 */}
      <nav className="mt-14 grid grid-cols-1 gap-4 border-t border-[var(--divider)] pt-7 sm:grid-cols-2" aria-label="文章导航">
        {prev ? (
          <button
            type="button"
            onClick={() => onOpenPost(prev.id)}
            className="punch-card text-left !rounded-2xl px-5 py-4"
          >
            <span className="flex items-center gap-1 text-[0.7rem] font-bold text-[var(--ink-muted)]">
              <ArrowLeft className="h-3 w-3" /> 上一篇
            </span>
            <span className="mt-1.5 block text-[0.9rem] font-bold text-[var(--ink)]">{prev.title}</span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            onClick={() => onOpenPost(next.id)}
            className="punch-card text-right !rounded-2xl px-5 py-4"
          >
            <span className="flex items-center justify-end gap-1 text-[0.7rem] font-bold text-[var(--ink-muted)]">
              下一篇 <ArrowRight className="h-3 w-3" />
            </span>
            <span className="mt-1.5 block text-[0.9rem] font-bold text-[var(--ink)]">{next.title}</span>
          </button>
        )}
      </nav>
    </main>
  );
}

import { useMemo, useState } from 'react';
import { CalendarDays, LayoutGrid, Search, Sparkles } from 'lucide-react';
import { allTags, posts } from '@/data/posts';
import { apps } from '@/data/apps';
import { AppCard } from '@/components/AppCard';
import { FadeIn } from '@/components/FadeIn';
import { HeroCard } from '@/components/HeroCard';
import { PostCard } from '@/components/PostCard';
import { SectionHeading } from '@/components/SectionHeading';

interface HomePageProps {
  onOpenPost: (id: string) => void;
}

/** 从文章日期提取可选年份/月份（倒序），供时间筛选使用 */
function useTimeOptions() {
  return useMemo(() => {
    const years = Array.from(new Set(posts.map((p) => p.date.slice(0, 4)))).sort((a, b) => b.localeCompare(a));
    const months = Array.from(new Set(posts.map((p) => p.date.slice(0, 7)))).sort((a, b) => b.localeCompare(a));
    return { years, months };
  }, []);
}

/** 首页：Hero + 文章流（标签/时间筛选 + 搜索）+ AI 应用导航 */
export function HomePage({ onOpenPost }: HomePageProps) {
  const [activeTag, setActiveTag] = useState('全部');
  const [query, setQuery] = useState('');
  const [activeYear, setActiveYear] = useState('all');
  const [activeMonth, setActiveMonth] = useState('all');
  const { years, months } = useTimeOptions();

  const monthsForYear = useMemo(
    () => (activeYear === 'all' ? months : months.filter((m) => m.startsWith(activeYear))),
    [activeYear, months],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const tagOk = activeTag === '全部' || post.tags.includes(activeTag);
      const yearOk = activeYear === 'all' || post.date.startsWith(activeYear);
      const monthOk = activeMonth === 'all' || post.date.startsWith(activeMonth);
      const queryOk =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q));
      return tagOk && yearOk && monthOk && queryOk;
    });
  }, [activeTag, query, activeYear, activeMonth]);

  const resetFilters = () => {
    setActiveTag('全部');
    setQuery('');
    setActiveYear('all');
    setActiveMonth('all');
  };

  const hasFilter = activeTag !== '全部' || query !== '' || activeYear !== 'all' || activeMonth !== 'all';

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-9 sm:px-6 sm:pt-12">
      <FadeIn>
        <HeroCard />
      </FadeIn>

      {/* 最新文章 */}
      <section className="mt-14" aria-labelledby="latest-posts">
        <div id="latest-posts">
          <SectionHeading title="最新文章" subtitle="LATEST TRANSMISSIONS" icon={Sparkles} />
        </div>

        <FadeIn delay={80}>
          <div className="mb-7 flex flex-col gap-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" role="group" aria-label="标签筛选">
                {['全部', ...allTags].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(tag)}
                    className={`pill !py-1.5 !text-[0.72rem] ${activeTag === tag ? 'ring-2 ring-sky-300/80' : ''}`}
                    aria-pressed={activeTag === tag}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-2 backdrop-blur-md">
                  <CalendarDays className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  <select
                    value={activeYear}
                    onChange={(e) => {
                      setActiveYear(e.target.value);
                      setActiveMonth('all');
                    }}
                    aria-label="按年份筛选"
                    className="cursor-pointer bg-transparent text-[0.8rem] text-[var(--ink)] outline-none"
                  >
                    <option value="all">全部年份</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y} 年
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-1.5 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-3 py-2 backdrop-blur-md">
                  <select
                    value={activeMonth}
                    onChange={(e) => setActiveMonth(e.target.value)}
                    aria-label="按月份筛选"
                    className="cursor-pointer bg-transparent text-[0.8rem] text-[var(--ink)] outline-none"
                  >
                    <option value="all">全部月份</option>
                    {monthsForYear.map((m) => (
                      <option key={m} value={m}>
                        {Number(m.slice(5, 7))} 月
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] px-4 py-2 backdrop-blur-md">
                  <Search className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索文章…"
                    aria-label="搜索文章"
                    className="w-28 bg-transparent text-[0.8rem] text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] sm:w-40"
                  />
                </label>

                {hasFilter && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="pill !py-1.5 !text-[0.72rem]"
                    aria-label="清除所有筛选"
                  >
                    清除筛选
                  </button>
                )}
              </div>
            </div>
            <p className="text-[0.75rem] text-[var(--ink-muted)]">共 {filtered.length} 篇文章</p>
          </div>
        </FadeIn>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, i) => (
              <FadeIn key={post.id} delay={Math.min(i, 5) * 70}>
                <PostCard post={post} index={i} onOpen={onOpenPost} />
              </FadeIn>
            ))}
          </div>
        ) : (
          <div className="punch-card py-14 text-center text-[var(--ink-soft)]">
            没有找到匹配的文章，换个关键词或时间试试吧。
          </div>
        )}
      </section>

      {/* 我的 AI 应用 */}
      <section className="mt-16" aria-labelledby="my-apps">
        <div id="my-apps">
          <SectionHeading title="我的 AI 应用" subtitle="THINGS I BUILT" icon={LayoutGrid} />
        </div>
        <FadeIn delay={60}>
          <p className="mb-7 max-w-2xl text-[0.92rem] leading-[1.9] text-[var(--ink-soft)]">
            这些是我亲手做的小工具和小游戏。点开封面图就能在新窗口里直接用，希望它们也能帮你省下一点时间。
          </p>
        </FadeIn>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app, i) => (
            <FadeIn key={app.id} delay={i * 90}>
              <AppCard app={app} index={i} />
            </FadeIn>
          ))}
        </div>
      </section>
    </main>
  );
}

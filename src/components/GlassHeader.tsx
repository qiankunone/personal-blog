import { useState } from 'react';
import { BookOpenText, Home, Menu, Moon, Sparkles, Sun, UserRound, Wind, X } from 'lucide-react';
import { profile } from '@/data/profile';
import type { Route } from '@/hooks/use-hash-route';

interface GlassHeaderProps {
  route: Route;
  theme: 'dark' | 'light';
  motionOn: boolean;
  onToggleTheme: () => void;
  onToggleMotion: () => void;
  onNavigate: (path: string) => void;
}

/** 玻璃拟态标题栏：探出立绘 + 艺术字 + 胶囊导航（验收项 2） */
export function GlassHeader({
  route,
  theme,
  motionOn,
  onToggleTheme,
  onToggleMotion,
  onNavigate,
}: GlassHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (path: string) => {
    setMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="glass-bar sticky top-0 z-50">
      <div className="relative mx-auto flex min-h-[78px] max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* 探出立绘：直接使用附件四原图，CSS 羽化白底，压在玻璃栏上层 */}
        <img
          src="/assets/hero-character.jpg"
          alt=""
          aria-hidden="true"
          className="hero-character pointer-events-none absolute right-[9%] top-[-58px] z-20 hidden w-[330px] select-none lg:block xl:w-[380px]"
        />

        {/* 站点标识 */}
        <button
          type="button"
          onClick={() => go('/')}
          className="relative z-30 flex items-center gap-2.5 rounded-xl px-1 py-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
          aria-label="返回首页"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/60 shadow-sm ring-1 ring-white/60 dark:bg-white/10 dark:ring-white/15">
            <BookOpenText className="h-5 w-5 text-[#2b4e86] dark:text-sky-200" strokeWidth={2.2} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="art-title text-[1.35rem] sm:text-[1.6rem]">
              {profile.siteName.slice(0, 2)}
              <span className="gold">✦</span>
              {profile.siteName.slice(2)}
            </span>
            <span className="mt-1 text-[0.58rem] font-bold tracking-[0.34em] text-[var(--ink-muted)]">
              {profile.siteNameEn}
            </span>
          </span>
        </button>

        {/* 桌面导航 + 控制按钮 */}
        <nav className="relative z-30 hidden items-center gap-2 md:flex" aria-label="主导航">
          <button
            type="button"
            onClick={() => go('/')}
            className={`pill ${route.name === 'home' ? 'ring-2 ring-sky-300/70' : ''}`}
          >
            <Home className="h-3.5 w-3.5" /> 首页
          </button>
          <button
            type="button"
            onClick={() => go('/about')}
            className={`pill ${route.name === 'about' ? 'ring-2 ring-sky-300/70' : ''}`}
          >
            <UserRound className="h-3.5 w-3.5" /> 关于
          </button>
          <button
            type="button"
            onClick={onToggleMotion}
            className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink)] transition hover:scale-105"
            title={motionOn ? '关闭动效' : '开启动效'}
            aria-label={motionOn ? '关闭动效' : '开启动效'}
            aria-pressed={motionOn}
          >
            <Wind className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink)] transition hover:scale-105"
            title={theme === 'dark' ? '切换到白昼' : '切换到星空夜'}
            aria-label={theme === 'dark' ? '切换到白昼' : '切换到星空夜'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>

        {/* 移动端简洁导航 */}
        <div className="relative z-30 flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink)]"
            aria-label={theme === 'dark' ? '切换到白昼' : '切换到星空夜'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--ink)]"
            aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="glass-bar flex flex-col gap-2 border-t border-[var(--glass-border)] px-5 py-3 md:hidden"
          aria-label="移动端导航"
        >
          <button type="button" onClick={() => go('/')} className="pill w-fit">
            <Home className="h-3.5 w-3.5" /> 首页
          </button>
          <button type="button" onClick={() => go('/about')} className="pill w-fit">
            <UserRound className="h-3.5 w-3.5" /> 关于
          </button>
          <button type="button" onClick={onToggleMotion} className="pill w-fit">
            <Wind className="h-3.5 w-3.5" /> {motionOn ? '关闭动效' : '开启动效'}
          </button>
        </nav>
      )}

      <div className="section-rule" aria-hidden="true" />
      <Sparkles className="pointer-events-none absolute left-1/2 top-[-2px] hidden h-3 w-3 -translate-x-1/2 text-[#e8a95c] lg:block" />
    </header>
  );
}

import { FloatingBubbles, SkyBackdrop } from '@/components/Backdrop';
import { GlassHeader } from '@/components/GlassHeader';
import { AboutPage } from '@/pages/AboutPage';
import { HomePage } from '@/pages/HomePage';
import { PostDetailPage } from '@/pages/PostDetailPage';
import { useHashRoute } from '@/hooks/use-hash-route';
import { useSiteSettings } from '@/hooks/use-site-settings';

export default function App() {
  const { route, navigate } = useHashRoute();
  const { theme, motionOn, toggleTheme, toggleMotion } = useSiteSettings();

  const openPost = (id: string) => navigate(`/post/${id}`);

  return (
    <div className="relative min-h-screen">
      {/* 验收项 1、3：固定星空背景 + 正文上浮光斑 */}
      <SkyBackdrop />
      <FloatingBubbles />

      {/* 验收项 2：玻璃拟态标题栏 */}
      <GlassHeader
        route={route}
        theme={theme}
        motionOn={motionOn}
        onToggleTheme={toggleTheme}
        onToggleMotion={toggleMotion}
        onNavigate={navigate}
      />

      {route.name === 'home' && <HomePage onOpenPost={openPost} />}
      {route.name === 'post' && (
        <PostDetailPage id={route.id} onBack={() => navigate('/')} onOpenPost={openPost} />
      )}
      {route.name === 'about' && <AboutPage />}

      <footer className="relative z-10 pb-10 text-center text-[0.72rem] text-[var(--ink-muted)]">
        <span className="gold">✦</span> 星野手记 · 用代码和一点耐心做成
      </footer>
    </div>
  );
}

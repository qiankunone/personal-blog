import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'post'; id: string }
  | { name: 'about' };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('post/')) {
    return { name: 'post', id: decodeURIComponent(hash.slice(5)) };
  }
  if (hash === 'about') return { name: 'about' };
  return { name: 'home' };
}

/** 轻量 hash 路由：纯静态站无需服务端 rewrite，GitHub Pages 可直接用 */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(parseHash);

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((path: string) => {
    window.location.hash = path;
  }, []);

  return { route, navigate };
}

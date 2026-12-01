import { useCallback, useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

const THEME_KEY = 'starlit-theme';
const MOTION_KEY = 'starlit-motion';

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // localStorage 不可用时回退默认值
  }
  return 'dark'; // 默认星空夜（验收项 7）
}

function readMotion(): boolean {
  try {
    const saved = localStorage.getItem(MOTION_KEY);
    if (saved === 'on' || saved === 'off') return saved === 'on';
  } catch {
    // ignore
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** 主题 + 动效偏好：保存在本地，尊重系统的减弱动效设置 */
export function useSiteSettings() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [motionOn, setMotionOn] = useState<boolean>(readMotion);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', !motionOn);
    try {
      localStorage.setItem(MOTION_KEY, motionOn ? 'on' : 'off');
    } catch {
      // ignore
    }
  }, [motionOn]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleMotion = useCallback(() => {
    setMotionOn((prev) => !prev);
  }, []);

  return { theme, motionOn, toggleTheme, toggleMotion };
}

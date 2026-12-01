// 站点内容类型定义：文章与应用均由数据驱动，新增内容只需改 data/ 下的数组

export type TapeColor = 'mint' | 'lilac' | 'apricot' | 'slate' | 'sky';

/** 文章正文块：note = 便签纸片，paragraph = 普通段落 */
export interface PostSection {
  kind: 'note' | 'paragraph';
  text: string;
  tape?: TapeColor;
  /** 微旋转角度（度），用于便签错落排布 */
  tilt?: number;
}

export interface Post {
  id: string;
  entry: number;
  date: string;
  title: string;
  excerpt: string;
  tags: string[];
  readTime: string;
  sections: PostSection[];
}

export type AppIcon = 'gamepad' | 'library' | 'clapperboard' | 'sparkles';

export interface AiApp {
  id: string;
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  url: string;
  icon: AppIcon;
  /** 缩略图渐变配色（Tailwind class） */
  accent: string;
  tape: TapeColor;
}

export interface Profile {
  siteName: string;
  siteNameEn: string;
  intro: string;
  status: string;
  about: string[];
  email: string;
  github: string;
}

import type { Post } from '@/types';
import content from './content.json';

// 内容统一存放在 content.json，由本地管理后台读写；此处保留原有导出接口
export const posts: Post[] = content.posts as unknown as Post[];

/** 标签云：从文章数据自动提取，新增标签无需手改 */
export const allTags = Array.from(new Set(posts.flatMap((post) => post.tags)));

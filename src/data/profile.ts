import type { Profile } from '@/types';
import content from './content.json';

// 内容统一存放在 content.json，由本地管理后台读写；此处保留原有导出接口
export const profile: Profile = content.profile as unknown as Profile;

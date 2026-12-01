import type { AiApp } from '@/types';

// 「我的 AI 应用」导航数据：新增应用只需在这里追加一项
// url 为示例地址，替换成你自己的应用链接即可（外链统一新窗口打开）
export const apps: AiApp[] = [
  {
    id: 'mini-golf',
    name: '迷你高尔夫',
    tagline: '指尖上的一杆进洞',
    description:
      '一个可以直接在浏览器里玩的小游戏。关卡、物理碰撞和手感都调了很久，144 项测试通过后终于敢放出来。工作累了来两杆，刚刚好。',
    tags: ['网页游戏', '物理引擎', 'Canvas'],
    url: 'https://ficp.fun/s/uUehk8',
    icon: 'gamepad',
    accent: 'from-sky-200 via-cyan-100 to-blue-200',
    tape: 'mint',
  },
  {
    id: 'media-library',
    name: '媒体库',
    tagline: '把散落的素材收进一个书架',
    description:
      '支持视频、音频、图片上传与分类管理的个人媒体库，在线播放不用下载。按标签整理，找素材的时候再也不用翻聊天记录了。',
    tags: ['文件管理', '在线播放', '分类标签'],
    url: 'https://example.com/media-library',
    icon: 'library',
    accent: 'from-indigo-200 via-violet-100 to-sky-200',
    tape: 'lilac',
  },
  {
    id: 'video-editor',
    name: '网页视频剪辑',
    tagline: '打开浏览器就能剪片子',
    description:
      '不需要安装客户端的在线剪辑工具：多轨时间线、片段裁剪、转场与字幕，导出后直接分享。把复杂的剪辑流程压缩到几个直观的拖拽动作里。',
    tags: ['多轨剪辑', '时间线', '视频导出'],
    url: 'https://example.com/video-editor',
    icon: 'clapperboard',
    accent: 'from-amber-100 via-orange-100 to-rose-200',
    tape: 'apricot',
  },
];

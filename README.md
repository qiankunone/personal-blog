# 星野手记 · Starlit Notes

纯前端静态个人博客：星空渐变背景 + 玻璃拟态标题栏 + 打孔胶带便签卡片 + 「我的 AI 应用」导航专区。技术栈为 Vite + React 19 + TypeScript + Tailwind CSS。

**内容更新已升级为本地可视化管理后台**，不用再手改代码。

- 线上地址：https://zqg6bg.kicp.fun
- 资源 ID：`1795350446696168677`

## 一、本地运行

**最省事的方式：双击项目根目录的 `start-blog.bat`**（Windows）。它会在两个独立窗口里同时启动：

- 内容管理后台 → http://127.0.0.1:3001
- 博客前台预览 → http://127.0.0.1:5180

关掉哪个窗口，对应的服务就停；启动器窗口可以随手关。服务是**按需启动**的，关掉不影响线上博客，想编辑内容时再双击即可。

手动启动（任意平台）：

```bash
npm install
npm run dev      # 博客前台，默认 http://localhost:5173
npm run admin    # 内容管理后台，http://127.0.0.1:3001
```

两个服务可以同时开着，互不干扰。后台只监听 `127.0.0.1`，**不对外暴露**。

构建静态文件：

```bash
npm run build     # 产物在 dist/
npm run preview   # 本地预览构建产物
```

`dist/` 可直接部署到 GitHub Pages / Vercel / Netlify，无需后端。使用 hash 路由（`#/post/xxx`、`#/about`），不需要服务端 rewrite。

## 二、日常更新内容：用本地管理后台

启动后台：

```bash
npm run admin
```

浏览器打开 **http://127.0.0.1:3001** ，会看到四个标签页：

| 标签页 | 能做什么 |
|-------|---------|
| 📝 文章管理 | 关键字搜索、年份/月份/标签筛选；新增、编辑、删除文章 |
| 🧩 AI 应用 | 新增、编辑、删除应用卡，改名称/链接/图标/配色 |
| ⚙️ 站点信息 | 改站名、简介、状态签名、About 段落、邮箱、GitHub |
| 🚀 发布与备份 | 一键发布到公网、查看日志、手动备份、从备份恢复 |

### 1. 写新文章

点「＋ 新增文章」，填标题、日期、摘要、标签，正文在「正文」框里**一行一段**即可。保存后系统会自动把每段做成错落便签纸片（胶带颜色和角度自动分配），`id` 和编号也会自动生成，不用操心。

提示：文章列表按日期倒序显示，所以新文章写今天的日期自然排在最前面。

### 2. 筛选找文章

文章管理页顶部有四个筛选条件，可任意组合：

- **关键字**：搜标题、摘要、标签，也能搜正文里的文字；
- **年份 / 月份**：两级联动，选了年份后月份只显示该年已有的月份；
- **标签**：从已有文章自动汇总。

点「清除筛选」一键还原。前台博客首页也加了同样的年份/月份筛选 + 关键字搜索，访客也能按时间找文章。

### 3. 保存后发生了什么

每次点保存或删除：

1. 先把改前的 `content.json` 复制一份到 `admin/backups/`（文件名带时间戳，保留最近 20 份）；
2. 再原子写入新的 `content.json`（先写临时文件再替换，不会出现半截文件）；
3. 后台会给写入内容做校验（日期格式、必填字段、id 重复等），不合法直接拒绝，不会写坏数据。

如果 `npm run dev` 开着，博客页面会自动刷新，立刻能看到改动。

### 4. 发布到公网

后台右上角或「发布与备份」页都有「发布到公网」按钮，点一下会依次执行：

1. `npm run build`（重新构建 `dist/`）；
2. 把 `dist/` 打包成 `dist-site.zip`（花生壳的 `update` 只接受 `.zip` 等文件，不能直接传目录，入口 `index.html` 位于压缩包根目录）；
3. `hsk-cli file-hosting update ./dist-site.zip --resource-id ...`（带上已固定的资源 ID 更新线上版本，原链接不变）；
4. 页面实时显示日志和进度，完成后给出线上地址。

发布命令写死在服务端，前端不接受任何命令参数；发布端点所需的 `NO_PROXY` 修复也已内置，不用手动加环境变量。

**注意**：保存内容只影响本地；要更新线上，必须再点一次「发布到公网」。

### 5. 改错了怎么办

「发布与备份」页的历史备份列表里，点对应备份的「恢复」即可。恢复前会再自动备份一次当前内容，所以可以来回切换，不会真丢数据。

## 三、进阶：直接改数据文件（可选）

所有内容统一存放在 **`src/data/content.json`**。三个 TS 文件 `posts.ts` / `apps.ts` / `profile.ts` 只是把它读出来并保持原有导出接口，改 JSON 即可，不用动组件代码。

```jsonc
{
  "posts": [
    { "id": "唯一英文标识", "entry": 31, "date": "2026-11-23",
      "title": "标题", "excerpt": "摘要", "tags": ["随笔"], "readTime": "3 分钟",
      "sections": [ { "kind": "note", "text": "正文一段", "tape": "mint", "tilt": -0.8 } ] }
  ],
  "apps": [ /* 名称 / 链接 / 图标 / 渐变色等 */ ],
  "profile": { /* 站名 / 简介 / About 段落 / 邮箱 / GitHub */ }
}
```

要点：

- `date` 必须是 `YYYY-MM-DD`；`id` 不能重复。
- `tape` 可选 5 色：`mint`（雾青）/ `lilac`（淡紫）/ `apricot`（暖杏）/ `slate`（浅灰蓝）/ `sky`（薄荷）。
- `sections.kind`：`note` 是便签纸片（推荐），`paragraph` 是普通段落。
- 改完存盘，若 `npm run dev` 开着会自动刷新；线上仍需重新构建发布。

## 四、换图片和配色

- **背景图**：替换 `public/assets/starry-sky.jpg`（同名覆盖即可）。样式在 `.sky-layer`。
- **探出立绘**：替换 `public/assets/hero-character.jpg`。原图是白底 JPG 也能直接用，CSS 蒙版会羽化边缘；若换成透明底 PNG，可把 `.hero-character` 里的 `mask-image` 两行删掉，边缘更锐利。
- **配色**：`src/index.css` 顶部的 CSS 变量控制全局（`--ink` 主色、`--card-bg` 卡片底、`--glass-bg` 玻璃栏，`.dark` 块管夜间）。
- **动效开关**：标题栏的「风」图标按钮可一键关闭动效，系统开了「减弱动效」也会自动生效。
- 附件二、三（参考截图）存在 `public/assets/` 仅作对照，网站没有引用，可忽略。

## 五、目录结构

```
src/
├── data/
│   ├── content.json    # 所有内容（后台读写的唯一数据源）
│   ├── posts.ts        # 从 content.json 读取文章 + 提取标签云
│   ├── apps.ts         # 从 content.json 读取应用
│   └── profile.ts      # 从 content.json 读取站点信息
├── components/         # Backdrop / GlassHeader / PunchCard / HeroCard / PostCard / AppCard / FadeIn ...
├── pages/              # HomePage（筛选/搜索）/ PostDetailPage / AboutPage
├── hooks/              # useHashRoute / use-site-settings
├── types/index.ts
└── index.css           # 全部视觉样式与主题变量
public/assets/          # 素材图
admin/
├── server.mjs          # 本地后台服务（零第三方依赖，仅监听 127.0.0.1）
├── public/             # 后台界面（原生 HTML/CSS/JS，无需构建）
│   ├── index.html
│   ├── style.css
│   └── app.js
└── backups/            # 自动备份（保留最近 20 份）
```

## 六、验收实现位置

1. 星空渐变固定背景 → `src/components/Backdrop.tsx` + `.sky-layer`
2. 玻璃标题栏 + 探出立绘 → `src/components/GlassHeader.tsx` + `.glass-bar` / `.hero-character`
3. 上浮光斑 + 关闭选项 → `src/components/Backdrop.tsx` + `.bubble` / `.motion-off`
4. 打孔胶带便签卡 → `src/components/PunchCard.tsx` + `.punch-hole` / `.tape`
5. 应用缩略图新窗口打开 → `src/components/AppCard.tsx`
6. 详情页便签段落 → `src/pages/PostDetailPage.tsx`
7. 数据驱动 + 主题切换 → `src/data/` + `src/hooks/use-site-settings.ts`
8. 本地管理后台 + 筛选 + 一键发布 → `admin/` + `src/pages/HomePage.tsx`

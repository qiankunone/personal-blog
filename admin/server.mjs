/**
 * 星野手记 · 本地内容管理后台
 * 零第三方依赖，仅监听 127.0.0.1，不对外暴露。
 *
 * 启动：npm run admin
 * 然后浏览器打开 http://127.0.0.1:3001
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const CONTENT_FILE = path.join(PROJECT_ROOT, 'src', 'data', 'content.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const BACKUP_DIR = path.join(__dirname, 'backups');
const PORT = Number(process.env.ADMIN_PORT || 3001);
const HOST = '127.0.0.1';

// 发布目标：写死在服务端，前端无法传入任何命令参数
const RESOURCE_ID = '1795350446696168677';
const PUBLIC_URL = 'https://zqg6bg.kicp.fun';

// ---------- 工具函数 ----------

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readJson(res) {
  return new Promise((resolve, reject) => {
    let raw = '';
    res.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 4 * 1024 * 1024) {
        reject(new Error('请求体过大（上限 4MB）'));
        res.destroy();
      }
    });
    res.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch (e) {
        reject(new Error('JSON 解析失败：' + e.message));
      }
    });
    res.on('error', reject);
  });
}

function readContent() {
  return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
}

function validateContent(data) {
  if (!data || typeof data !== 'object') return '内容根节点必须是对象';
  if (!Array.isArray(data.posts)) return 'posts 必须是数组';
  if (!Array.isArray(data.apps)) return 'apps 必须是数组';
  if (!data.profile || typeof data.profile !== 'object') return 'profile 必须是对象';

  const tapeSet = new Set(['mint', 'lilac', 'apricot', 'slate', 'sky']);
  const postIds = new Set();
  for (const p of data.posts) {
    if (!p.id || typeof p.id !== 'string') return '文章缺少 id';
    if (postIds.has(p.id)) return `文章 id 重复：${p.id}`;
    postIds.add(p.id);
    if (!p.title || typeof p.title !== 'string') return `文章 ${p.id} 缺少标题`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) return `文章「${p.title}」日期格式须为 YYYY-MM-DD`;
    if (!Array.isArray(p.tags)) return `文章「${p.title}」的 tags 必须是数组`;
    if (!Array.isArray(p.sections)) return `文章「${p.title}」的 sections 必须是数组`;
    for (const s of p.sections) {
      if (!s.text || typeof s.text !== 'string') return `文章「${p.title}」存在空正文段`;
      if (s.tape && !tapeSet.has(s.tape)) return `文章「${p.title}」胶带颜色非法：${s.tape}`;
    }
  }

  const appIds = new Set();
  for (const a of data.apps) {
    if (!a.id || typeof a.id !== 'string') return '应用缺少 id';
    if (appIds.has(a.id)) return `应用 id 重复：${a.id}`;
    appIds.add(a.id);
    if (!a.name || typeof a.name !== 'string') return `应用 ${a.id} 缺少名称`;
    if (!Array.isArray(a.tags)) return `应用「${a.name}」的 tags 必须是数组`;
    if (a.tape && !tapeSet.has(a.tape)) return `应用「${a.name}」胶带颜色非法：${a.tape}`;
  }

  for (const key of ['siteName', 'siteNameEn', 'intro', 'status', 'email', 'github']) {
    if (typeof data.profile[key] !== 'string') return `站点信息缺少 ${key}`;
  }
  if (!Array.isArray(data.profile.about)) return '站点信息 about 必须是数组';
  return null;
}

function writeContent(data) {
  // 原子写：先写临时文件，成功后再替换，避免半截文件
  const tmp = CONTENT_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, CONTENT_FILE);
}

function backupContent(label = 'manual') {
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const now = new Date();
  const stamp = now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0') + '-' +
    String(now.getHours()).padStart(2, '0') +
    String(now.getMinutes()).padStart(2, '0') +
    String(now.getSeconds()).padStart(2, '0') + '-' + String(now.getMilliseconds()).padStart(3, '0');
  const file = path.join(BACKUP_DIR, `content-${stamp}-${label}.json`);
  fs.copyFileSync(CONTENT_FILE, file);
  // 只保留最近 20 份
  const files = fs.readdirSync(BACKUP_DIR).filter((f) => f.endsWith('.json')).sort();
  while (files.length > 20) {
    fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
  }
  return path.basename(file);
}

function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs.readdirSync(BACKUP_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse()
    .map((f) => {
      const stat = fs.statSync(path.join(BACKUP_DIR, f));
      return { name: f, size: stat.size, mtime: stat.mtime.toISOString() };
    });
}

// ---------- 发布任务 ----------

let publishState = { running: false, phase: '', log: [], ok: null, message: '' };

function appendLog(line) {
  const text = line.toString().replace(/\r/g, '');
  text.split('\n').forEach((l) => {
    if (!l.trim()) return;
    publishState.log.push(l.length > 400 ? l.slice(0, 400) + '…' : l);
  });
  if (publishState.log.length > 300) publishState.log = publishState.log.slice(-300);
}

function runCommand(label, command) {
  return new Promise((resolve, reject) => {
    appendLog(`\n$ ${label}`);
    const env = {
      ...process.env,
      // 花生壳发布端点必须走本机代理，同时放行本地回环，此前的 502 靠它解决
      NO_PROXY: '127.0.0.1,localhost,::1',
      no_proxy: '127.0.0.1,localhost,::1',
    };
    const child = spawn(command, { cwd: PROJECT_ROOT, env, shell: true });
    child.stdout.on('data', appendLog);
    child.stderr.on('data', appendLog);
    child.on('error', (err) => reject(new Error(`${label} 启动失败：${err.message}`)));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label} 退出码 ${code}`));
    });
  });
}

/** 把 dist 打包成 zip：file-hosting update 只接受 .zip 等文件，不直接收目录 */
function packDist() {
  appendLog('\n$ 打包 dist → dist-site.zip');
  const zipName = 'dist-site.zip';
  const zipPath = path.join(PROJECT_ROOT, zipName);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  // Windows 用内置 PowerShell，其他平台用 zip 命令，均不引入第三方依赖
  const isWin = process.platform === 'win32';
  const result = isWin
    ? spawnSync('powershell.exe', [
        '-NoProfile', '-NonInteractive', '-Command',
        `Compress-Archive -Path 'dist/*' -DestinationPath '${zipName}' -Force`,
      ], { cwd: PROJECT_ROOT, encoding: 'utf8' })
    : spawnSync('zip', ['-qr', zipName, 'dist'], { cwd: PROJECT_ROOT, encoding: 'utf8' });

  if (result.status !== 0) {
    throw new Error('打包 zip 失败：' + String(result.stderr || result.error || result.stdout || '').slice(0, 300));
  }
  if (!fs.existsSync(zipPath)) throw new Error('打包后未找到 dist-site.zip');
  appendLog(`打包完成：${(fs.statSync(zipPath).size / 1024 / 1024).toFixed(2)} MB`);
}

async function startPublish() {
  if (publishState.running) return;
  publishState = { running: true, phase: '构建中', log: [], ok: null, message: '' };
  try {
    backupContent('before-publish');
    await runCommand('npm run build', 'npm run build');
    publishState.phase = '打包中';
    packDist();
    publishState.phase = '上传中';
    await runCommand(
      'hsk-cli file-hosting update',
      `hsk-cli file-hosting update ./dist-site.zip --resource-id ${RESOURCE_ID} --yes --format json`,
    );
    publishState.ok = true;
    publishState.phase = '完成';
    publishState.message = `已更新：${PUBLIC_URL}`;
    appendLog(`\n发布完成：${PUBLIC_URL}`);
  } catch (err) {
    publishState.ok = false;
    publishState.phase = '失败';
    publishState.message = err.message;
    appendLog(`\n发布失败：${err.message}`);
  } finally {
    publishState.running = false;
  }
}

// ---------- HTTP 服务 ----------

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.join(PUBLIC_DIR, path.normalize(rel).replace(/^([/\\]|\.\.([/\\]|$))+/, ''));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    send(res, 403, { error: '禁止访问' });
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      send(res, 404, { error: '文件不存在：' + pathname });
      return;
    }
    send(res, 200, data, MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/content') {
      send(res, 200, readContent());
      return;
    }

    if (req.method === 'PUT' && pathname === '/api/content') {
      const data = await readJson(req);
      const error = validateContent(data);
      if (error) {
        send(res, 400, { error });
        return;
      }
      const backup = backupContent('auto');
      writeContent(data);
      send(res, 200, { ok: true, backup, message: '已保存，博客页面会自动刷新' });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/config') {
      send(res, 200, { resourceId: RESOURCE_ID, publicUrl: PUBLIC_URL });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/publish') {
      if (publishState.running) {
        send(res, 409, { error: '已有发布任务在进行中' });
        return;
      }
      startPublish();
      send(res, 200, { started: true });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/publish-status') {
      send(res, 200, publishState);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/backups') {
      send(res, 200, listBackups());
      return;
    }

    if (req.method === 'POST' && pathname === '/api/backup') {
      const name = backupContent('manual');
      send(res, 200, { ok: true, name });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/restore') {
      const { name } = await readJson(req);
      if (!name || !/^content-[\d-]+-([\w-]+)\.json$/.test(name)) {
        send(res, 400, { error: '备份文件名非法' });
        return;
      }
      const file = path.join(BACKUP_DIR, name);
      if (!fs.existsSync(file)) {
        send(res, 404, { error: '备份文件不存在' });
        return;
      }
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      const error = validateContent(data);
      if (error) {
        send(res, 400, { error: '备份内容校验失败：' + error });
        return;
      }
      backupContent('before-restore');
      writeContent(data);
      send(res, 200, { ok: true, message: `已从 ${name} 恢复` });
      return;
    }

    if (req.method === 'GET') {
      serveStatic(req, res, pathname);
      return;
    }

    send(res, 405, { error: '不支持的请求方法' });
  } catch (err) {
    send(res, 500, { error: err.message || '服务器内部错误' });
  }
});

server.listen(PORT, HOST, () => {
  console.log('\n  星野手记 · 本地内容管理后台');
  console.log(`  ▶ 打开 http://${HOST}:${PORT}`);
  console.log('  ▶ 按 Ctrl+C 停止\n');
});

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type DefaultTheme } from 'vitepress'

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const NOTES_DIR = path.join(ROOT_DIR, 'notes')
const LOCAL_VIDEOS_DIR = path.join(ROOT_DIR, 'videos', 'out')
const DEMOS_DIR = path.join(ROOT_DIR, 'demos')

function extractTitle(filePath: string, fallback: string): string {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const fmShort = raw.match(/^shortTitle:\s*(.+)$/m)
  if (fmShort) return fmShort[1].trim().replace(/^['"]|['"]$/g, '')
  const match = raw.match(/^#\s+(.+)$/m)
  if (!match) return fallback
  const full = match[1].trim()
  const colonIdx = full.indexOf('：')
  return colonIdx > 0 && full.length > 22 ? full.slice(0, colonIdx) : full
}

function scanNotesSidebar(): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(NOTES_DIR)) return []
  return fs
    .readdirSync(NOTES_DIR)
    .filter((name) => name.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((name) => {
      const slug = name.replace(/\.md$/, '')
      const title = extractTitle(path.join(NOTES_DIR, name), slug)
      return { text: title, link: `/notes/${slug}` }
    })
}

function scanDemosSidebar(): DefaultTheme.SidebarItem[] {
  if (!fs.existsSync(DEMOS_DIR)) return []
  return fs
    .readdirSync(DEMOS_DIR)
    .filter((name) => name.endsWith('.html'))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((name) => ({
      text: name.replace(/\.html$/, ''),
      link: `/local-demos/${name}`,
      target: '_blank',
    }))
}

function localAssetsPlugin() {
  const BASE_PREFIX = '/ai-learning-vault'
  const serveRangeFile = (req: any, res: any, filePath: string, contentType: string) => {
    const stat = fs.statSync(filePath)
    const range = req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType,
      })
      fs.createReadStream(filePath, { start, end }).pipe(res)
    } else {
      res.writeHead(200, {
        'Accept-Ranges': 'bytes',
        'Content-Length': stat.size,
        'Content-Type': contentType,
      })
      fs.createReadStream(filePath).pipe(res)
    }
  }

  return {
    name: 'vault-local-assets',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        let urlPath = (req.url || '').split('?')[0]
        if (urlPath.startsWith(BASE_PREFIX + '/')) {
          urlPath = urlPath.slice(BASE_PREFIX.length)
        }
        if (urlPath.startsWith('/local-videos/')) {
          const rel = decodeURIComponent(urlPath.slice('/local-videos/'.length))
          const target = path.resolve(LOCAL_VIDEOS_DIR, rel)
          if (target.startsWith(LOCAL_VIDEOS_DIR + path.sep) && fs.existsSync(target) && fs.statSync(target).isFile()) {
            const mime = target.endsWith('.mp4') ? 'video/mp4' : 'application/octet-stream'
            return serveRangeFile(req, res, target, mime)
          }
        }
        if (urlPath.startsWith('/local-demos/')) {
          const rel = decodeURIComponent(urlPath.slice('/local-demos/'.length))
          const target = path.resolve(DEMOS_DIR, rel)
          if (target.startsWith(DEMOS_DIR + path.sep) && fs.existsSync(target) && fs.statSync(target).isFile()) {
            return serveRangeFile(req, res, target, 'text/html; charset=utf-8')
          }
        }
        next()
      })
    },
  }
}

const demoItems = scanDemosSidebar()

export default defineConfig({
  base: '/ai-learning-vault/',
  lang: 'zh-CN',
  title: 'Vault',
  titleTemplate: ':title · AI Learning Vault',
  description: 'AI 辅助共建的个人 Agent 底层原理 12 阶系统研习笔记',
  cleanUrls: true,
  srcExclude: ['README.md', 'videos/**'],
  ignoreDeadLinks: [/^\/local-videos\//, /^\/local-demos\//],
  markdown: {
    theme: {
      light: 'vitesse-light',
      dark: 'vitesse-dark',
    },
  },
  themeConfig: {
    siteTitle: 'Vault',
    nav: [
      { text: '研习室首页', link: '/' },
      { text: '第 1 阶 · 推理与缓存', link: '/notes/01-llm-inference-kv-cache' },
      { text: 'CPU 与 GPU（含视频）', link: '/notes/01b-cpu-vs-gpu-hardware' },
      { text: '第 2 阶 · Tool Calling', link: '/notes/02-tool-calling-agent-loop' },
    ],
    sidebar: {
      '/notes/': [
        {
          text: 'Agent 底层原理路线',
          items: scanNotesSidebar(),
        },
        ...(demoItems.length > 0
          ? [{ text: '可交互原理实验室', items: demoItems }]
          : []),
      ],
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索笔记', buttonAriaLabel: '搜索笔记' },
          modal: {
            noResultsText: '没有找到匹配内容',
            resetButtonTitle: '清除搜索条件',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
          },
        },
      },
    },
    docFooter: {
      prev: '上一阶',
      next: '下一阶',
    },
    lastUpdated: {
      text: '更新于',
    },
  },
  vite: {
    plugins: [localAssetsPlugin()],
  },
})

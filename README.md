# AI Learning Vault · Agent 底层原理研习室

AI 辅助共建的个人 **Agent 底层原理 12 阶系统研习笔记**。用零门槛的生活推演打通底层物理因果，并关联真实多 Agent 工程实践（笔记 / 交互实验室 / Drawcast 白板脚本）。

- **在线阅读（GitHub Pages）**：`https://mzhujihui.github.io/ai-learning-vault/`
- **技术栈**：VitePress 2.0（Vite 8 + Rolldown）、暖纸/暗房双色高定主题、12 阶研习星图、专注禅读模式（快捷键 `Z`）、自测检验卡片与零维护成本的划词英语朗读/音标释义浮卡。

## 目录结构

| 目录 | 存放内容 | 是否入 Git |
| --- | --- | --- |
| `notes/` | 按阶次整理的底层原理笔记与补课讲义（Markdown） | ✅ 是 |
| `demos/` | 零构建、浏览器直开的可交互原理实验室（HTML） | ✅ 是 |
| `videos/` | Drawcast 白板脚本源码（`.drawcast.json`）与台词分镜 | ✅ 是 |
| `videos/out/` | 本地渲染输出的 1080p MP4 成片（已 `.gitignore`） | ❌ 否（防仓库膨胀） |

## 本地启动与构建

```bash
npm install      # 首次拉取依赖（需 Node.js ≥ 22）
npm run dev      # 启动本地知识站（支持本地全文搜索、自动侧边栏与本地 MP4 流式播放）
npm run build    # 构建静态站点校验
```

新增笔记放入 `notes/` 即可自动收录到左侧目录，无需手改路由。

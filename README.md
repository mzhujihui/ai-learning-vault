# AI Learning Vault（个人私密学习档案馆）

面向长期沉淀与未来 **Agent 相关核心岗位** 的私密全量学习仓。记录从底层原理补课到 12 阶 Agent 系统底层脉络的完整笔记、可交互 HTML 实验室与 Drawcast 白板动画脚本。

> **分级策略**：本仓库保持**私有**，安心存放原始讲义、基础补课、问答纠偏与实验草稿；真正打磨成型的深度工程复盘与精品互动习作，再脱敏同步至公开个人主页 `mzhujihui.github.io`。

## 目录结构

| 目录 | 存放内容 | 是否入 Git |
| --- | --- | --- |
| `notes/` | 按阶次整理的底层原理笔记与补课讲义（Markdown） | ✅ 是 |
| `demos/` | 零构建、浏览器直开的可交互原理实验室（HTML） | ✅ 是 |
| `videos/` | Drawcast 白板脚本源码（`.drawcast.json`）与台词分镜 | ✅ 是 |
| `videos/out/` | 渲染输出的 1080p MP4 视频与音频成品（已 `.gitignore`） | ❌ 否（防仓库膨胀） |

## 快速浏览（VitePress 2.0 · Vite 8 + Rolldown）

```bash
npm install      # 首次拉取依赖
npm run dev      # 启动本地知识站 http://localhost:5173（支持本地全文搜索、自动侧边栏与本地 MP4 流式播放）
npm run build    # 构建静态站点校验
```

新增笔记放入 `notes/` 即可自动收录到左侧目录，无需手改路由。

## 已归档路线进度

- `notes/00-calm-theorem.md` — 热身：CALM 定理（Consistency As Logical Monotonicity，一致性即逻辑单调性）
- `notes/01-llm-inference-kv-cache.md` — 第 1 阶：大模型推理物理真相（Prefill / Decode、KV Cache 与 Prefix Caching）
- `notes/01b-cpu-vs-gpu-hardware.md` — 第 1 阶前置补课：CPU 与 GPU 底层硬件直觉（显存、带宽与大模型推理）
- `notes/02-tool-calling-agent-loop.md` — 第 2 阶：Tool Calling（工具调用）与 Agent Loop（智能体执行循环）
- `videos/01b-cpu-vs-gpu.drawcast.json` — 白板视频脚本：《彻底想透 CPU 与 GPU：为什么大模型偏偏离不开显卡？》

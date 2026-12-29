<script setup lang="ts">
import { ref, computed } from 'vue'
import { withBase } from 'vitepress'

interface RoadmapItem {
  code: string
  group: string
  title: string
  subtitle: string
  question: string
  status: 'done' | 'upcoming'
  link?: string
  hasVideo?: boolean
  badge?: string
  readMin?: number
}

const roadmap: RoadmapItem[] = [
  {
    code: '00',
    group: '热身地基',
    title: 'CALM 定理：为什么有的并发天生免锁？',
    subtitle: 'Consistency As Logical Monotonicity · 逻辑单调性',
    question: '从高铁订奶茶 vs 抢会议室，三秒看穿哪些分布式/多 Agent 逻辑躲不掉锁。',
    status: 'done',
    link: '/notes/00-calm-theorem',
    badge: '热身',
    readMin: 5,
  },
  {
    code: '01',
    group: 'A · 推理与硬件地基',
    title: '大模型推理物理真相与 KV Cache',
    subtitle: 'Prefill / Decode · Key-Value Cache · Prefix Caching',
    question: '为什么 Agent 跑 100 轮会按平方级烧钱？改一行系统提示词为何击穿全部缓存？',
    status: 'done',
    link: '/notes/01-llm-inference-kv-cache',
    badge: '第 1 阶',
    readMin: 7,
  },
  {
    code: '01B',
    group: 'A · 推理与硬件地基',
    title: '彻底想透 CPU 与 GPU：大模型为何离不开显卡？',
    subtitle: 'RAM / VRAM / PCIe / HBM 超级传送带 · 量化与批处理',
    question: '8 位博士生 vs 上万流水线小学生；为什么上万核心 90% 时间都在集体发呆等搬书？',
    status: 'done',
    link: '/notes/01b-cpu-vs-gpu-hardware',
    hasVideo: true,
    badge: '硬件补课 · 含视频',
    readMin: 8,
  },
  {
    code: '02',
    group: 'B · 执行循环与协议',
    title: 'Agent 怎么“长出手脚”：Tool Calling 与执行循环',
    subtitle: 'Tool Calling · Agent Loop · Schema 注入与工具膨胀',
    question: '不能直接操作系统的模型如何真正调函数、跑命令？为什么挂太多工具反而让它变傻？',
    status: 'done',
    link: '/notes/02-tool-calling-agent-loop',
    badge: '第 2 阶',
    readMin: 9,
  },
  {
    code: '03',
    group: 'A · 推理与硬件地基',
    title: '怎么保证输出不乱套：解码采样与受限解码',
    subtitle: 'Temperature / Top-P · Constrained Decoding · 有限状态机',
    question: '结构化输出底层如何锁死 100% 合法 JSON？为什么强锁格式有时会让模型变笨？',
    status: 'done',
    link: '/notes/03-decoding-and-constrained-outputs',
    badge: '第 3 阶',
    readMin: 8,
  },
  {
    code: '04',
    group: 'A · 推理与硬件地基',
    title: '为什么聊久了会失忆跑偏：上下文腐烂与上下文工程',
    subtitle: 'Context Rot · Lost in the Middle · 压缩 / 卸载 / 子 Agent 隔离',
    question: '明明没超窗口上限，模型为何开始漏指令？不同上下文治理手段各治什么病？',
    status: 'done',
    link: '/notes/04-context-rot-and-engineering',
    badge: '第 4 阶',
    readMin: 9,
  },
  {
    code: '05',
    group: 'B · 执行循环与协议',
    title: '从玩具脚本到生产系统：编排范式与持久化执行',
    subtitle: 'ReAct · Plan-and-Execute · 状态机图 · Durable Execution',
    question: '长任务跑到第 40 步断网或等人工审批 3 天，底层如何做到断点无痛续跑？',
    status: 'done',
    link: '/notes/05-orchestration-and-durable-execution',
    badge: '第 5 阶',
    readMin: 9,
  },
  {
    code: '06',
    group: 'B · 执行循环与协议',
    title: '工具生态协议层：MCP 真实架构与工程取舍',
    subtitle: 'Model Context Protocol vs CLI / OpenAPI 封装',
    question: '什么时候该接 MCP，什么时候直接写 CLI 更好？如何防上下文爆炸与越权？',
    status: 'done',
    link: '/notes/06-mcp-architecture-and-tradeoffs',
    badge: '第 6 阶',
    readMin: 8,
  },
  {
    code: '07',
    group: 'C · 记忆与检索底座',
    title: '海量外部资料怎么查准：RAG 与混合检索底座',
    subtitle: 'Embedding · ANN / HNSW · BM25 稀疏检索 · Rerank 精排',
    question: '为什么纯向量检索经常找偏？混合检索 + 精排如何协同兜底？',
    status: 'done',
    link: '/notes/07-rag-and-hybrid-retrieval',
    badge: '第 7 阶',
    readMin: 10,
  },
  {
    code: '08',
    group: 'C · 记忆与检索底座',
    title: '如何越用越懂你：Agent 长期记忆分层与防污染',
    subtitle: '工作 / 情景 / 语义 / 程序性记忆 · 冲突消解与遗忘机制',
    question: '记忆越攒越乱、幻觉自我强化怎么防？生产级记忆什么时候该写、什么时候该忘？',
    status: 'done',
    link: '/notes/08-agent-memory-architecture',
    badge: '第 8 阶',
    readMin: 9,
  },
  {
    code: '09',
    group: 'D · 评测、成本与安全',
    title: '高阶岗位分水岭：Agent 评测体系（Evals）',
    subtitle: 'Trajectory Evaluation · Pass@k vs Pass^k · LLM-as-a-Judge',
    question: '输出不固定没法写死单测，工业界怎么量化 Agent 的连续稳定性与回归风险？',
    status: 'done',
    link: '/notes/09-agent-evals-and-reliability',
    badge: '第 9 阶',
    readMin: 10,
  },
  {
    code: '10',
    group: 'D · 评测、成本与安全',
    title: '成本与延迟的硬账本：TTFT / TPOT 与多级路由',
    subtitle: 'Time To First Token · Time Per Output Token · 缓存与分层路由',
    question: '把底层推理算力账与本机 Token 审计完全对齐，设计最省钱的路由策略。',
    status: 'done',
    link: '/notes/10-latency-cost-and-routing',
    badge: '第 10 阶',
    readMin: 9,
  },
  {
    code: '11',
    group: 'D · 评测、成本与安全',
    title: '运行时安全边界：提示词注入攻防与微虚拟机沙箱',
    subtitle: 'Prompt Injection · 最小权限隔离 · Container / MicroVM',
    question: '为什么系统提示词拦不住注入攻击？生产级 Agent 靠哪几道物理防线保命？',
    status: 'done',
    link: '/notes/11-security-injection-and-sandbox',
    badge: '第 11 阶',
    readMin: 9,
  },
  {
    code: '12',
    group: 'E · 后训练与推理模型',
    title: '懂模型为什么听话或死拧：后训练与测试时计算',
    subtitle: 'SFT · RLHF · RLVR · Test-Time Compute 推理思考链',
    question: '推理模型的思考链是怎么训出来的？写 Prompt 与设计工具如何顺毛撸？',
    status: 'done',
    link: '/notes/12-post-training-and-test-time-compute',
    badge: '第 12 阶',
    readMin: 10,
  },
]

const filter = ref<'all' | 'done' | 'upcoming' | 'video'>('all')

const mainStepsDone = computed(() =>
  roadmap.filter((r) => /^\d{2}$/.test(r.code) && r.code !== '00' && r.status === 'done').length
)
const totalArchived = computed(() => roadmap.filter((r) => r.status === 'done').length)
const totalVideos = computed(() => roadmap.filter((r) => r.hasVideo).length)
const progressPercent = computed(() => Math.round((mainStepsDone.value / 12) * 100))

const filteredItems = computed(() => {
  if (filter.value === 'done') return roadmap.filter((r) => r.status === 'done')
  if (filter.value === 'upcoming') return roadmap.filter((r) => r.status === 'upcoming')
  if (filter.value === 'video') return roadmap.filter((r) => r.hasVideo)
  return roadmap
})
</script>

<template>
  <div class="vh-shell">
    <!-- 顶层编辑部抬头 + 进度仪 -->
    <header class="vh-mast">
      <div class="vh-mast-left">
        <p class="vh-eyebrow">STUDY NOTES · AI-ASSISTED AGENT FUNDAMENTALS</p>
        <h1 class="vh-title">Agent 底层原理研习室<span class="vh-dot">.</span></h1>
        <p class="vh-lead">
          AI 辅助共建的 12 阶个人研习笔记——用生活推演打通底层物理因果，再焊回真实多 Agent 工程实战。
        </p>
      </div>

      <aside class="vh-meter" aria-label="学习进度">
        <div class="vh-meter-top">
          <span class="vh-meter-label">12 阶主线进度</span>
          <span class="vh-meter-val">{{ String(mainStepsDone).padStart(2, '0') }} <em>/ 12</em></span>
        </div>
        <div class="vh-bar-track">
          <div class="vh-bar-fill" :style="{ width: Math.max(progressPercent, 8) + '%' }"></div>
        </div>
        <div class="vh-meter-stats">
          <span><strong>{{ totalArchived }}</strong> 篇已归档</span>
          <span><strong>{{ totalVideos }}</strong> 条 1080p 白板片</span>
          <span>全 12 阶已点亮</span>
        </div>
      </aside>
    </header>

    <!-- 聚焦入口：继续学习 & 影院白板 -->
    <section class="vh-focus">
      <a class="vh-focus-card vh-focus-primary" :href="withBase('/notes/03-decoding-and-constrained-outputs')">
        <div class="vh-focus-kicker">
          <span class="vh-pill vh-pill-solid">已全部解锁 · 推荐续读第 3 阶</span>
          <span class="vh-mono">03 ～ 12 阶全部就绪</span>
        </div>
        <h2>怎么保证输出不乱套：Decoding 与 Constrained Decoding</h2>
        <p>紧接第 2 阶工具调用，拆透 Temperature / Top-P 采样、有限状态机如何锁死 100% 合法 JSON，以及“强锁格式变笨”的物理原因。</p>
        <span class="vh-focus-cta">继续下一阶 →</span>
      </a>

      <a class="vh-focus-card vh-focus-cinema" :href="withBase('/notes/01b-cpu-vs-gpu-hardware')">
        <div class="vh-focus-kicker">
          <span class="vh-pill vh-pill-copper">🎬 含 4m40s 1080p 白板视频</span>
          <span class="vh-mono">硬件地基补课</span>
        </div>
        <h2>彻底想透 CPU 与 GPU：为什么大模型偏偏离不开显卡？</h2>
        <p>页内直播 18 幕 Drawcast 中文配音动画，看懂 8 核博士生、万核小学生与 HBM 超级传送带。</p>
        <span class="vh-focus-cta">看视频 + 读笔记 →</span>
      </a>
    </section>

    <!-- 12 阶星图筛选栏 -->
    <section class="vh-roadmap-section">
      <div class="vh-roadmap-head">
        <div>
          <h2 class="vh-section-title">完整研习路线图</h2>
          <p class="vh-section-sub">每点亮一阶，就打通一块面向 Agent 核心岗位的底层硬拼图。</p>
        </div>
        <div class="vh-filters" role="tablist" aria-label="筛选路线">
          <button
            v-for="tab in [
              { id: 'all', label: '全部', count: roadmap.length },
              { id: 'done', label: '已点亮', count: totalArchived },
              { id: 'video', label: '含视频', count: totalVideos },
              ...(roadmap.length - totalArchived > 0
                ? [{ id: 'upcoming', label: '待解锁', count: roadmap.length - totalArchived }]
                : []),
            ]"
            :key="tab.id"
            class="vh-filter-btn"
            :class="{ active: filter === tab.id }"
            @click="filter = tab.id as any"
          >
            {{ tab.label }} <span class="vh-filter-count">{{ tab.count }}</span>
          </button>
        </div>
      </div>

      <div class="vh-grid">
        <component
          :is="item.link ? 'a' : 'div'"
          v-for="item in filteredItems"
          :key="item.code"
          :href="item.link ? withBase(item.link) : undefined"
          class="vh-card"
          :class="item.status === 'done' ? 'is-done' : 'is-upcoming'"
        >
          <div class="vh-card-top">
            <span class="vh-code">{{ item.code }}</span>
            <span class="vh-group">{{ item.group }}</span>
            <span v-if="item.badge" class="vh-badge" :class="{ 'is-video': item.hasVideo }">
              {{ item.badge }}
            </span>
          </div>
          <h3 class="vh-card-title">{{ item.title }}</h3>
          <p class="vh-card-sub">{{ item.subtitle }}</p>
          <p class="vh-card-q">{{ item.question }}</p>
          <div class="vh-card-foot">
            <span v-if="item.status === 'done'" class="vh-status-ok">
              ● 已归档 · {{ item.readMin }} min
            </span>
            <span v-else class="vh-status-lock">○ 待解锁</span>
            <span v-if="item.status === 'done'" class="vh-arrow">阅读 →</span>
          </div>
        </component>
      </div>
    </section>
  </div>
</template>

<style scoped>
.vh-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 52px) 24px 24px;
}

.vh-mast {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 0.9fr);
  gap: 28px 40px;
  align-items: end;
  padding-bottom: 32px;
  border-bottom: 1px solid var(--keyline);
}

.vh-eyebrow {
  font-family: var(--vault-mono);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  color: var(--copper);
  margin: 0 0 10px;
}

.vh-title {
  font-family: var(--vault-serif);
  font-size: clamp(32px, 4.2vw, 48px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: var(--ink);
  margin: 0 0 14px;
}

.vh-dot {
  color: var(--copper);
}

.vh-lead {
  font-size: 16px;
  line-height: 1.75;
  color: var(--body);
  max-width: 40em;
  margin: 0;
}

.vh-meter {
  background: var(--paper-elev);
  border: 1px solid var(--rule);
  border-radius: 12px;
  padding: 18px 20px;
  box-shadow: var(--shadow-card);
}

.vh-meter-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}

.vh-meter-label {
  font-size: 13px;
  color: var(--muted);
  font-weight: 500;
}

.vh-meter-val {
  font-family: var(--vault-mono);
  font-size: 24px;
  font-weight: 700;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.vh-meter-val em {
  font-style: normal;
  font-size: 14px;
  color: var(--muted);
  font-weight: 400;
}

.vh-bar-track {
  height: 6px;
  background: var(--wash);
  border-radius: 99px;
  overflow: hidden;
  border: 1px solid var(--rule);
  margin-bottom: 12px;
}

.vh-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--copper), var(--copper-deep));
  border-radius: 99px;
  transition: width 0.6s var(--vault-ease);
}

.vh-meter-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 12.5px;
  color: var(--muted);
}

.vh-meter-stats strong {
  color: var(--ink);
  font-family: var(--vault-mono);
}

/* 聚焦双卡 */
.vh-focus {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin: 30px 0 44px;
}

.vh-focus-card {
  position: relative;
  display: flex;
  flex-direction: column;
  text-decoration: none !important;
  background: var(--paper-elev);
  border: 1px solid var(--rule);
  border-radius: 14px;
  padding: 24px 26px;
  box-shadow: var(--shadow-card);
  transition: transform 0.24s var(--vault-ease), border-color 0.24s var(--vault-ease), box-shadow 0.24s var(--vault-ease);
}

.vh-focus-card:hover {
  transform: translateY(-3px);
  border-color: var(--copper);
  box-shadow: var(--shadow-hover);
}

.vh-focus-cinema {
  background: linear-gradient(155deg, var(--paper-elev) 55%, var(--copper-tint));
}

.vh-focus-kicker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.vh-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 99px;
}

.vh-pill-solid {
  background: var(--ink);
  color: var(--paper);
}

.vh-pill-copper {
  background: var(--copper-soft);
  color: var(--copper);
}

.vh-mono {
  font-family: var(--vault-mono);
  font-size: 12px;
  color: var(--muted);
}

.vh-focus-card h2 {
  font-family: var(--vault-serif);
  font-size: 21px;
  line-height: 1.38;
  font-weight: 700;
  color: var(--ink);
  margin: 0 0 10px;
  border: none;
  padding: 0;
}

.vh-focus-card p {
  font-size: 14.5px;
  line-height: 1.72;
  color: var(--body);
  margin: 0 0 18px;
  flex: 1;
}

.vh-focus-cta {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--copper);
  letter-spacing: 0.01em;
}

/* 路线图头部与筛选 */
.vh-roadmap-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
  margin-bottom: 22px;
}

.vh-section-title {
  font-family: var(--vault-serif);
  font-size: 24px;
  font-weight: 700;
  color: var(--ink);
  margin: 0 0 4px;
  border: none;
  padding: 0;
}

.vh-section-sub {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
}

.vh-filters {
  display: flex;
  gap: 18px;
  border-bottom: 1px solid var(--rule);
}

.vh-filter-btn {
  position: relative;
  padding: 6px 2px 10px;
  font-size: 14px;
  color: var(--muted);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.vh-filter-btn::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--copper);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.28s var(--vault-ease);
}

.vh-filter-btn:hover,
.vh-filter-btn.active {
  color: var(--ink);
  font-weight: 600;
}

.vh-filter-btn.active::after {
  transform: scaleX(1);
}

.vh-filter-count {
  font-family: var(--vault-mono);
  font-size: 11.5px;
  color: var(--muted);
  margin-left: 3px;
}

/* 路线图卡片网格 */
.vh-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 16px;
}

.vh-card {
  display: flex;
  flex-direction: column;
  text-decoration: none !important;
  border-radius: 12px;
  padding: 20px 20px 18px;
  transition: transform 0.22s var(--vault-ease), border-color 0.22s var(--vault-ease), box-shadow 0.22s var(--vault-ease);
}

.vh-card.is-done {
  background: var(--paper-elev);
  border: 1px solid var(--rule);
  box-shadow: var(--shadow-card);
  cursor: pointer;
}

.vh-card.is-done:hover {
  transform: translateY(-2px);
  border-color: var(--copper);
  box-shadow: var(--shadow-hover);
}

.vh-card.is-upcoming {
  background: var(--wash);
  border: 1px dashed var(--rule);
  opacity: 0.78;
}

.vh-card.is-upcoming:hover {
  opacity: 0.96;
  border-color: var(--keyline);
}

.vh-card-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.vh-code {
  font-family: var(--vault-mono);
  font-size: 13px;
  font-weight: 700;
  color: var(--copper);
  background: var(--copper-tint);
  padding: 2px 7px;
  border-radius: 5px;
  font-variant-numeric: tabular-nums;
}

.vh-card.is-upcoming .vh-code {
  color: var(--muted);
  background: transparent;
  border: 1px solid var(--rule);
}

.vh-group {
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vh-badge {
  margin-left: auto;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--copper-soft);
  color: var(--copper);
  white-space: nowrap;
}

.vh-badge.is-video {
  background: var(--ink);
  color: var(--paper);
}

.vh-card-title {
  font-family: var(--vault-serif);
  font-size: 17.5px;
  line-height: 1.4;
  font-weight: 700;
  color: var(--ink);
  margin: 0 0 5px;
}

.vh-card-sub {
  font-family: var(--vault-mono);
  font-size: 11.5px;
  color: var(--muted);
  margin: 0 0 10px;
  line-height: 1.5;
}

.vh-card-q {
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--body);
  margin: 0 0 16px;
  flex: 1;
}

.vh-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid var(--rule);
  font-size: 12px;
}

.vh-status-ok {
  color: var(--copper);
  font-family: var(--vault-mono);
  font-weight: 600;
}

.vh-status-lock {
  color: var(--muted);
  font-family: var(--vault-mono);
}

.vh-arrow {
  color: var(--ink);
  font-weight: 600;
}

@media (max-width: 820px) {
  .vh-mast,
  .vh-focus {
    grid-template-columns: 1fr;
  }
}
</style>

---
stage: 第 1 阶 · 推理与缓存
shortTitle: 01 · 大模型推理与 KV Cache
date: 2026-12-27
readTime: 7
---

# 第 1 阶｜大模型推理的物理真相：Prefill / Decode、KV Cache 与 Prefix Caching

- **日期**：2026-12-27
- **类别**：Agent 底层原理 · 第 1 阶
- **关联实战**：Token 审计账单、`≥100` 轮碎步大单治理、`120K / 25 calls` 拆单红线

---

## 1. 第一层真相：大模型是“失忆专家”，每轮都在重读大部头

**LLM**（**L**arge **L**anguage **M**odel，大语言模型）推理服务本身是无状态的。每一轮对话，客户端都必须把**前面全部历史 + 工具输出 + 新问题**从头再发给模型一遍。

假设跑 100 轮，每轮仅增加 1,000 **Token**（词元，大模型切分文本的最小计算与计费单元）：
- 第 1 轮输入 1,000，第 2 轮 2,000 …… 第 100 轮 100,000；
- 100 轮累计喂入 `1 + 2 + ... + 100 ≈ 505 万 Token`——原始计算量按轮数平方级（$O(N^2)$）爆炸。

## 2. 第二层真相：两阶段推理与两种硬件瓶颈

1. **Prefill（预填充阶段）**：拿到整段输入，**GPU**（**G**raphics **P**rocessing **U**nit，图形处理器）成千上万核心并行一次性扫完所有输入 Token，吐出第 1 个字。
   - 决定 **TTFT**（**T**ime **T**o **F**irst **T**oken，首字延迟）；
   - 物理瓶颈：**算力受限（Compute-bound）**。
2. **Decode（解码生成阶段）**：大模型是自回归（Autoregressive）的，只能逐字接龙串行吐出每个新 Token。
   - 决定 **TPOT**（**T**ime **P**er **O**utput **T**oken，单 Token 生成耗时）；
   - 物理瓶颈：**显存带宽受限（Memory-bandwidth-bound）**——每吐 1 个字，都要把几百 GB 模型参数从 **VRAM**（**V**ideo **R**andom **A**ccess **M**emory，显存）完整搬一遍到计算核心。

## 3. 第三层真相：KV Cache 与 Prefix Caching

- **KV Cache（Key-Value Cache，键值缓存）**：在 Transformer 自注意力计算中，模型把已读过的所有 Token 算好的 **Key（键，检索标签）** 与 **Value（值，核心内容摘要）** 留在 GPU 显存里当草稿本；生成下一个字时只需给这 1 个新字算便签贴末尾，彻底免去重算前面 10 万字。
  - 代价是占用大量显存；UC Berkeley **vLLM**（Virtual Large Language Model）通过 **PagedAttention（分页注意力）** 解决显存碎片浪费。
- **Prefix Caching（前缀缓存 / Prompt Caching，提示词缓存）**：服务端把上轮算好的 KV Cache 草稿本保留一个 **TTL**（**T**ime **T**o **L**ive，缓存存活时间，常见 5 分钟 / 1 小时）。下轮请求只要**从第 1 个 Token 开始逐字一模一样**，直接白嫖旧 KV Cache 跳过 Prefill，输入成本常打 1–2.5 折且大幅降低 TTFT。

## 4. 4 条 Agent 工程铁律
1. **静态放最前，动态放最后**：严禁在系统提示词开头塞精确到秒的时间戳或随机 ID，否则每轮前缀全断、缓存归零。
2. **中途不删开头工具、不原地改旧历史**：动前缀里任意一字都会击穿其后全部缓存，省小钱亏大钱。
3. **长会话必须设拆单红线**：超过 TTL 重建缓存 + 每轮输出累计 + 注意力衰减，长碎步单依然昂贵。
4. **多 Worker 共享静态底座**：一字不差的公共前缀可跨会话复用 KV Cache。

## 5. 一手延伸
- Anthropic 官方 Prompt Caching 解读：https://claude.com/resources/articles/prompt-caching
- vLLM / PagedAttention 原论文（SOSP 2023）：https://arxiv.org/abs/2309.06180

## 6. 核心自测检验

<QuizCard number="#1" question="每次调模型 API 发送 4 块内容：① 固定系统规则；② 15 个工具说明书；③ 实时变化的 Git 分支与精确到秒的时间；④ 过去 20 轮对话历史。为了最大化命中 Prefix Caching，从前到后应怎么排？如果把 ③ 放 ① 后面会怎样？">

**答案：最优顺序为 `① → ② → ④ → ③`**（绝对静态放最前，每轮必变的动态信息放最后）。

如果把每秒变化的 ③ 塞在 ① 后面，从 ③ 往后的 ② 和 ④ 全部前缀失配，整本历史 **KV Cache（键值缓存）** 瞬间失效，每轮都被迫全价重算 Prefill。

</QuizCard>

<QuizCard number="#2" question="开发者在第 15 轮为了省 Token，删掉了开头 3 个没用过的工具，并把第 3 轮旧日志原地替换成“（已省略）”。这一轮是省钱了还是反而亏大了？">

**答案：反而亏大了。**

因为 Prefix Caching 按**从第 1 个 Token 逐字比对前缀**生效；删掉开头的工具定义或原地改动第 3 轮历史，会从改动点之后把整段缓存全部击穿归零，省下几百 Token 却被迫全价重算后面数万个历史 Token。

</QuizCard>

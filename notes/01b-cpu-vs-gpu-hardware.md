---
stage: 第 1 阶补课 · 硬件地基
shortTitle: 01B · CPU 与 GPU（含视频）
date: 2026-12-29
readTime: 8
hasVideo: true
---

# 第 1 阶前置补课｜彻底想透 CPU 与 GPU：为什么大模型偏偏离不开显卡？

- **配套白板视频脚本**：`videos/01b-cpu-vs-gpu.drawcast.json`

<div class="vault-cinema">
  <div class="vault-cinema-bar">
    <span class="vault-cinema-title"><span class="vault-cinema-dot"></span>Drawcast 白板动画 · 为什么 AI 时代全世界疯抢“游戏显卡”？</span>
    <span class="vault-cinema-meta">1080P · 04:40 · 中文配音</span>
  </div>
  <video controls preload="metadata" :src="'/local-videos/01b-cpu-vs-gpu.mp4'">
    当前浏览器不支持 video 标签，请直接打开本地文件 videos/out/01b-cpu-vs-gpu.mp4。
  </video>
</div>

> 若在未渲染过视频的新设备上打开，可执行全局 `drawcast-video` Skill 从 `videos/01b-cpu-vs-gpu.drawcast.json` 一键重渲至 `videos/out/01b-cpu-vs-gpu.mp4`。

## 1. 同一笔硅片预算，两种完全相反的雇人策略

- **CPU（Central Processing Unit，中央处理器）= 8 位全能博士生导师（少而精）**
  - 大部分硅片面积花在复杂调度逻辑、超大高速缓存（Cache）和分支预测器上，真正做加减乘除的 **ALU**（**A**rithmetic **L**ogic **U**nit，算术逻辑单元）只占一小块。
  - 擅长步骤繁琐、充满 `if / else` 拐弯抹角的复杂串行逻辑（操作系统、编译、JSON 解析、工具调用调度）。
- **GPU（Graphics Processing Unit，图形处理器）= 10,000 个流水线小学生（多而齐）**
  - 最初为 4K 画面 830 万像素同拍计算而生；砍掉复杂调度和分支预测，把芯片面积塞满上万个简陋小算盘，遵循 **SIMD**（**S**ingle **I**nstruction, **M**ultiple **D**ata，单指令多数据流），一声口令齐刷刷同时算完。

## 2. 为什么大模型撞进 GPU 绝对主场？

**LLM**（**L**arge **L**anguage **M**odel，大语言模型）推理与训练 95% 以上计算量都是**超大规模矩阵乘法**（海量彼此独立、整齐划一的乘加运算，无复杂分支），配合现代 AI 显卡专用的 **Tensor Core**（张量核心），比 CPU 快几十到上百倍。

## 3. 内存 vs 显存，算力 vs 显存带宽

- **RAM（Random Access Memory，系统内存）vs VRAM（Video Random Access Memory，显存）**：
  - 显卡与主板间只隔一根相对细的 **PCIe**（**P**eripheral **C**omponent **I**nterconnect **E**xpress，高速串行扩展总线）水管（几十 GB/s），而显卡板载显存带宽高达数千 GB/s。
  - 因此模型权重 + **KV Cache**（Key-Value Cache，键值缓存）必须整块塞进显存，否则触发 **OOM**（**O**ut **O**f **M**emory，显存溢出）或传输雪崩。
- **HBM（High Bandwidth Memory，高带宽内存）超级传送带**：
  - **Prefill（预填充）= 算力受限**：搬 1 趟模型书给 10 万字一起算，搬书开销被摊薄，拼计算速度；
  - **Decode（解码生成）= 显存带宽受限**：每吐 1 个字搬整本几百 GB 书，上万核心瞬间算完发呆等下一趟传送带，拼传送带宽度。
- **一秒看懂量化与批处理**：
  - 16-bit → 4-bit 量化让书变薄 4 倍，搬书量少 4 倍，显存带宽瓶颈直接缓解；
  - Batching（批处理）让 1 趟传送带同时给 32 个用户各算 1 个字，平摊带宽成本。

## 4. Mac 统一内存与英伟达集群的差别

- 苹果 M 系列芯片采用 **SoC**（**S**ystem **o**n **a** **C**hip，片上系统）里的 **Unified Memory（统一内存架构）**，CPU/GPU 共用大内存、拆掉 PCIe 细水管，非常适合本机跑大参数开源模型；
- 线上高并发依然由英伟达 GPU 集群主导：HBM 带宽/算力高出一个量级 + **CUDA**（**C**ompute **U**nified **D**evice **A**rchitecture，英伟达统一计算设备架构）生态护城河。

## 5. Agent 生产架构：CPU 总控 + GPU 算力引擎

GPU 专司 Token 推理与向量计算；CPU 负责 Orca 调度、工具调用解析、终端命令、编译构建、原子锁池、安全沙箱和网络 **I/O**（**I**nput / **O**utput，输入输出）——两者不可替代。

## 6. 一手延伸
- NVIDIA 官方 CPU vs GPU 对比：https://blogs.nvidia.com/blog/whats-the-difference-between-a-cpu-and-a-gpu/
- Horace He 经典性能原理文 *Making Deep Learning Go Brrrr From First Principles*：https://horace.io/brrr_intro.html

## 7. 核心自测检验

<QuizCard number="#1" question="一张新显卡算力翻倍、但显存带宽完全没变，用来跑单用户本地大模型聊天。在 Prefill（读完超长输入等第 1 个字）和 Decode（逐字往外蹦）两个阶段里，哪个会明显变快，哪个几乎没变化？">

**答案：Prefill 明显变快，Decode 几乎感觉不到提速。**

Prefill 搬一趟权重给所有输入 Token 并行算，属于**算力受限**；而单用户 Decode 每吐 1 个字都要重搬整本权重，核心大部分时间都在发呆等传送带，属于**显存带宽受限**。

</QuizCard>

<QuizCard number="#2" question="为什么把 70B 大模型从 16-bit 量化压成 4-bit 后，不仅原本装不下的显卡装得下了，单用户吐字速度也会明显变快？">

**答案：模型权重体积缩小了 4 倍，显存传送带每吐 1 个字需要搬运的数据量也同步少了 4 倍**，直接大幅缓解了 Decode 阶段的显存带宽瓶颈。

</QuizCard>

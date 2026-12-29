---
stage: 第 3 阶 · 解码与受限输出
shortTitle: 03 · 解码采样与受限解码
date: 2026-12-29
readTime: 8
---

# 第 3 阶｜怎么保证输出不乱套：Decoding（解码采样）与 Constrained Decoding（受限解码）

### 一、先给核心结论：为什么模型会“瞎发挥”，又怎么把它死死按进 JSON？

前两阶我们已经知道：**LLM**（**L**arge **L**anguage **M**odel，大语言模型）在每个解码步只会做一件事——**给词表里全部几万到十几万个候选 Token（词元）各打一个分，算出下一个词的概率分布**。

这就引出工程落地时最头疼的两个问题：
1. 你在 API（**A**pplication **P**rogramming **I**nterface，应用程序编程接口）里传的 `temperature`（温度）和 `top_p`（核采样阈值）到底在动哪个齿轮？为什么把 `temperature` 设成 `0`，有时跑两次结果依然不完全一样？
2. 以前做 **Structured Outputs**（结构化输出）全靠在提示词里求模型“请严格输出合法 JSON（**J**avaScript **O**bject **N**otation，JavaScript 对象表示法），不要加 markdown 反引号”，线上照样 3% 报错崩解析；而现代接口能保证 **100% 合法 JSON**，它底层靠的根本不是“模型更听话了”，而是推理引擎在**采样前强行把非法 Token 的概率清零**——这就是 **Constrained Decoding**（受限解码）。

---

### 二、拆开单个解码步：从原始打分（Logits）到最终吐出 1 个词

不绕弯子，直接看大模型生成第 `t` 个词时的真实计算管线。假设模型刚写完 `"今天天气真"`，要决定下一个词，神经网络最后一层会给整个词表（比如 128,000 个词）输出一排原始实数打分，叫 **Logits**（未归一化对数几率）：

| 候选 Token | 原始打分 Logit | 经过 Softmax 后的概率（`T = 1.0`） | `T = 0.2`（低温变尖锐） | `T = 1.5`（高温变平缓） |
| --- | ---: | ---: | ---: | ---: |
| `"好"` | `4.2` | `66.1%` | `99.4%` | `46.2%` |
| `"不错"` | `3.1` | `22.0%` | `0.5%` | `22.2%` |
| `"舒服"` | `2.3` | `9.9%` | `0.1%` | `13.0%` |
| `"离谱"` | `0.7` | `2.0%` | `0.0%` | `4.5%` |

沿着这张表，几个最常被误解的采样参数一秒彻底看穿：

1. **Temperature（温度 `T`）**：在做 **Softmax**（把原始打分转成总和为 1 的概率分布的指数归一化函数）之前，把每个原始打分先除以 `T`（`logit / T`）。
   - `T` 越小（如 `0.1`、`0.2`）：高分和低分的差距被急剧放大，头名 `"好"` 几乎吃掉全部概率，输出高度稳定、收敛，适合写代码、抽字段、路由决策；
   - `T` 越大（如 `1.2`、`1.5`）：分数差距被拉平，原本只有 2% 的冷门词 `"离谱"` 也有机会被抽中，更有发散感，但也更容易胡言乱语；
   - `T = 0`（**Greedy Decoding**，贪心解码）：不再随机掷骰子，每步直接硬选最高分那个词。
2. **Top-K（前 K 截断）与 Top-P（Nucleus Sampling，核采样）**：
   - 词表里有十几万个词，哪怕某个完全无关的词概率只有 `0.0001%`，几万个垃圾词加起来仍有机会被抽中导致“吐乱码”。
   - **Top-K**：每步只保留概率最高的 `K` 个词（如 `K = 40`），其余直接砍掉；
   - **Top-P**：按概率从高到低累加，一旦累计概率超过 `P`（如 `0.9`），后面的长尾词全部砍掉。相比固定个数的 Top-K，Top-P 会随语境自适应——当上文极其确定时候选池可能只剩 2 个词，当需要头脑风暴时候选池自动放宽到几十个词。
3. **面试高频冷知识：为什么 `temperature = 0` 跑两次有时依然不一样？**
   - 两个底层物理原因：① **GPU 浮点运算非结合律**（**GPU**，**G**raphics **P**rocessing **U**nit，图形处理器）：服务端动态 **Batching**（批处理）把你的请求和不同数量的他人请求凑成不同大小的矩阵并行算时，浮点加法的微小舍入误差会在临界平分处翻转最高分 Token；② **MoE**（**M**ixture **o**f **E**xperts，混合专家架构）模型在批处理容量满载时，不同请求间的路由竞争也会引入极微小数值扰动。

---

### 三、Structured Outputs（结构化输出）的真相：Constrained Decoding（受限解码）

现在看第二个核心问题：为什么 API 传了 `response_format: json_schema` 之后，模型**永远不会少写一个右大括号，也永远不会多吐一句“好的，以下是 JSON：”**？

核心机制非常简单粗暴，而且发生在**神经网络之外、采样之前**：

```python
# 1. 启动前：把你给的 JSON Schema 编译成一台有限状态机 (FSM)
fsm = compile_json_schema_to_fsm(schema)
state = fsm.initial_state

for step in range(MAX_TOKENS):
    # 2. 模型照常算出词表 128,000 个词的原始打分
    logits = model.forward(context)

    # 3. 查状态机：当前位置语法上允许出现哪些 Token？
    allowed_tokens = fsm.valid_tokens_for(state)

    # 4. 关键一步：把所有不合法 Token 的 logit 强行置为 -∞（概率变 0！）
    masked_logits = mask_disallowed_to_neg_inf(logits, allowed_tokens)

    # 5. 只在合法子集里采样，并推进状态机
    next_token = sample(masked_logits)
    state = fsm.advance(state, next_token)
```

把上面 5 步拆开看透：
1. **编译成 FSM（Finite State Machine，有限状态机）或 CFG（Context-Free Grammar，上下文无关文法）**：
   - 比如你的 Schema 规定根对象必须是 `{"score": <integer>, "reason": <string>}`。
   - 在第 1 步，状态机只允许词表里以 `{` 开头的 Token；像 `"好的"`、`` ```json `` 这些词哪怕模型原本给它们打了 99% 的高分，也会被 **Logit Masking**（打分掩码）强行设成 `-∞`，概率瞬间归零，**物理上不可能被选中**！
   - 写完 `"score": ` 之后，状态机只放行数字 Token，模型想写英文单词都不行。
2. **加速关键：为什么这不会把推理拖慢？**
   - 如果每吐 1 个 Token 都要现用正则去扫 128,000 个词，CPU 会当场卡死。
   - 开源库 **Outlines**（`arXiv:2307.09702`）、**xgrammar**、**llguidance** 的核心突破是**预编译索引（Indexing）**：提前把 FSM 的每个状态映射到一张位图掩码（Bitmask），解码时只需一次 `O(1)` 查表就能在微秒级把不合法 Token 全挡掉，甚至还能把固定不变的键名（如 `"score":`）直接 **Fast-Forward**（确定性跳过，不走模型采样）！

---

### 四、高阶工程师必须知道的隐性代价：强锁格式为什么会让模型“变笨”？

这是很多初级开发者完全不知道、但在 2024 年论文 *Let Me Speak Freely?*（`arXiv:2408.02442`）中被系统实证过的关键反直觉现象：

**强行用受限解码锁死严苛 JSON 输出，往往会导致模型的复杂推理准确率显著下降！**

原因其实顺着第 1 阶的自回归本质一秒就能想透：
- 大模型没有独立的草稿纸，**它输出的每一个 Token 本身就是它的计算步骤**；
- 如果你的 JSON Schema 一上来第一个字段就是 `{"decision": "approve" | "reject", "reason": "..."}`，状态机逼着模型在**还没来得及写任何分析草稿**的第 1 秒，就必须先吐出 `"approve"` 或 `"reject"`——后面的 `"reason"` 只能被迫为已经说出口的结论硬编理由！
- 同时，当受限解码把模型原本最想说的过渡词强行屏蔽、逼它走向一个它训练时概率极低的分支时，会引发上下文分布偏移，拉低后续推理质量。

#### 3 条立竿见影的工程解法
1. **字段顺序决定智商**：永远把 `reasoning` / `analysis`（分析草稿字段）排在 JSON Schema 的**最前面**，把最终结论 `verdict` / `score` 排在**最后面**！让模型先在合法 JSON 字符串里把思路推完，再下结论。
2. **先思考、再格式化（两段式 / Thinking + Structured Output）**：对高难推理任务，要么开启模型的原生思考链（Thinking Tokens，不受 JSON 掩码限制），要么先自由文本推理完，再用极便宜的小模型加受限解码把结果提取成严格 JSON。
3. **只锁骨架，别用复杂正则过度微操**：能用简单枚举、基础类型解决的，绝不往 Schema 里塞超长嵌套正则，既降编译开销又少伤害模型表达力。

---

### 五、一手核实参考资料（实测可直达）

1. **Outlines 奠基论文（受限解码高效 FSM 索引原理解析）**：Brandon T. Willard & Rémi Louf, *Efficient Guided Generation for Large Language Models*（`arXiv:2307.09702`）：https://arxiv.org/abs/2307.09702
2. **格式限制对推理能力影响的实证论文**：Zhi Rui Tam et al., *Let Me Speak Freely? A Study on the Impact of Format Restrictions on Performance of Large Language Models*（`arXiv:2408.02442`）：https://arxiv.org/abs/2408.02442

---

### 六、核心自测检验

<QuizCard number="#1" question="你用 Structured Outputs（受限解码）做代码审查打分，设计了 Schema：{&quot;pass&quot;: boolean, &quot;issues&quot;: string[]}。结果发现模型经常把明显有 Bug 的代码判成 pass: true，然后在 issues 里自相矛盾地找借口。不换模型的前提下，改动最小且最根治的改法是什么？">

**答案：调换 JSON Schema 的字段顺序，把 `issues`（或 `analysis`）放最前面，`pass` 放最后面。**

受限解码严格按从左到右的自回归顺序生成：如果 `pass` 在第一位，模型被迫在还没列出任何问题之前就提前锁定了布尔结论；把 `issues` 提到前面，模型就能先逐条把缺陷写进上下文，再根据已写出的缺陷列表决定最后的 `pass` 值。

</QuizCard>

<QuizCard number="#2" question="Constrained Decoding（受限解码）宣称能保证 100% 输出符合 JSON Schema，它是通过重新微调大模型权重实现的，还是在推理采样阶段实现的？如果遇到模型原本 99% 概率想输出一段 markdown 寒暄，底层发生了什么？">

**答案：完全发生在推理采样阶段，无需改动模型权重。**

推理引擎先把 JSON Schema 预编译成有限状态机（FSM）；每吐一个 Token 前，根据当前状态将词表中所有不符合语法的 Token（包括 markdown 反引号、寒暄中文）的 Logit 打分强行置为 `-∞`（概率变为 0），只允许采样器从合法的 `{` 等 Token 子集中抽取，从而在物理上消灭非法格式。

</QuizCard>

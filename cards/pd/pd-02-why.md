---
id: pd-02-why
type: distributed
question: "一条 8K 输入为什么可能让另一条正在流式生成的请求突然停顿？"
answer: |
  混部时两条请求可能共用一次迭代。长输入带来大量矩阵计算，正在解码的请求要等整步结束。Prefill 往往偏计算密集，低并发 Decode 常受访存限制，具体瓶颈要靠测量确认。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#why"
created: 2026-12-22
---

追问：若迭代从 20 ms 变成 120 ms，观察哪两个相邻输出的时间戳？

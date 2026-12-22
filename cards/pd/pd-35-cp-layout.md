---
id: pd-35-cp-layout
type: distributed
question: "DCP 中 C、I、B、K 分别决定什么？"
answer: |
  C 为分片 rank 数，I 为连续分给同一 rank 的 token 数，B 是每 rank 的调度页容量，K 是 kernel 块容量。一个虚拟页覆盖 B×C 个全局位置。PCP 的计算分配不能直接替代 DCP 的持久化位置。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-layout"
created: 2026-12-22
---

补充：每个 rank 有 2 个 kernel 块，整个虚拟页有 4 个不同位置分片。

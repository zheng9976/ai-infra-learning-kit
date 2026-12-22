---
id: pd-40-cp-boundaries
type: distributed
question: "D 已算 6 个 token，K=4，D 输入 19 个，P 可供 20 个，Pull 读哪些块？"
answer: |
  示例起点向下对齐到 4，右端取 min(19−1,20)=18，右端不含。块起点为 4、8、12、16。按块搬运的边缘字节不会扩展有效前缀，D 末位置仍要计算。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-boundaries"
created: 2026-12-22
---

追问：首个块覆盖的 4、5 原来属于哪段前缀？

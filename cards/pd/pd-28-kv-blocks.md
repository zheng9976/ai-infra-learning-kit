---
id: pd-28-kv-blocks
type: ascend
question: "SWA 中 P 保留逻辑块 4–9，D 需要 6–9，能直接将两张表从头配对吗？"
answer: |
  共同起点是 max(4,6)=6。先按逻辑位置裁掉 P 的 4、5，再将相同位置的块展开并配对。若源端缺失目标需要的历史，还要核实是否能重算。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-blocks"
created: 2026-12-22
---

追问：从头配对会把 D 的位置 6 写成谁的内容？

---
id: pd-21-kv-hybrid
type: ascend
question: "关闭前缀缓存且 lookahead=3，Mamba 的 4 个槽和 circular 的 7 行分别表示什么？"
answer: |
  教程普通调度下，一个槽保存正式状态，三个槽为草稿预留。Indexer 压缩比为 4，环形容量为 4+3 行，行都在同一逻辑状态块内。异步接收阶段不要沿用普通 attention 的预留量。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-hybrid"
created: 2026-12-22
---

追问：为什么分配成功不能证明草稿已被接受？

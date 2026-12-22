---
id: pd-22-kv-hybrid
type: ascend
question: "打开前缀缓存并使用 align，旧状态被回收后为何还留空位？"
answer: |
  逻辑索引仍要与历史位置对齐。用空标记替代旧物理块，保留当前正式状态和所需预留槽。压紧列表会改变后续状态的位置含义。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-hybrid"
created: 2026-12-22
---

追问：若关闭前缀缓存，只设 align 能否得到同样分配？

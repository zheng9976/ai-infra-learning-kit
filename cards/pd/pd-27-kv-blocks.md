---
id: pd-27-kv-blocks
type: ascend
question: "Full 或 MLA 已命中前缀时，源块和目标块怎么对齐？"
answer: |
  在对称 TP、无 CP、相同逻辑页的示例中，先把源页展开成 kernel 块，再跳过已计算 token 数整除 kernel 块大小所得的完整块。目标使用待填块表，单独核对首尾有效位置。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-blocks"
created: 2026-12-22
---

追问：已算 10 个 token、每块 4 个时应跳过几个完整块？

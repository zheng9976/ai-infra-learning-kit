---
id: pd-53-capacity
type: distributed
question: "如何估算 4096 个输入 token 的标准 GQA 缓存量？"
answer: |
  每 token 字节数为 2×层数×KV head 数×head 维度×元素字节数。32 层、8 个 KV head、维度 128、BF16 得 128 KiB/token，4096 个共 512 MiB。按全模型单份计，未计复制、对齐和协议开销。
tags: [PD分离, 性能评估]
source: "原创算例与压测设计"
created: 2026-12-22
---

追问：若已复用 75% 且边界对齐，还需搬多少？

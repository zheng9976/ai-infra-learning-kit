---
id: pd-04-pd-tradeoffs
type: distributed
question: "传 512 MiB 的 KV，有效带宽 25 GiB/s，能据此预言首 token 增加 20 ms 吗？"
answer: |
  纯搬运时间为 0.5 ÷ 25 秒，即 20 ms。排队、握手、目标分配和同步都可能增加时延。若发送与计算重叠，只有未被遮蔽的部分落在关键路径上。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#pd-tradeoffs"
created: 2026-12-22
---

追问：带宽减半且无重叠，纯搬运需要多久？

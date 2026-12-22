---
id: pd-56-capacity
type: distributed
question: "首 token 在 100 ms 到达，之后在 120、140、300 ms 到达，如何读 TTFT、ITL 和 TPOT？"
answer: |
  以发出请求为 0，TTFT 为 100 ms。逐 token 间隔为 20、20、160 ms。按首末时间差除以后续 token 个数，TPOT 约 66.7 ms。若流式消息合并多个 token，需要额外时间戳。
tags: [PD分离, 性能评估]
source: "原创算例与压测设计"
created: 2026-12-22
---

追问：为什么平均 TPOT 可能掩盖生成中的卡顿？

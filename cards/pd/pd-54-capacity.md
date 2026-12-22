---
id: pd-54-capacity
type: distributed
question: "每秒 40 个请求，每个传 512 MiB，一条有效 25 GiB/s 的共享链路够吗？"
answer: |
  平均需求为 20 GiB/s，已占 80%。理想持续上界为每秒 50 个请求。突发、重复发送和其他流量会增加排队，应观察分位数和实际链路计数。
tags: [PD分离, 性能评估]
source: "原创算例与压测设计"
created: 2026-12-22
---

追问：若每请求翻倍，积压会以多快的速度增长？

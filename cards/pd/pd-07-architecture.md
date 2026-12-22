---
id: pd-07-architecture
type: vllm
question: "PD 请求里 Scheduler、Worker 和 Connector 如何分工？"
answer: |
  Scheduler 管预算、分块和请求状态。Worker 执行前向与传输。Connector 的调度侧生成转移计划，执行侧消费元数据、提交任务并反馈完成结果。两端各有自己的调度循环。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#architecture"
created: 2026-12-22
---

追问：谁决定一个已收到 KV 的请求能否进入下一轮？

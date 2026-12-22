---
id: pd-02-why
type: distributed
question: "PD 01 · 为什么长 Prefill 会拖慢正在生成的请求？"
answer: |
  Prefill 能并行处理大量输入 token，通常有较高的计算强度。低并发 Decode 每条序列每步通常只算一个新 token，却要反复读取权重和历史 KV，常受内存带宽约束。

  混部时，一次很长的 Prefill 可能拉长共享迭代，已有请求的输出间隔随之增大。分开部署后，两阶段可以独立选批大小、并行策略和扩容节奏。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#why"
created: 2026-12-22
---

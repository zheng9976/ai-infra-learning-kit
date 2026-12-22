---
id: pd-31-tp-heads
type: distributed
question: "8 个 KV head，P TP2 到 D TP4，D rank 1 从哪里取多少字节？"
answer: |
  假设连续均分，D1 要全局 head 2、3，P0 持有 0–3。每块 4 token、维度 64、BF16 时，每 head 为 512 B。对单层单个 K 组件，从 P0 块内偏移 1024 B 取 1024 B 写到 D1 块首。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-heads"
created: 2026-12-22
---

追问：V 组件的基址能否直接复用 K 的基址？

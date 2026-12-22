---
id: pd-53-capacity
type: distributed
question: "PD 13 · 怎样从模型结构和请求流量估算 PD 的带宽与缓存压力？"
answer: |
  标准 GQA 每 token 字节数 = 2 × 层数 × KV head 数 × head 维度 × 元素字节数。32 层、8 个 KV head、维度 128、BF16 得 128 KiB/token。4096 个输入 token 共 512 MiB。

  每秒 40 个这样的请求且每份传一次，平均需 20 GiB/s。若每份源缓存额外滞留 0.2 秒，稳态平均多占 4 GiB。实际还要计入前缀复用、复制、目标预留和突发流量。
tags: [PD分离]
source: "原创算例与压测设计"
created: 2026-12-22
---

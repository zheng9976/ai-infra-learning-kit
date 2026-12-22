---
id: kv-cache-llama2-7b
question: Llama-2-7B 在 FP16 下，每个 token 的 KV cache 大约占多少显存？怎么算？
answer: |
  KV cache / token = 2（K 和 V）× 层数 × KV head 数 × head_dim × 元素字节数

  代入 Llama-2-7B（32 层、32 个 KV head、head_dim 128、FP16 = 2 字节）：
  2 × 32 × 32 × 128 × 2 = 524,288 字节 ≈ 0.5 MiB / token。

  4K 上下文约 2 GiB。用 GQA 减少 KV head 数，或降低 KV cache 精度，都能显著压缩这一项。
type: transformer
tags: [inference, memory, kv-cache]
source: vLLM / PagedAttention 论文；Llama-2 模型配置
created: 2026-12-21
---

追问：如果是 70B 模型呢？除了 KV cache，推理显存还要算哪些部分（权重、激活、CUDA context、碎片）？

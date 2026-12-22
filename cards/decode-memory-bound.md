---
id: decode-memory-bound
question: 为什么 LLM 推理的 decode 阶段通常受显存带宽限制，而 prefill 阶段更接近算力受限？
answer: |
  - prefill 一次并行处理整段 prompt，矩阵乘的算术强度高，计算单元更容易吃满。
  - decode 每步只生成 1 个 token，每个 token 都要把模型权重完整读一遍，但只做约 2 × 参数量 次浮点运算；FP16 权重下的算术强度约 1 FLOP/Byte，远低于 GPU 的算力/带宽比，因此瓶颈在显存带宽。
  - 所以 decode 更关注：权重带宽、KV cache 读写、batch 大小（把权重读取摊薄）、CUDA Graph、量化、投机解码。
type: inference
tags: [inference, roofline, gpu]
source: ""
created: 2026-12-21
---

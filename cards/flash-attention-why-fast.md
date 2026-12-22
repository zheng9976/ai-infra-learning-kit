---
id: flash-attention-why-fast
question: FlashAttention 为什么能加速注意力并降低显存？它的核心思路是什么？
answer: |
  - 注意力矩阵 QK^T 的完整物化需要 O(N²) 显存。FlashAttention 是 IO-aware 的精确注意力：把 Q/K/V 分块（tiling）加载进 SRAM，在块内计算并做 online softmax 累加，避免在 HBM 和 SRAM 之间来回读写 N×N 矩阵。
  - 它不改变注意力的数学结果，也不减少浮点运算量（FLOPs 大致相同甚至更多）；快是因为大幅减少了 HBM 读写，显存从 O(N²) 降到 O(N)。
  - 追问：online softmax 如何增量更新最大值和分母？反向传播如何重算而不保存中间矩阵？
type: inference
tags: [inference, kernel, attention]
source: FlashAttention (NeurIPS 2022)
created: 2026-12-21
---

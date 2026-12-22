---
id: tensor-parallel-vs-pipeline-parallel
question: 张量并行（TP）和流水线并行（PP）分别切的是什么？各自的通信特点和瓶颈是什么？
answer: |
  - TP：切单层的权重矩阵（注意力/MLP 内按行或列切分），每层前向/反向都要 AllReduce 或 AllGather/ReduceScatter；通信频繁，适合 NVLink 等高速互联的节点内；decode 时 batch 小，通信更容易被放大。
  - PP：按层把模型切成若干 stage，把 micro-batch 流水线化执行；主要通信是 stage 间传递激活，通信量小但有 pipeline bubble，需要 micro-batch 数量足够填满，更适合跨节点。
  - 面试追问：TP=8 时为什么 decode 效率不如 prefill？PP 的 bubble 怎么算？“TP 切计算，PP 切层”要能落到通信量和延迟上。
type: distributed
tags: [distributed, parallel, training, inference]
source: Megatron-LM; GPipe / PipeDream
created: 2026-12-21
---

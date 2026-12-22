---
id: continuous-batching-vs-static
question: 静态 batching 和 continuous batching 的区别是什么？continuous batching 为什么能显著提高吞吐？
answer: |
  - 静态 batching：攒够一个 batch 后一起推理，必须等 batch 里最长的请求结束（或全部到齐）才换下一批；提前结束的请求会空占位置。
  - continuous batching（迭代级调度）：以 decode step 为粒度调度。每生成完一个 token 就重新决定哪些请求进入本步、哪些请求可以退出，新请求也能马上插入。
  - 收益：减少 padding 和“短请求等长请求”的空转，提高 GPU 有效利用率；代价是调度器和 KV cache 管理更复杂（PagedAttention、抢占/重算等）。
type: inference
tags: [inference, batching, vllm]
source: Orca (OSDI 2022); vLLM
created: 2026-12-21
---

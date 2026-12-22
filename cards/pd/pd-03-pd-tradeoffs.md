---
id: pd-03-pd-tradeoffs
type: distributed
question: "PD 02 · 什么时候值得做 PD 分离，什么时候先用 Chunked Prefill？"
answer: |
  分块预填充把长输入拆到多轮，限制每轮对 Decode 的干扰，同时保留共享资源池。分块过小也可能增加调度开销和首 token 等待。

  若长短请求混跑时生成尾延迟仍不达标，并且链路足以搬运 KV，可评估分离。短输入、低负载或慢链路下，传输、双端缓存和资源闲置可能抵消收益。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#pd-tradeoffs"
created: 2026-12-22
---

---
id: pd-03-pd-tradeoffs
type: distributed
question: "什么负载下应优先把 PD 分离和分块预填充做对照？"
answer: |
  长短输入混杂且流式尾延迟敏感时，先测分块预填充能缓解多少干扰，再测隔离的额外收益。短输入、低负载或慢链路下，跨机传输和两池闲置可能抵消收益。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#pd-tradeoffs"
created: 2026-12-22
---

补充：固定总卡数，对比同一批请求的 P99 ITL 和达标请求数。

---
id: pd-30-tp-heads
type: distributed
question: "PD 08 · P 和 D 的 TP 度不同，怎样重新分配 KV head？"
answer: |
  对常规 GQA，分别求每个源 rank 和目标 rank 持有的全局 KV head 区间，按交集传输。8 个 KV head 从 TP2 转 TP4 时，D1 要的 head 2、3 位于 P0 的 0–3 中。反向则需要拼接。

  HND 布局让一个 head 的多个 token 连续，NHD 可能要逐 token 切片。完整副本可择一，互补分片要收齐。MLA 共享 latent 不能直接套用这个分法。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-heads"
created: 2026-12-22
---

---
id: pd-32-tp-heads
type: distributed
question: "P TP4 到 D TP2 时，8 个 KV head 如何汇入 D0？"
answer: |
  D0 需要 0–3，分别取 P0 的 0–1 与 P1 的 2–3，按全局 head 交集确定目标偏移。若 TP 超过 KV head 数形成副本，每段只选一个完整来源。MLA 共享 latent 需另看布局。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-heads"
created: 2026-12-22
---

追问：为什么用 Q head 数求交集会错？

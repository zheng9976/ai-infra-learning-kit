---
id: pd-13-handoff
type: vllm
question: "10 个 prompt token 的 KV 全命中，为什么 D 还从位置 9 开始算？"
answer: |
  教程的普通 GQA Pull 链路交接缓存和原输入，采样所需的末位置 logits 仍需生成。用前 9 个位置的缓存重算末 token。若协议已交接首个生成 token，须按实际输入重定起点。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#handoff"
created: 2026-12-22
---

追问：如何从 token ID 序列判断首 token 是否重复？

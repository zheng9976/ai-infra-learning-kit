---
id: pd-08-scheduler
type: vllm
question: "本轮预算为 8，R1 要解码 1 个 token，R2 还有 12 个输入，R3 等远端 KV。如何分配？"
answer: |
  假设按此顺序、块足够且允许分块，分配为 1、7、0。R2 还差 5 个输入，暂不采样。R3 可推进传输，但本轮不做模型前向。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#scheduler"
created: 2026-12-22
---

追问：目标长度减去已计算长度后，还受哪些资源限制？

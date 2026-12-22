---
id: pd-37-cp-pull
type: distributed
question: "P 用 DCP2、I=4，D 不分片，D 的前 16 个 token 如何收齐？"
answer: |
  以 4 个 token 为一块，目标依次从 P0、P1、P0、P1 获取。分别查两端绝对位置对应的页号和子块号，再按源 rank 聚合读请求。相同块号在不同 rank 上可能是不同内容。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-pull"
created: 2026-12-22
---

补充：逐项列出 P 侧本地起点 0、0、4、4 对应的全局位置。

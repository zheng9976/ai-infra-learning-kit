---
id: pd-42-layerwise
type: distributed
question: "Layerwise Push 为什么可能先把请求送到 D？"
answer: |
  D 先保留接收块并返回端点和目标表，代理再把目标信息交给 P。P 在每层数据就绪后发起 WRITE。普通 Pull 示例则由 D 在获知 P 的源信息后发起 READ。
tags: [PD分离, 逐层传输]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#layerwise"
created: 2026-12-22
---

追问：两种模式下有效载荷的方向有改变吗？

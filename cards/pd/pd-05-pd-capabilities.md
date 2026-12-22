---
id: pd-05-pd-capabilities
type: distributed
question: "N 个 P 和 M 个 D 如何独立扩容？"
answer: |
  分别测输入处理能力与持续生成能力。P 看输入排队和待算 token，D 看活跃序列、剩余块和生成间隔。路由还要考虑已有前缀与跨节点链路。实例数和单实例 TP 度是两项不同配置。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#pd-capabilities"
created: 2026-12-22
---

追问：D 的空闲块接近零时，继续扩 P 会怎样？

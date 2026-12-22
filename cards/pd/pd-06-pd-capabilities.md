---
id: pd-06-pd-capabilities
type: distributed
question: "P、D 用不同硬件或不同 TP 度，部署前要验证什么？"
answer: |
  核对权重和位置编码语义、KV 精度、组件排列、分片映射、内存注册以及跨设备传输后端。用已知输入逐层比对交接前后状态。架构允许独立选型，具体组合仍受实现约束。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#pd-capabilities"
created: 2026-12-22
---

追问：两端张量形状相同足够吗？

---
id: pd-11-blocks
type: vllm
question: "逻辑块 0、1 在 P 是 [7,2]，在 D 是 [3,9]，如何复制？"
answer: |
  同布局、无前缀跳过时按逻辑位置映射 7→3、2→9。物理编号只在本地块池有意义。D 先分配并保护目标块，避免写入其他请求占用的地址。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#blocks"
created: 2026-12-22
---

追问：若末块仅有 3 个有效 token，复制整块后能新增几个有效位置？

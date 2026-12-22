---
id: pd-43-layerwise
type: distributed
question: "P 发完第一层后，D 是否可以立刻开始完整 Decode？"
answer: |
  逐层提交让前一层传输和后一层计算重叠。教程路径等待必要写入完成，经过 DONE、ACK 和多方报告汇总后才能恢复调度。最后几层传输仍可能留在关键路径上。
tags: [PD分离, 逐层传输]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#layerwise"
created: 2026-12-22
---

追问：若 L0 传输 3 ms、L1 计算 5 ms，最多隐藏多少 L0 传输？

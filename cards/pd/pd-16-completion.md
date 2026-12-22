---
id: pd-16-completion
type: vllm
question: "D 恢复前向和 P 回收源块，哪个必须先完成？"
answer: |
  数据已就绪且读操作停止后，两条控制路径可独立推进。D 解除等待并竞争预算，同时释放通知回到 P，转为 finished_sending 后驱动源块回收。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#completion"
created: 2026-12-22
---

追问：D 已出 token 但 P 占用高，先查哪条反馈？

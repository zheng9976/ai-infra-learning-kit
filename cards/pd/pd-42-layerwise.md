---
id: pd-42-layerwise
type: distributed
question: "PD 10 · Layerwise Push 如何隐藏 KV 传输耗时？"
answer: |
  常规 Pull 在源信息就绪后由 D 主动读。逐层 Push 先由 D 分配目标块并告知 P，P 算完一层就提交该层 WRITE，让发送和后续层计算重叠。

  收益取决于关键路径上真正隐藏的时间。末层发送、链路排队和完成确认仍可能阻塞 D。比较两种方案时应测从请求进入到 D 首次可运行的总时间。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#layerwise"
created: 2026-12-22
---

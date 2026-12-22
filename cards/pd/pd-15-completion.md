---
id: pd-15-completion
type: vllm
question: "四个 Worker 中三个报成功，一个报错，能否立即释放所有块？"
answer: |
  先让已提交的读和后处理全部停止，再汇总预期的 Worker 完成报告。expected_finished_count 统计通知数量。失败需要随完成结果上报，按策略终止或重算，不能消费半份缓存。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#completion"
created: 2026-12-22
---

追问：若每个 Worker 各拷贝 32 层，完成计数是否要乘 32？

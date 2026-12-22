---
id: pd-14-completion
type: vllm
question: "num_computed_tokens 已经增加，为什么请求还在 WAITING_FOR_REMOTE_KVS？"
answer: |
  异步匹配可以先登记预期覆盖量。目标内存可能还在写入。收到 finished_recving 后，普通未抢占请求回到 WAITING，再检查预算和块容量才可能运行。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#completion"
created: 2026-12-22
---

补充：区分前缀命中声明、数据就绪、调度许可。

---
id: pd-17-code
type: vllm
question: "如何从源码追踪一次外部前缀匹配到首个 D 前向？"
answer: |
  用同一 request ID 串起 get_num_new_matched_tokens、allocate_slots、connector metadata、start_load_kv、KVConnectorOutput 和调度器解除等待的分支。分别记下远端命中量、本地目标块和完成时间。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#code"
created: 2026-12-22
---

补充：把链路按调度进程和执行进程拆开打点。

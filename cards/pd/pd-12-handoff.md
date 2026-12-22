---
id: pd-12-handoff
type: vllm
question: "P 已返回 FINISHED，为什么源块还不能回池？"
answer: |
  远程读取可能仍引用它。request_finished 返回延迟释放信息，P 等待完成反馈或执行约定的安全清理。过早复用会让 D 读到下一请求写入的数据。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#handoff"
created: 2026-12-22
---

补充：画出源块最早可复用的位置。

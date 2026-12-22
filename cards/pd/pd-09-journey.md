---
id: pd-09-journey
type: vllm
question: "教程的 1P1D Pull 示例里，P 设置 max_tokens=1，为什么最终输出可以很长？"
answer: |
  这是代理给 P 子请求的限制。do_remote_decode 表明生成交给另一端。代理把原始输入与 kv_transfer_params 交给 D，D 按用户的生成条件继续服务。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#journey"
created: 2026-12-22
---

补充：核对代理是否把 P 的首个输出也追加进了 D 输入。

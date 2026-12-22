---
id: pd-15-completion
type: vllm
question: "PD 05 · 异步传输中，D 何时能计算，P 何时能释放源块？"
answer: |
  D 先分配目标块并等待。前缀匹配只表示可加载。必要的读操作、后处理和各 rank 完成报告全部成功后，D 才能解除等待，重新竞争调度预算。

  P 的前向结束后仍须保护源块，直到确定没有在途访问并收到释放反馈。失败时也要等在途访问停止，再清理并重算或终止。提前复用源块或消费半份 KV 都会导致错误。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#completion"
created: 2026-12-22
---

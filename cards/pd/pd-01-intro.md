---
id: pd-01-intro
type: distributed
question: "PD 分离后，谁保存对话上下文，谁把结果返回用户？"
answer: |
  P 对输入做前向，把各层可复用状态交给 D。D 用这些状态续算并追加新状态。代理负责编排请求和回传输出，通常不搬运大块 KV。
tags: [PD分离, 基础]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#intro"
created: 2026-12-22
---

补充：画出控制流和数据流，标明两者是否经过代理。

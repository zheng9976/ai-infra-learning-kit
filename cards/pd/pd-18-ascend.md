---
id: pd-18-ascend
type: ascend
question: "遇到新模型，如何判断一条 KV 传输路径能否复用？"
answer: |
  先列出每层的缓存组与 spec，再确认每组有效状态、物理布局和块映射。最后核对 TP 的 head 分片、CP 的位置分片及读写发起方式。每一维都可能改变传输计划。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#ascend"
created: 2026-12-22
---

补充：为一个混合注意力模型列出不能统一按 K/V 处理的状态。

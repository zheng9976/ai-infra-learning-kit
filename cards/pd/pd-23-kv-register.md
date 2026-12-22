---
id: pd-23-kv-register
type: ascend
question: "注册 KV 内存和传输一次请求的 KV 有何区别？"
answer: |
  初始化基于底层分配合并共享视图的范围，向传输引擎注册可访问内存。握手发布层、组及组件描述符。具体请求到来后，才依据块表选择搬运片段。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-register"
created: 2026-12-22
---

追问：为什么多个共享存储的张量不宜各自重复注册？

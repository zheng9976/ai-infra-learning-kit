---
id: pd-23-kv-register
type: ascend
question: "PD 06 · 两端块号和页跨度不同，怎样保证搬到正确的 KV？"
answer: |
  先按层、缓存组和全局 token 位置匹配逻辑内容，再分别查源端和目标端块表。注册底层内存后，每个组件按自己的基址、物理块号和字节跨度寻址。

  地址 = 组件基址 + 物理块号 × stride + 块内偏移。实际传输长度看有效载荷。若页间只有填充不同，可分别寻址后复制。块内排列不同则要切片或重排。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-register"
created: 2026-12-22
---

---
id: pd-25-kv-register
type: ascend
question: "12 个 640 KiB 主池与 12 个 40 KiB 小池，每池有 n 页，预留多少空间？"
answer: |
  总计 n × 12 × (640+40) KiB，即 n × 8355840 字节。不同组可以用互斥的活跃块号共享同一个池。估算时按底层分配计一次，避免重复累加别名视图。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-register"
created: 2026-12-22
---

追问：一个 ID 在某个池中未用，能否无条件分配给另一请求？

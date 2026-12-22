---
id: pd-20-kv-hybrid
type: ascend
question: "状态页 561152 B，MLA 每 token 1024 B，按 128 对齐，为什么 B 变成 640？"
answer: |
  先算覆盖状态所需容量，561152 ÷ 1024 = 548。向上取到 128 的倍数得到 640。此时页为 640 KiB。该数值依赖教程中的 TP8、精度和共享池配置。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-hybrid"
created: 2026-12-22
---

追问：若只按 512 个 token 分页，会少多少字节？

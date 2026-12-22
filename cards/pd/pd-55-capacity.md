---
id: pd-55-capacity
type: distributed
question: "每秒完成 30 次 Prefill，源块平均多保留 200 ms，额外占用多少？"
answer: |
  稳态且每次独占 512 MiB 时，平均在途请求为 30×0.2=6，额外源缓存约 3 GiB。D 侧预留另算。若大小与等待相关，应按每请求字节数乘保留时长求和再除以观察窗口。
tags: [PD分离, 性能评估]
source: "原创算例与压测设计"
created: 2026-12-22
---

追问：为何传输变慢也会表现为 P 侧块不足？

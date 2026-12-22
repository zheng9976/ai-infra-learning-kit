---
id: pd-24-kv-register
type: ascend
question: "一页含 36 KiB conv、512 KiB recurrent、92 KiB 填充。conv 应复制多长，如何定位下一页？"
answer: |
  只传 conv 时 payload 为 36 KiB，下一页同组件起点相距 640 KiB。recurrent 使用自身基址和长度。把 stride 当长度会连邻接组件与填充一起覆盖。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-register"
created: 2026-12-22
---

追问：若目标页跨度为 768 KiB，块内格式一致时如何分别定位？

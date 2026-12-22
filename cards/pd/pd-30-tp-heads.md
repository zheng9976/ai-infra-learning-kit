---
id: pd-30-tp-heads
type: distributed
question: "不等 TP 传 GQA 缓存，HND 布局为什么更容易按 head 搬运？"
answer: |
  块内 HND 把一个 head 的所有 token 放在连续区间。NHD 下每个 token 内各有一段目标 head，段间可能夹杂别的 head。后者需分段传输或转换。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-heads"
created: 2026-12-22
---

追问：单 KV head、无填充时，这两种布局的字节顺序有何区别？

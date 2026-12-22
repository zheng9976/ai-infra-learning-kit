---
id: pd-36-cp-layout
type: distributed
question: "C=2，I=4，B=8，全局 token 13 落在哪个 rank 和 slot？"
answer: |
  令 q=⌊t/I⌋，owner=q mod C，本地位置 u=⌊q/C⌋×I+t mod I。t=13 得 q=3、owner=1、u=5。若本地页表第 0 项为 7，则 slot=7×8+5=61，其他 rank 标记无效。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-layout"
created: 2026-12-22
---

追问：把 t 改到 16，页索引如何变化？

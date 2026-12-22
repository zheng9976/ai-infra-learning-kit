---
id: pd-41-cp-boundaries
type: distributed
question: "P 页容量 8、D 页容量 4，K 均为 4，命中前缀后如何找本地位置 u=12？"
answer: |
  两端本地位置恰好相同时，P 查第 1 页的第 1 个子块，D 查第 3 页的第 0 个子块，均从 0 编号。绝对索引要查完整表 local_full_group_block_ids。若分片不同，先分别求 u。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-boundaries"
created: 2026-12-22
---

追问：若待填表从第 3 页开始，直接用索引 3 会怎样？

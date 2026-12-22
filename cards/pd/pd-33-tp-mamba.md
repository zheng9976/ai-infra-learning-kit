---
id: pd-33-tp-mamba
type: distributed
question: "不等 TP 搬运 recurrent 状态时，偏移加在源端还是目标端？"
answer: |
  连续按 head 切分且比例为整数时，较小 TP 度的一端持有较大片段。若小片为 S 字节，第 k 片在大片内偏移 k×S。P 的 TP 度较大则向 D 拼接，D 的 TP 度较大则从 P 切出。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-mamba"
created: 2026-12-22
---

追问：若状态是完整副本，是否还要拼接所有 rank？

---
id: pd-13-handoff
type: vllm
question: "PD 04 · 拿到完整 prompt KV 后，D 为什么还可能重算最后一个 token？"
answer: |
  KV 保存各层注意力可复用的历史状态，采样还需要末位置的 logits。若只交接原始输入和 KV，D 可复用前 N−1 个位置，重算位置 N−1，得到生成首个 token 所需的分布。

  如果首个生成 token 已由 P 采样并交给 D，续算起点就不同。检查实际输入 ID、已提交输出和位置索引，避免重复或漏掉一个 token。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#handoff"
created: 2026-12-22
---

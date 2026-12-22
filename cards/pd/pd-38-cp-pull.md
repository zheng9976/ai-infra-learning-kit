---
id: pd-38-cp-pull
type: distributed
question: "候选来源是 [0,1,2,3]，其中 [0,1] 与 [2,3] 各复制同一 head 片段，DCP=2，选几个来源？"
answer: |
  选一整组副本，例如 [0,1]，按每个全局位置的 owner 在组内取数据。副本之间可择一，组内两份位置分片则互补。非 DCP 分片的状态按自己的 spec 处理。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-pull"
created: 2026-12-22
---

追问：为何只从 rank 0 拉整段会缺失 token？

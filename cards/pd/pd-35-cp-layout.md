---
id: pd-35-cp-layout
type: distributed
question: "PD 09 · DCP 如何决定 token 在哪张卡？两端分片不同时如何拉取？"
answer: |
  设 C 为分片数，I 为连续分给一张卡的 token 数。全局位置 t 对应条带 q=⌊t/I⌋，所属 rank 为 q mod C，本地位置为 ⌊q/C⌋×I + t mod I。

  D 枚举自己负责的位置，分别求两端 rank 和本地块号。若 P0 存 0、2、4、6，而 D 需要 0、1、2、3，单次整块复制无法完成重排。还需检查内核块大小与交错粒度的对齐限制。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-layout"
created: 2026-12-22
---

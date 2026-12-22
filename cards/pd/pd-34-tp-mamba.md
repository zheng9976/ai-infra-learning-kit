---
id: pd-34-tp-mamba
type: distributed
question: "GDN 的 conv 每行依次是 8 个 Q、8 个 K、8 个 V 通道，如何取后半 head？"
answer: |
  每行分别取 [4,8)、[12,16)、[20,24)，按元素字节数换算偏移。直接取后 12 个通道会丢失 Q。切片还要逐行重复，Mamba2 则按实际 x、B、C 段宽计算。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#tp-mamba"
created: 2026-12-22
---

追问：若为 BF16，第 2 行 Q 目标片的起点距首行起点多少字节？

---
id: pd-26-kv-blocks
type: ascend
question: "逻辑块 5 展开比例为 4，组件基址 1000、字节跨度 256，第 2 个子块从哪里开始？"
answer: |
  子块从 0 编号，物理编号为 5×4+1=21。起始地址为 1000+21×256=6376。目标端独立计算自己的编号和跨度，只复制有效长度。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-blocks"
created: 2026-12-22
---

追问：MLA 的 NoPE 与 RoPE 若共享物理页，为什么不能硬编码两份独立 K/V？

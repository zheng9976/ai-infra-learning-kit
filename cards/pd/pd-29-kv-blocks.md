---
id: pd-29-kv-blocks
type: ascend
question: "PD 07 · 混合模型为什么不能把所有状态都当作连续的 K/V 块来传？"
answer: |
  普通注意力按历史 token 存 KV，滑窗注意力只需有效后缀，MLA 可能共享压缩页。GDN、KDA 等还要交接卷积历史和递归状态，各组件的布局与精度可能不同。

  应按每组缓存规范选择有效范围。启用 MTP 时，草稿预留槽未必有效，要取已接受位置对应的正式状态。环形缓存还须对齐游标和有效行。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-blocks"
created: 2026-12-22
---

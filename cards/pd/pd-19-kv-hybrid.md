---
id: pd-19-kv-hybrid
type: ascend
question: "GLM-5.3-Flash 示例为何有五组缓存？三个 KDA 组与 MTP=3 有什么关系？"
answer: |
  示例把 MLA 与 Indexer 放入一组，环形状态一组，34 个 KDA 层按连续结构分成 12、11、11 三组。分组源于层排列。MTP 的 3 表示草拟步数，可复用一个 MTP 层。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-hybrid"
created: 2026-12-22
---

追问：同组共用块表时，不同层如何避免写入同一地址？

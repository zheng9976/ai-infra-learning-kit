---
id: pd-29-kv-blocks
type: ascend
question: "Mamba 与 circular 在选取正式状态时有何区别？"
answer: |
  Mamba 先排除 P 的投机尾槽，D 侧若有 s 个预留槽则取倒数第 s+1 项，再逐组件传输。两端配置一致的 circular 可按相同展开比例整页配对，仍需校验环形游标。
tags: [PD分离, 缓存布局]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#kv-blocks"
created: 2026-12-22
---

追问：D 的表为 [8,9,10,11] 且预留 3 个，应写入哪个块？

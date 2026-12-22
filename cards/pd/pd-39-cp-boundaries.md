---
id: pd-39-cp-boundaries
type: distributed
question: "C=2、I=1、K=4 时，为什么不能直接从 P0 拉一块写入连续目标？"
answer: |
  P0 里可能是 0、2、4、6，目标需要 0、1、2、3。教程的整块 Pull 要求两端 K 相同、I 是 K 的正整数倍且 B 可被 I 整除。真实部署还要遵守后端配置约束。
tags: [PD分离, 并行映射]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#cp-boundaries"
created: 2026-12-22
---

补充：实际服务还要核对 cp_kv_cache_interleave_size。教程对应版本要求显式设为缓存 block_size。

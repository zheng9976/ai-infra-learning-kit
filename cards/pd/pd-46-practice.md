---
id: pd-46-practice
type: troubleshooting
question: "PD 11 · 传输报告成功但生成错误，如何定位首个差异？"
answer: |
  先对齐权重、输入 ID、位置编码和采样配置。选同一请求，对比 P 写完与 D 首次使用前的有效状态。按全局 token、层、head 还原顺序，排除填充字节。

  若状态不同，查前缀跳过、分片映射、压缩比例与投机槽。若一致，比较 D 的续算位置、首步 logits 和采样。用冷请求、前缀命中、MTP 开关做对照。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

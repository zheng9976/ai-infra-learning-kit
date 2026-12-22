---
id: pd-46-practice
type: troubleshooting
question: "传输成功但续写异常，怎样找到第一处差异？"
answer: |
  固定模型版本、输入 ID、位置和采样。比较 P 写完后的有效片段与 D 消费前对应片段，先还原相同层、head 和全局 token 顺序。若一致，再比首步 logits、状态恢复和采样。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：为什么不能直接比较含未初始化 padding 的整页哈希？

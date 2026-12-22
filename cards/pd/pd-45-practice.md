---
id: pd-45-practice
type: troubleshooting
question: "P 端积压的块在插入一个短请求后突然释放，优先怀疑什么？"
answer: |
  先看空闲迭代是否继续上报 connector 输出、消费释放通知及执行租约检查。若新请求只触发了停滞的事件循环，盲目加大缓存会掩盖问题。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：如何通过空载期间的完成队列长度验证？

---
id: pd-49-practice
type: troubleshooting
question: "短请求随长请求一起延迟，怎样判断是不是传输批次屏障？"
answer: |
  拆出调度等待、传输线程等待、单请求完成和批次发布。若短请求早已读完却等长请求才上报，对比 batch 与 request 模式。独立上报仍可能受线程池或共享链路拥塞影响。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：为何只看平均传输带宽不够？

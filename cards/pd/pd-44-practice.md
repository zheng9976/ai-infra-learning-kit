---
id: pd-44-practice
type: troubleshooting
question: "D 端日志显示读取结束却一直没有输出，沿哪条链排查？"
answer: |
  按请求核对未完成任务、后处理、各 rank 完成数、失败标记和调度器接收集合。若已退出远端等待，再看队列、可用块、token 预算和第一步前向。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：哪个时间差能隔离恢复后的排队？

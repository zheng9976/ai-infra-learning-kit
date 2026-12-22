---
id: pd-10-journey
type: vllm
question: "D 发起 READ 时，KV 究竟向哪边流动？"
answer: |
  D 根据远端引擎、端点和源块信息发起读取。有效数据从 P 的设备内存进入 D 的目标块。调用发起方与数据发送方可以不同。
tags: [PD分离, 请求链路]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#journey"
created: 2026-12-22
---

补充：把元数据提交、READ 返回和允许前向标成三个事件。

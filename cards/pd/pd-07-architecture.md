---
id: pd-07-architecture
type: vllm
question: "PD 03 · 一次 PD 请求中，控制信息和 KV 数据分别怎么走？"
answer: |
  代理将输入送往 P，再将输入和源端元数据交给 D。调度器决定 token 预算、块分配与请求状态，Worker 执行计算和传输，Connector 负责把调度计划交给执行侧并反馈结果。

  以 Pull 为例，D 根据源端点和块表发起 READ，数据从 P 的设备内存进入 D 的目标块。代理只需传递控制信息，无需转发整份 KV。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#architecture"
created: 2026-12-22
---

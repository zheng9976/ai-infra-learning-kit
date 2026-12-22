---
id: pd-50-practice
type: troubleshooting
question: "HIXL 已建链但 READ 或 WRITE 超时，怎样区分网络和执行问题？"
answer: |
  确认实际后端，按时间关联两端 plog 和设备日志。先查最早的 CQE 错误、重传耗尽或掉链。若仅流同步超时，继续查设备任务和版本。分开记录传输超时、重传窗口与源块租约。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：延长 P 的保留时间能否修复设备链路故障？

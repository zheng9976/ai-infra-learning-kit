---
id: pd-50-practice
type: troubleshooting
question: "PD 12 · PD 请求长时间卡住，怎么区分调度、链路和完成反馈问题？"
answer: |
  按请求和 rank 对齐两端时间线，依次记录分配目标块、提交传输、设备完成、汇总报告、恢复前向和释放源块。提交前慢查预算和线程池，完成后慢查缺失报告、批次屏障和调度等待。

  若 HIXL 传输本身耗时异常，核对物理设备、协议、两端最早的错误日志与重传计数，再对相同设备对做最小传输。主机 ping 正常无法证明设备链路正常。
tags: [PD分离]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

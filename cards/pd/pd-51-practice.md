---
id: pd-51-practice
type: troubleshooting
question: "主机 ping 正常，某对 NPU 仍无法传输，怎样验证数据路径？"
answer: |
  把报错 rank 映射到物理设备和实际协议，核对设备地址、链路历史、TLS 配置。A2/A3 可检查 hccn_tool 信息，其他平台按具体协议选择工具。在原设备对上做同协议最小传输，再换端点对照。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：故障始终跟随一个端点时先收集哪些错误计数？

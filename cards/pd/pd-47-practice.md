---
id: pd-47-practice
type: troubleshooting
question: "冷请求正确，前缀命中或开启 MTP 后出错，怎样缩小范围？"
answer: |
  分别跑无命中、仅命中、仅 MTP、两者兼有四组。核对跳过量和 SWA 起点，确认压缩倍率只应用一次，再检查正式状态槽、已接受长度与环形有效行。
tags: [PD分离, 排障]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#practice"
created: 2026-12-22
---

追问：把输入长度放在块边界前后各一个 token 有什么价值？

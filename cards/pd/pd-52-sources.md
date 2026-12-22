---
id: pd-52-sources
type: vllm
question: "把教程结论用于另一个 vLLM Ascend 版本前要核对哪些条件？"
answer: |
  教程基于 vLLM 8cbf5439 与 vLLM Ascend 14fee168。基础案例是 GQA、1P1D、V2 Pull。先确认实际 connector、模型 spec、TP/CP 和是否启用 MTP，再检查源码中匹配、传输和释放条件。
tags: [PD分离, 源码阅读]
source: "https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#sources"
created: 2026-12-22
---

补充：教程版本的 MLA/SFA 可走 DCP，普通 GQA 示例维持 DCP=1。不要跨模型直接套用。

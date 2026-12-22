---
id: pd-59-capacity
type: distributed
question: "PD 15 · 怎样证明 PD 分离真的改善了服务能力？"
answer: |
  固定总卡数、模型、精度和请求轨迹，对比混部、分块混部和 PD。扫描到达率并区分冷热前缀。TTFT 看首 token 等待，ITL 看相邻输出间隔，平均 TPOT 可能掩盖中途卡顿。

  先确定时延和质量门槛，再统计同时达标的请求数除以观察时间。若 10 秒完成 100 个但仅 72 个达标，Goodput 为 7.2 请求/秒。结合失败率、尾延迟和卡数评估收益。
tags: [PD分离]
source: "https://arxiv.org/abs/2401.09670"
created: 2026-12-22
---

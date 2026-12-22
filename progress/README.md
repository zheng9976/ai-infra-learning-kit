# progress/

这个目录由学习应用自动维护：

- `state.json`：所有卡片的复习状态，包括 `due`（下次到期时间戳）、`interval`（间隔天数）、`ease`、`reps`、`lapses`、`introducedAt`、`lastReview` 和 `history`。
- 首次在「设置」中保存 Token 并同步后，应用会通过 GitHub Contents API 自动创建它。

请不要手动编辑 `state.json`。多台设备会自动按评分事件 ID 去重并重算排期；如果确实需要重置某台设备，清除该站点浏览器里的 localStorage，再从仓库重新拉取即可。

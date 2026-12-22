# AI Infra 学习系统（GitHub 多端版）

**问题卡 + 费曼式输出 + 遗忘曲线，全部放进一个 GitHub 仓库。**  
读写用 Markdown，复习用 GitHub Pages 上的一个可安装网页，进度自动同步。没有服务器、没有数据库、没有 npm 依赖。

![首页（移动端）](screenshots/home.png)

![复习页：先自己回答，再翻答案和打分](screenshots/review.png)

## 它解决什么问题

你可能同时在做三件事：往脑子里塞知识、检验自己到底懂没懂、隔几天再复习。大多数工具只覆盖其中一件，而这个仓库把它们串成一个闭环：

```
读论文 / 看源码 / 做项目
          │
          ▼
  写一张问题卡（cards/） ◄──────────────────────┐
          │                                     │
          ▼                                     │
  「复习」页：先自答 → 翻答案 → 打分              │
          │                                     │
          ├─ 忘记 → 10 分钟后再来              │
          └─ 记得 / 困难 / 简单 → 分阶段排期     │
          │                                     │
          ▼                                     │
  学完一个主题 → 写费曼笔记（feynman/）           │
          │                                     │
          └─ 卡壳点 → 新问题卡 ─────────────────┘
```

- **问题卡**：一张卡只问一件事，要求主动回忆，而不是重读。
- **费曼式输出**：合上资料，用自己的话讲；讲不下去的地方写进费曼笔记，再变成新的问题卡。
- **遗忘曲线**：每张卡独立排期。新卡首次评分和“忘记”后均在 10 分钟后强化，再按评分和知识类型排期。
- **多端**：手机浏览器 / 桌面浏览器 / 添加到主屏幕的 PWA 都能复习；进度存在仓库的 `progress/state.json`，通过 GitHub API 合并，不依赖任何后端。

## 5 分钟上手

### 1. 把本目录推到一个 GitHub 仓库

在 GitHub 新建一个空仓库（不要初始化 README），然后在 `ai-infra-learning-kit` 目录执行：

```bash
git init -b main
git add .
git commit -m "init: AI Infra learning kit"
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

没有本地 git 环境也可以：下载本目录压缩包解压，在 GitHub 仓库页面选择 **Add file → Upload files** 上传全部文件（包括隐藏的 `.github` 目录）；或者用 GitHub Desktop。

> 建议先用**公开仓库**（免费账户也能用 Pages）。卡片和费曼笔记会公开，当作 learning in public；不要放公司机密或个人信息。  
> 如果仓库是私有的，GitHub Pages 通常需要 Pro / Team 等付费方案（以 GitHub 当前套餐说明为准）。

### 2. 打开 GitHub Pages

仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。

`.github/workflows/pages.yml` 会在每次推送 `cards/`、`feynman/`、`templates/`、`docs/` 等目录时自动：校验卡片 → 生成 `docs/data/*.json` → 跑调度器测试 → 部署站点。

等 **Actions** 里出现绿色对勾（首次 1–3 分钟），打开：

```
https://<你的用户名>.github.io/<仓库名>/
```

### 3. 配置进度同步（每台设备一次）

1. GitHub 右上角头像 → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。
2. **Repository access** 选 **Only select repositories**，只勾这个学习仓库。
3. **Repository permissions → Contents** 设为 **Read and write**（Metadata 会自动变成 Read-only）。
4. 设置合适的过期时间，生成并复制 Token（形如 `github_pat_...`）。
5. 打开学习站点的 **「设置」**，确认 Owner / Repository / Branch 正确，把 Token 粘贴进去，点 **保存并同步**。

GitHub Pages 上的站点通常会自动识别 Owner 和仓库名，只需要填 Token。没有 Token 也可以使用：进度只存在这台设备的浏览器里，可以用「导出 / 导入进度 JSON」手动备份。

> Token 只保存在这台设备的浏览器 `localStorage` 里，不会写进仓库或网页源码。共用电脑上不要保存 Token。Token 过期后重新生成并粘贴即可。

### 4. 装到手机上

- iPhone：Safari 打开站点 → 分享 → **添加到主屏幕**。
- Android：Chrome / Edge 打开 → 菜单 → **安装应用 / 添加到主屏幕**。

首次联网安装 Service Worker 完成之后，Service Worker 会缓存应用外壳和内容；没有网络时也能复习，进度先存在本机，下次同步时自动合并。

## 每天怎么用

### 每日：10–20 分钟复习

打开「复习」。页面会先安排**到期复习**，再按「每日新卡上限」（默认 20）放出一部分**新卡**。

1. 看问题，在文本框里**先写出自己的回答**（想不起来就写想不起来）——这一步就是主动回忆 + 费曼的起点。
2. 点「显示参考答案」，对照之后按真实感受打分：

| 按钮 | 快捷键 | 含义 | 结果 |
|---|---|---|---|
| 忘记 | 1 | 完全想不起来 / 说错了 | 10 分钟后再到期；ease −0.2，重复次数清零 |
| 困难 | 2 | 想起来了但很吃力 | 首次 10 分钟，之后按阶段间隔 × 0.5 |
| 记得 | 3 | 正常回忆出来 | 首次 10 分钟，之后按阶段间隔 |
| 简单 | 4 | 毫不费力 | 首次 10 分钟，之后按阶段间隔 × 1.5 |

3. 一张一张过关。本轮结束后会显示统计；首次评分和「忘记」的卡会在 10 分钟后重新出现在「到期复习」里。

> 没翻答案前按 **空格** 显示答案，翻答案后可按 **1–4** 评分；Ctrl / Cmd + Enter 也能显示答案。手机直接点按钮即可。

打分要诚实：**“忘记”并不可耻，它是算法最有价值的信号**。把会的说成不会只会让复习越来越累。

### 每周：写 1–2 篇费曼笔记

学完一个主题后，点 **「费曼」→「写一篇费曼笔记」**。它会打开 GitHub 的新建文件页面，并预先填好模板（日期、6 个小节、标签都写好了）：

1. 合上资料，用自己的话讲一遍；想象对面坐着一个没学过 LLM 的人。
2. 哪里卡住、哪里只能背结论、哪里混淆了概念，全部写进第 4 节「卡壳点」——**这些才是你真正要学的地方**。
3. 把卡壳点改写成问题卡，回到仓库 `cards/` 新建（或点「卡片」页的「新建卡片」）。
4. 提交后 Actions 会自动重建站点，约 1 分钟后新卡片出现在「复习」里。

模板在 [`templates/feynman.md`](templates/feynman.md)。示例见 [`feynman/2026-12-21-decode-memory-bandwidth.md`](feynman/2026-12-21-decode-memory-bandwidth.md)。

一篇费曼笔记控制在 15–30 分钟；**宁可一周写透一个概念，也不要抄一篇长文**。

### 每周日：10 分钟周检

- 打开「卡片」，按标签看一遍本周的知识地图，有没有孤立的卡？
- 有没有反复点「忘记」的卡？把它拆成更小的问题，或者补一张前置卡。
- 这周的费曼笔记里，哪些卡壳点还没有变成问题卡？
- 下周准备学什么？先写 3–5 张问题卡，而不是先收藏 10 篇文章。

### 60 天参考节奏

| 时间 | 目标 | 每天 |
|---|---|---|
| 第 1 周 | 建立习惯：把正在学的一个主题拆成 10–15 张问题卡，写第一篇费曼 | 15 min 复习 + 1 篇费曼 / 周 |
| 第 2–4 周 | 每个工作日学一个新主题 → 3–5 张新卡；周末费曼 | 15–20 min 复习，新卡每日上限 10–20 |
| 第 5–8 周 | 加模拟面试：对着问题卡限时讲，卡壳就记下来；投递简历 | 复习 + 每周 1 次模拟面 + 1 篇费曼 |

## PD 分离专题

在「卡片」页选择 **PD分离** 标签，按编号浏览 [59 张问题卡](cards/pd/)。可搜索 DCP、HIXL 等关键词。标签只筛选卡片列表，今日复习仍按全库排期。展开答案后可点击来源回看原章节。

| 编号 | 练习目标 |
|---|---|
| 01–06 | 判断何时值得拆分 Prefill 与 Decode |
| 07–17 | 跟踪一次 Pull 请求，标记两端的等待、恢复与释放 |
| 18–29 | 从混合缓存组、内存注册推导具体的传输地址 |
| 30–41 | 手算不等 TP、DCP 和前缀命中时的映射 |
| 42–43 | 画出 Layerwise Push 的计算与传输重叠区间 |
| 44–52 | 排查精度、回收、队列和设备链路问题，核对实现版本 |
| 53–59 | 估算带宽、显存和实例数，设计对照实验 |

01–52 依据 [vLLM Ascend PD 教程](https://nwpu-zxr.github.io/vllm-ascend-pd-tutorial/#intro) 整理。实现题以 [vLLM 8cbf5439](https://github.com/vllm-project/vllm/tree/8cbf54392096bb54c605d75e7ec1f6c3fc21d318) 和 [vLLM Ascend 14fee168](https://github.com/vllm-project/vllm-ascend/tree/14fee16806a87674424f821a252a14d80aceab52) 为准。53–59 为补充练习，达标速率参考 [DistServe](https://arxiv.org/abs/2401.09670)。数值题采用假设负载，不代表设备实测。

## 卡片与费曼笔记格式

### 问题卡：`cards/<id>.md`

一张卡一个 Markdown 文件。`id` 必须与文件名（不含 `.md`）一致，只能用**小写字母、数字、`-`、`_`**，且以字母或数字开头。

```markdown
---
id: kv-cache-llama2-7b
question: Llama-2-7B 在 FP16 下，每个 token 的 KV cache 大约占多少显存？怎么算？
answer: |
  KV cache / token = 2（K 和 V）× 层数 × KV head 数 × head_dim × 元素字节数

  代入 Llama-2-7B：2 × 32 × 32 × 128 × 2 = 524,288 字节 ≈ 0.5 MiB / token。
tags: [inference, memory, kv-cache]
source: vLLM / PagedAttention 论文；Llama-2 模型配置
created: 2026-12-21
---

可选的补充内容：追问、边界条件、反例、面试追问。
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 是 | 与文件名一致；修改问题文本时保持 id 不变，排期就不会丢 |
| `question` | 是 | 一个问题，尽量一句话；不要写“谈谈 XXX” |
| `answer` | 是 | 多行用 `answer: \|` 块，正文每行缩进 2 个空格 |
| `tags` | 否 | 内联数组 `[inference, memory]`，或 `tags:` 下用 `- inference` 逐行写 |
| `source` | 否 | 论文 / 源码版本 / 自己的项目，方便回查 |
| `created` | 否 | `YYYY-MM-DD` |
| 结束 `---` 后的正文 | 否 | 补充、推导、追问；在复习页折叠显示 |

模板在 [`templates/card.md`](templates/card.md)。直接点页面右上角「新建卡片」会自动生成匹配的 `id`、文件名和日期。

写好卡的几个要点：

- **一张卡只测一个点**。太大就拆成 2–3 张。
- **从答案反推问题**。不要问“vLLM 是什么？”，要问“PagedAttention 解决了什么问题？代价是什么？”
- **把边界和追问写进答案**。例如“什么时候 decode 不是带宽瓶颈？”
- 放 `行内代码`、列表、简单代码块都可以渲染；用双引号包住含冒号的单行值，或干脆用 `|` 块。
- 同一个 id 的排期跟着卡走；删掉卡片文件后，`progress` 里的旧状态保留但不会再出现，不影响使用。

### 费曼笔记：`feynman/*.md`

文件名随意（建议 `YYYY-MM-DD-主题.md`），能解析的 front matter 字段：`title`、`date`、`tags`。正文就是自由 Markdown，建议直接照模板的 6 个小节写。标题缺失时用正文第一个 `# 标题` 兜底。

### 内置的 5 张示例卡

保留了 5 张 AI Infra 高频主题的示例，可以直接在复习页体验：

- KV cache 显存计算（Llama-2-7B）
- decode 为什么是显存带宽瓶颈
- continuous batching 与静态 batching
- TP 与 PP 的区别
- FlashAttention 为什么快

不想保留示例？删掉对应文件即可；只想先跳过，可以在复习时点「退出」。

### 编辑和删除卡片

在「卡片」页点击标题右侧的「⋯」，无需展开答案。「编辑卡片」会在新标签页打开 GitHub 编辑器，需登录有写权限的 GitHub 账号。保留文件名和 id，提交后等待 Pages 部署并刷新。

点击「删除卡片」，核对仓库、分支和文件后确认。需要联网和 Contents 写权限。正在复习时先退出本轮。删除会直接提交到所配置的分支，文件有新修改时会拒绝删除。其他设备在 Pages 重新部署后刷新生效。

删除保留复习历史，恢复同一 ID 会沿用原进度。误删时可在 Git 历史中恢复对应 Markdown 文件。

## 多端与同步是如何工作的

| 数据 | 位置 | 谁写入 |
|---|---|---|
| 卡片、费曼笔记、模板 | `cards/`、`feynman/`、`templates/` | 你（GitHub 网页、本地 git、Obsidian 等） |
| 页面、脚本、样式 | `docs/` | 仓库自带；Actions 构建前会重新生成 `docs/data/*.json` |
| 你的复习状态 | 浏览器 `localStorage` + 仓库 `progress/state.json` | 学习应用（通过 GitHub Contents API） |

- 每次评分后，停止评分约 2.5 秒后开始同步：先 GET 远端状态并与本机**逐卡合并**，再 PUT 合并结果。
- 合并规则：按卡片和评分事件 ID 去重，按时间重算排期。同一毫秒的事件按 ID 排序，请保持设备时间准确。旧记录按时间和评分去重，已截断的旧历史以较新的排期快照为起点，更早的缺失事件无法恢复。遇到 409/422 会重新拉取并重试一次。
- 上传期间的新增评分会继续补传。切换设备前请确认显示“已同步”，并在另一端同步后开始复习。请所有设备联网刷新到新版，避免旧版覆盖记录。
- 单文件同步上限为 1,000,000 字节，超过上限或远端内容不可读时停止回写，请先导出备份。
- 配置 Token 后，打开页面或切回页面时会自动拉取；如果超过 60 秒没同步且当前不在复习中，会自动触发一次。
- 没有 Token：不会自动同步，进度只保存在本机；仍可在设置里点「立即同步」尝试匿名只读拉取公开仓库（匿名 API 每小时 60 次的共享额度，可能返回 403）。也可以手动导出 / 导入进度 JSON；导入永远按复习记录合并，不会清空已有记录。
- 如果两台设备同时学同一张卡，后完成评分的那次会覆盖前一次的结果——这是可接受的取舍，不需要额外的数据库。
- `progress/state.json` 由应用自动创建，**不要手动编辑**。想重置某台设备：在浏览器开发者工具里清除该站点的 localStorage（会丢失本机进度；远端仍在，下次同步会拉回来）。

> GitHub API 有频率限制（未登录 60 次/小时，带 Token 5000 次/小时），日常「评分 → 同步」的用量远低于上限。

## 本地预览与开发

需要 Node 20 以上（Actions 用 Node 22）。项目**没有任何 npm 依赖**，不用 `npm install`。

```bash
node scripts/build.mjs        # 校验 cards/ 并生成 docs/data/*.json
node scripts/test-srs.mjs     # 调度器单元测试
node scripts/export-anki.mjs  # 可选：导出 Anki 用的 TSV
python scripts/make_icons.py  # 可选：重新生成 PNG 图标（需要 Python + Pillow）
```

本地起一个静态服务器预览（不能用 `file://` 直接打开，ES Module / Service Worker 需要 HTTP）：

```bash
python -m http.server 8000 -d docs
# http://localhost:8000
```

在本地编辑卡片后记得先跑 `node scripts/build.mjs`，再刷新页面。

### 目录结构

```
ai-infra-learning-kit/
├─ cards/                     问题卡（一张一个 .md，id = 文件名）
├─ feynman/                   费曼笔记
├─ templates/                 卡片 / 费曼模板（新建时自动预填）
├─ docs/                      GitHub Pages 静态站点
│  ├─ index.html / styles.css / app.js / srs.js
│  ├─ sw.js / manifest.webmanifest / icon*.png / .nojekyll
│  └─ data/*.json             构建产物（已随仓库提交，Actions 部署前会重建）
├─ scripts/
│  ├─ build.mjs               校验 + 生成数据
│  ├─ lib/frontmatter.mjs     零依赖的 front matter 解析
│  ├─ lib/cards.mjs           读取卡片 / 笔记 / 模板
│  ├─ test-srs.mjs            分阶段调度器测试
│  ├─ export-anki.mjs         导出 Anki TSV
│  └─ make_icons.py           生成 PWA 图标
├─ progress/                  复习进度（state.json 由应用首次同步时创建）
├─ .github/workflows/pages.yml
├─ package.json               scripts（"build" / "test" / "export-anki"）
├─ screenshots/               README 截图
└─ README.md
```

`progress/state.json` 在首次成功同步后出现。`dist/` 是可选导出目录，已在 `.gitignore` 里。

### 调度器（docs/srs.js）

新卡首次评分后，10 分钟后开始下一轮强化复习。连续按时选「记得」，从强化复习算起，第 1、3、7、14、30、60、90 天到期，此后每隔 180 天复习。错过复习时，从实际评分时间起算下一段间隔。

每次成功回忆前进一个阶段。「困难」将本次间隔减半，「简单」乘 1.5，四舍五入且至少 1 天。「忘记」则 10 分钟后重试，成功后从第一阶段重新开始。每段间隔先按类型限制，再乘评分系数，最终仍受上限约束。

在问题卡 Markdown 文件头中填写 `type: inference`。省略时默认为 inference，未知类型会导致构建失败。

| 知识类型 | type | 最大间隔 |
|---|---|---:|
| 数学与计算机基础 | fundamentals | 365 天 |
| Transformer 原理 | transformer | 180 天 |
| 推理优化 | inference | 180 天 |
| 分布式通信 | distributed | 180 天 |
| vLLM 源码 | vllm | 90 天 |
| 昇腾算子与框架 | ascend | 90 天 |
| 故障定位与工程经验 | troubleshooting | 60 天 |

新版评分记录带有 `v: 2`。旧记录按 SM-2 变体回放，过长的排期从上次评分时间起截到对应上限。新评分按阶段排期，保留 ease 字段用于兼容。请在各设备联网刷新后再同步。

## Anki 导出（可选）

如果你已经习惯 Anki 的间隔重复，可以：

```bash
node scripts/export-anki.mjs
```

生成 `dist/anki-ai-infra.tsv`（里面有 `#separator:Tab`、`#notetype:Basic`、`#tags column:3` 等导入指令）。Anki → File → Import → 选这个文件 → 检查字段映射（Front / Back / Tags）→ Import。标签自动带 `ai-infra` 前缀。导出的是**当前卡片内容**，不含 复习排期；两套系统请二选一作为主复习入口，避免重复。

## 常见问题

**Q：Actions 构建失败？**  
看失败日志里的中文报错，按提示改对应文件（常见：`id` 与文件名不一致、缺 `question` / `answer`、`answer: |` 下面的行没有缩进、tags 写法不对）。本地先跑 `node scripts/build.mjs` 能立刻看到同样错误。

**Q：Pages 打开是 404 或没有更新？**  
确认 Settings → Pages → Source 是 **GitHub Actions**；等待 Actions 绿色完成；确认地址末尾的 `/`；Actions 只在 `cards/`、`feynman/`、`templates/`、`docs/`、`scripts/` 等路径变化时触发，修改 README 或只更新 `progress/` 不会触发部署（这是正常的）。

**Q：同步状态显示“同步失败”？**  
检查 Token 是否过期（401）、是否勾了 Contents Read and write（403）、Owner / Repository / Branch 是否正确（404），或网络是否可用。设置页会显示上一次错误。修好后点「立即同步」。如果错误里写着 `API rate limit exceeded for <IP>`，说明请求**没有携带 Token**（匿名请求每小时只有 60 次），不是 Token 权限问题：在「设置」里粘贴 Fine-grained token，确认显示「Token 状态：已配置」，再点「保存并同步」。不配 Token 时也可以点「立即同步」尝试匿名只读拉取，但匿名额度是共享的、容易用尽。

**Q：手机上进度没有过去？**  
每台设备都要单独填一次 Token（只保存在该设备）；确认评分后等待几秒，切到别的设备刷新或切回页面即可。无 Token 时用「导出 / 导入进度 JSON」。

**Q：可以离线吗？**  
可以。首次联网安装 Service Worker 完成后，网页和三份学习数据均已缓存。离线评分先存本机，已配置 Token 时，页面保持打开并恢复联网后会自动同步。若已关闭页面，下次联网打开时同步。

**Q：仓库私有，但 Pages 访问不了？**  
免费 GitHub 账户只能从公开仓库发布 Pages。可以保持公开仓库（适合 learning in public），或者用私有仓库仅做内容存储 + 本地/Anki 复习；Pages 从私有仓库发布一般需要付费套餐。

**Q：如何修改每日新卡上限？**  
「设置」里改「每日新卡上限」（1–500），保存并同步。新卡上限只限制“首次学习”的卡，到期复习不受限制。

**Q：能直接改卡片的问题文字吗？**  
能，保持 `id` 和文件名不变即可保留排期。要改 id 就同时改文件名 —— 旧排期不会跟着走。

**Q：不想把进度公开？**  
使用私有仓库 + 自己的运行方式；或者仅用「导出 / 导入 JSON」在本机留存进度、把公开仓库当内容源。卡片和费曼笔记本身始终是公开的（公开仓库 + Pages 的前提）。

**Q：为什么还提供 Anki 导出？**  
Anki 在纯抽认卡调度上更成熟；本项目的优势是把**费曼笔记 → 新问题卡**闭环、卡片内容可搜索、可版本管理、可分享。可以先用 Anki 过渡，再用这个仓库把费曼和项目笔记结合进来。

## 参考与致谢

- SM-2：Piotr Woźniak 的 SuperMemo 算法；更现代的替代是 FSRS。
- [vLLM / PagedAttention](https://arxiv.org/abs/2309.06180)、[Orca](https://www.usenix.org/conference/osdi22/presentation/yu) 等示例卡的知识来源。
- 站点完全静态，部署在 GitHub Pages 上；进度使用 GitHub Contents API，没有第三方服务。

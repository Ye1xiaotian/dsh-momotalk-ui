# Changelog

本项目的所有重要变更都会记录在此文件中。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.2.0] - 2026-12-21

### 精修与原版 MomoTalk 质感还原（Changed）
- **「夏莱」文案全量统一为「沙勒」**：保持内部标识（`schale` / `schale-night` / `SCHALE`）兼容不变，将用户可见文案、提示语、ARIA 标签、注释与文档统一为「沙勒」。
- **本地学院校徽目录 `~/.dsh/dsh-momotalk-ui/academies/` 与手动一键导入（零原作素材入库）**（`src/shared/types.ts`、`src/shared/client-contract.ts`、`src/host/{storage,routes}.ts`、`src/client/runtime/{api,store,avatar-gen,workspace-decorator,chat-grouper,hero-greeting}.ts`、`src/client/ui/{SettingsPanel,CharacterEditModal,HeaderCharacterPill}.tsx`、`src/client/styles/tokens.ts`）：撤回手画假校徽并恢复干净字母/几何占位；新增受 loopback/owner 护栏保护的 `/academies`、`/academies/file`、`/academies/open-dir`、`/academies/sync` 接口，支持用户手动点击从 SchaleDB 双源回退拉取 11 枚官方透明白底校徽（严格白名单 + PNG 魔数校验 + 原子落盘），前端以 `data-mt-avatar-kind="academy"` 动态渲染圆形主题色底盘，头像优先级为 `avatarDataUrl > avatarFile > academyIcon > 自动匹配本地学院校徽 > 字母占位`。
- **彻底移除斜纹、毛玻璃与斜切样式**（`src/client/styles/{tokens,chrome,sidebar,chat,composer-hero,motion}.ts`、`src/client/runtime/hero-greeting.ts`、`src/host/boot-splash.ts`）：清除全部 `repeating-linear-gradient`、`radial-gradient` 点阵噪点、`backdrop-filter` / `-webkit-backdrop-filter` 与 `skewX` 倾斜；菜单、Hero 名牌与问候气泡、启动画面卡片全面回归纯净实色，顶栏铭牌、社团标签、状态条与计划徽章改为端正圆角，并移除 Hero 四角准星装饰。

### 新增（Added）
- **MomoTalk × SCHALE 一体化主题与五大学院强调色**（`src/shared/types.ts`、`src/client/styles/tokens.ts`、`src/client/styles/chrome.ts`、`src/client/styles/sidebar.ts`、`src/client/runtime/skin-guard.ts`、`src/client/ui/SettingsPanel.tsx`）：
  - 移除冗余的 `surfaceStyle` 双风格切换，融合为单一旗舰 **MomoTalk × SCHALE** 主题（兼容读取旧 `state.json` 中遗留的 `surfaceStyle` 并自动清理陈旧 `data-mt-surface` 属性）。
  - 深化明暗双层画布层次：Daylight 以冷灰蓝底板 `#EBF1F8` / 侧栏 `#F3F7FA` / 图标轨 `#4C5B70` 衬托纯白浮出卡片，搭配纯净桃粉 `#FB90A7` 顶栏；Schale Night 采用深海军蓝底板 `#0D1420` / 侧栏 `#121A28` / 卡片 `#1B2638` 与顶部 `2px` 珊瑚粉↔学院色双色信号线。
  - 统一配置双色圆角 `.mt-header-pill` 学生铭牌、简洁 2D 扁平学生档案卡（3px 左侧强调条、圆角社团标签）以及纯净实底对话画布。
  - 新增 `academyAccent` 五所学院强调色（`schale` 沙勒青蓝 / `millennium` 千年科技蓝 / `trinity` 圣三一暖金 / `abydos` 阿拜多斯晴青 / `gehenna` 格黑娜绯红），提供 Daylight / Schale Night 独立高对比 WCAG AA 色板并联动全局控件。
- **顶栏 2px GPU 运行光束与 `SCHALE LINK` 底部遥测条**（`src/client/runtime/dom-bridge.ts`、`src/client/styles/chrome.ts`、`src/client/styles/motion.ts`、`src/client/styles/composer-hero.ts`）：
  - 对话运行中自动于 `body` 同步 `data-mt-running="true"` 并在会话顶栏底部点亮 `2px` 纯 `transform` 合成运行光束（支持 `prefers-reduced-motion` 静态降级）。
  - 底部输入区统计坞升级为 `SCHALE LINK` 等宽遥测胶囊，状态圆点随运行状态与学院色实时联动。
- **每工作区专属开场白（`greeting`）与可选右下角陪伴水印层（`watermarkEnabled` / `watermarkDataUrl`）**（`src/client/runtime/hero-greeting.ts`、`src/client/runtime/watermark.ts`、`src/client/ui/CharacterEditModal.tsx`、`src/host/storage.ts`、`src/host/routes.ts`）：
  - 角色档案新增 `greeting`（≤60 字）与 `watermarkDataUrl`（透明底 PNG/JPEG/WebP，前端自动缩放压缩至 ≤420px / 115 KB，服务端校验 ≤120 KB 并拒收 SVG）。
  - 空白会话 Hero 舞台优先展示当前工作区专属开场白，点击循环按钮可与 16 条时段问候平滑轮播。
  - 陪伴水印层锚定于 `[data-slot="main.conversation"]`（`isolation: isolate` + `z-index: -1` + `contain: strict` + `pointer-events: none`），滚动零重绘；优先使用专属水印图，其次回退自定义高清头像，绝不将几何占位 SVG 放大为背景。
- **新会话「沙勒值班终端」动态问候舞台**（`src/client/runtime/hero-greeting.ts`、`src/client/styles/composer-hero.ts`、`src/client/styles/motion.ts`、`src/client/runtime/dom-bridge.ts`）：
  - 支持早班（05:00–11:29）、午后（11:30–17:59）、黄昏（18:00–22:59）、深夜（23:00–04:59）四时段自动判定，并配备 Daylight / Schale Night 双主题专属色板。
  - 每个时段内置 4 条共 16 条阿罗娜风格问候语，支持手动循环切换与 30 秒定时刷新实时时钟。
  - 包含《蔚蓝档案》风格双色圆角 `SCHALE` 状态条、带在线绿点的双环值班学生徽章与纯实色名牌（自动复用 `avatarDataUrl` / `avatarFile`，未配置自定义头像时显示品牌徽标与 `+` 导入提示，点击直达角色编辑弹窗）及菱形分隔线。
  - 配备 9 组错峰入场关键帧动效及 `prefers-reduced-motion` 完整降级，并在插件停用或卸载时完整清理注入节点、属性与定时器。
- **MomoTalk 风格完成提示音**（`src/client/runtime/sound.ts`、`src/client/runtime/workspace-decorator.ts`、`src/client/runtime/dom-bridge.ts`、`src/client/ui/SettingsPanel.tsx`）：
  - 使用 Web Audio API 现场合成双音上行「叮-咚♪」（`B5 → E6`，附柔和泛音与 `4800 Hz` 低通滤波，零外部音频文件）。
  - 支持开启/关闭、触发模式（全部回复完成 / 仅后台工作区完成）、`0%–100%` 音量滑块、设置页试听以及 `1800ms` 防连响冷却。
- **本地头像图库自动随机分配与一键打开目录**（`src/client/runtime/avatar-pool.ts`、`src/client/runtime/store.ts`、`src/host/storage.ts`、`src/host/routes.ts`、`src/client/ui/CharacterEditModal.tsx`）：
  - 新增 `avatarFile` 轻量持久化字段与单段文件名安全校验（拒收路径穿越与 `.svg`）。
  - 开启「新工作区自动随机分配图库头像」后，自动为尚无档案的工作区优先分配未使用的本地图片。
  - 新增受 loopback/owner 护栏保护的 `POST /dsh-momotalk-ui/api/avatars/open-dir` 接口，设置页与角色编辑弹窗均可一键打开本地头像目录。
  - 角色编辑弹窗新增「随机换一张」与图库选中态高亮，全部头像 `<img>` 位置加入防循环 `onerror` 回退。
- **仓库与插件市场预览图**（`assets/screenshots/01-daylight-chat.png` 至 `05-hero-greeting.png`、`screenshots.json`）：
  - 更新为 5 张基于 v0.2.0 真实样式渲染的脱敏 `1280×800` 高清预览图（纯净实底无斜纹/无毛玻璃/无斜切、一体式圆角角色铭牌、`沙勒` 统一文案与 `05-hero-greeting.png` 沙勒值班终端问候舞台），并同步更新 `README.md`。

### 视觉、交互与 60fps 性能护栏（Changed）
- **战术代码 / 思考 / 工具 / 羁绊计划卡片升级**（`src/client/styles/chat.ts`、`src/client/styles/surfaces.ts`）：
  - 代码块（`ARCHIVE` 顶栏 + 3px 学院色左导条）、深度思考卡、工具调用卡、步骤进度卡与 `RELATIONSHIP // PLAN` 羁绊计划卡全面统一为 2D 赛璐璐硬边与底影语言。
  - 优化设置页、角色编辑弹窗及内部 DSH 菜单/对话框的 2D 触感按压反馈与深浅主按钮高对比度。
  - 精确收敛审批接管卡片选择器，确保空白会话 Hero 舞台、直系输入卡与遥测坞不被误匹配覆盖。
- **60fps 滚动与合成性能红线不变式**（`src/client/styles/chat.ts`、`src/client/styles/sidebar.ts`、`src/client/styles/composer-hero.ts`、`src/client/styles/settings.ts`）：
  - 强制聊天流、侧边栏与设置页零 `backdrop-filter`，保留 `[data-chat-flow] > * { contain: layout style; }` 布局隔离，并确保 `[data-composer-seat]` / `[data-composer-card]` 零 `transform` / `filter` / `will-change` / `overflow: hidden` 合成隐患。
- **2D 赛璐璐质感对话输入框与侧栏头像交互**（`src/client/styles/composer-hero.ts`、`src/client/styles/sidebar.ts`、`src/client/runtime/workspace-decorator.ts`）：
  - 输入卡升级为 `2px` 清晰描边与硬底影（聚焦时亮起强调色高亮），支持直接点击侧边栏工作区头像打开角色编辑弹窗。

### 修复（Fixed）
- **修复学院校徽头像百分比 `padding` 撑爆问题**（`src/client/styles/{tokens,chat,sidebar,chrome,composer-hero,settings}.ts`、`src/client/ui/{HeaderCharacterPill,SettingsPanel,CharacterEditModal}.tsx`、`src/client/runtime/{chat-grouper,workspace-decorator,hero-greeting}.ts`）：将 `padding: 15% !important` 改为各尺寸精确像素变量 `--mt-avatar-pad` 与 `box-sizing: border-box`，为 React 头像节点补充 `key` 防报错回退复用脏节点、补齐关皮态透明白校徽内联圆底兜底，弹窗预览改用 `store.resolveAvatarUrl()` 保持所见即所得，并在运行时 `badgeColor` 为空时主动清理旧 `--mt-avatar-badge-bg`。
- **修复插件页与内页分段式标签栏双边框与滑块错位**（`src/client/styles/surfaces.ts`）：将药丸标签样式限定为非分段式 `[role="tablist"]:not(:has(> [aria-hidden="true"]))`，为原生 `SegmentedTabs` / `SegmentedControl` 滑块指示器单独着色并保持原生 `gap`/`padding` 不变。
- **优化顶栏右侧角色铭牌视觉**（`src/client/styles/{tokens,chrome}.ts`）：移除 `.mt-header-pill-lead` 左侧深色底块（`#2D3B4E`）与竖向分隔线，改为一体式圆角胶囊并精简头像描边。

### 测试（Tests）
- 扩充 `tests/client-logic.test.mjs` 与 `tests/host.test.mjs` 至 **36 项单元测试**，全面覆盖一体化 SCHALE 主题与遗留 `surfaceStyle` 兼容忽略、五大学院强调色、专属开场白优先级与轮播、陪伴水印源解析与 SVG/大小护栏、本地 `academies/` 校徽同步与路由安全护栏、60fps 与零斜纹/零毛玻璃/零斜切/零百分比 `padding` CSS 红线、分段式 `tablist` 守卫、`mt-running-beam` 减动效降级、Hero 四时段边界、随机未分配头像挑选、提示音冷却及 `open-dir` 安全护栏。

## [0.1.0] - 2026-12-19

### 新增（Added）
- **初始发布（`c749f71`）**：
  - MomoTalk Daylight / Schale Night 双主题及跟随系统明暗模式，内置多皮肤和平共处守卫。
  - 经典三栏布局（56px 竖排图标轨 / 顶部双列紧凑条双模式）与双风格学生消息气泡。
  - 工作区学生角色档案与本地自定义头像导入（点击上传、`Ctrl+V` 粘贴、拖拽直投、本地图库目录）。
- **运行状态胶囊与启动进度条（`31bcc50`）**：
  - 居中显示深度求索运行状态胶囊，并新增跟随明暗主题的 MomoTalk × Harness 进度条启动画面。
- **插件市场合规准备（`0a3d29c`）**：
  - 新增 `180×180` 透明圆角 PNG 市场图标 `assets/icon-180.png`，并将 `@deepseek-ai/schemastery` 移至 `peerDependencies`。

# Changelog

本项目的所有重要变更都会记录在此文件中。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

### 新增（Added）
- **MomoTalk × SCHALE 一体化精密终端主题与五大学院强调色**（`src/shared/types.ts`、`src/client/styles/tokens.ts`、`src/client/styles/chrome.ts`、`src/client/styles/sidebar.ts`、`src/client/runtime/skin-guard.ts`、`src/client/ui/SettingsPanel.tsx`）：
  - 移除冗余的 `surfaceStyle` 双风格切换，融合为单一旗舰 **MomoTalk × SCHALE 精密终端** 主题（兼容读取旧 `state.json` 中遗留的 `surfaceStyle` 并自动清理陈旧 `data-mt-surface` 属性）。
  - 深化明暗双层画布层次：Daylight 以冷灰蓝底板 `#EBF1F8` / 侧栏 `#E6EDF6` 衬托纯白浮出卡片，搭配 45° 微斜纹桃粉顶栏；Schale Night 采用深海军蓝底板 `#0D1420` / 侧栏 `#121A28` / 卡片 `#1B2638` 与顶部 `3px` 珊瑚粉↔学院色双色信号灯条。
  - 统一配置双色 `-12°` 斜切 `.mt-header-pill` 学生铭牌、独立模块化悬浮学生档案卡（3px 左侧强调条、顶边微高光、`8px` 锐利圆角、`-10°` 平行四边形社团标签）以及「什亭之匣」点阵斜纹对话画布。
  - 新增 `academyAccent` 五所学院强调色（`schale` 夏莱青蓝 / `millennium` 千年科技蓝 / `trinity` 圣三一暖金 / `abydos` 阿拜多斯晴青 / `gehenna` 格黑娜绯红），提供 Daylight / Schale Night 独立高对比 WCAG AA 色板并联动全局控件。
- **顶栏 2px GPU 运行光束与 `SCHALE LINK` 底部遥测条**（`src/client/runtime/dom-bridge.ts`、`src/client/styles/chrome.ts`、`src/client/styles/motion.ts`、`src/client/styles/composer-hero.ts`）：
  - 对话运行中自动于 `body` 同步 `data-mt-running="true"` 并在会话顶栏底部点亮 `2px` 纯 `transform` 合成运行光束（支持 `prefers-reduced-motion` 静态降级）。
  - 底部输入区统计坞升级为 `SCHALE LINK` 等宽遥测胶囊，状态圆点随运行状态与学院色实时联动。
- **每工作区专属开场白（`greeting`）与可选右下角陪伴水印层（`watermarkEnabled` / `watermarkDataUrl`）**（`src/client/runtime/hero-greeting.ts`、`src/client/runtime/watermark.ts`、`src/client/ui/CharacterEditModal.tsx`、`src/host/storage.ts`、`src/host/routes.ts`）：
  - 角色档案新增 `greeting`（≤60 字）与 `watermarkDataUrl`（透明底 PNG/JPEG/WebP，前端自动缩放压缩至 ≤420px / 115 KB，服务端校验 ≤120 KB 并拒收 SVG）。
  - 空白会话 Hero 舞台优先展示当前工作区专属开场白，点击循环按钮可与 16 条时段问候平滑轮播。
  - 陪伴水印层锚定于 `[data-slot="main.conversation"]`（`isolation: isolate` + `z-index: -1` + `contain: strict` + `pointer-events: none`），滚动零重绘；优先使用专属水印图，其次回退自定义高清头像，绝不将几何占位 SVG 放大为背景。
- **新会话「夏莱值班终端」动态问候舞台**（`src/client/runtime/hero-greeting.ts`、`src/client/styles/composer-hero.ts`、`src/client/styles/motion.ts`、`src/client/runtime/dom-bridge.ts`）：
  - 支持早班（05:00–11:29）、午后（11:30–17:59）、黄昏（18:00–22:59）、深夜（23:00–04:59）四时段自动判定，并配备 Daylight / Schale Night 双主题专属色板。
  - 每个时段内置 4 条共 16 条阿罗娜风格问候语，支持手动循环切换与 30 秒定时刷新实时时钟。
  - 包含《蔚蓝档案》风格双色斜切 `SCHALE` 状态条、带在线绿点的双环值班学生徽章与名牌（自动复用 `avatarDataUrl` / `avatarFile`，未配置自定义头像时显示品牌徽标与 `+` 导入提示，点击直达角色编辑弹窗）、L 形角标与菱形分隔线。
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
  - 更新为 5 张基于真实样式渲染的脱敏 `1280×800` 高清预览图（新增 `05-hero-greeting.png` 夏莱值班终端问候舞台）及市场清单，并同步更新 `README.md`。

### 视觉、交互与 60fps 性能护栏（Changed）
- **战术代码 / 思考 / 工具 / 羁绊计划卡片升级**（`src/client/styles/chat.ts`、`src/client/styles/surfaces.ts`）：
  - 代码块（`ARCHIVE` 顶栏 + 3px 学院色左导条）、深度思考卡、工具调用卡、步骤进度卡与 `RELATIONSHIP // PLAN` 羁绊计划卡全面统一为 2D 赛璐璐硬边与底影语言。
  - 优化设置页、角色编辑弹窗及内部 DSH 菜单/对话框的 2D 触感按压反馈与深浅主按钮高对比度。
  - 精确收敛审批接管卡片选择器，确保空白会话 Hero 舞台、直系输入卡与遥测坞不被误匹配覆盖。
- **60fps 滚动与合成性能红线不变式**（`src/client/styles/chat.ts`、`src/client/styles/sidebar.ts`、`src/client/styles/composer-hero.ts`、`src/client/styles/settings.ts`）：
  - 强制聊天流、侧边栏与设置页零 `backdrop-filter`，保留 `[data-chat-flow] > * { contain: layout style; }` 布局隔离，并确保 `[data-composer-seat]` / `[data-composer-card]` 零 `transform` / `filter` / `will-change` / `overflow: hidden` 合成隐患。
- **2D 赛璐璐质感对话输入框与侧栏头像交互**（`src/client/styles/composer-hero.ts`、`src/client/styles/sidebar.ts`、`src/client/runtime/workspace-decorator.ts`）：
  - 输入卡升级为 `2px` 清晰描边与硬底影（聚焦时亮起强调色高亮），支持直接点击侧边栏工作区头像打开角色编辑弹窗。

### 测试（Tests）
- 扩充 `tests/client-logic.test.mjs` 与 `tests/host.test.mjs` 至 **32 项单元测试**，全面覆盖一体化 SCHALE Terminal 主题与遗留 `surfaceStyle` 兼容忽略、五大学院强调色、专属开场白优先级与轮播、陪伴水印源解析与 SVG/大小护栏、60fps CSS 性能红线不变式、`mt-running-beam` 减动效降级、Hero 四时段边界、随机未分配头像挑选、提示音冷却及 `open-dir` 安全护栏。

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

<div align="center">

<img src="./lib/momotalk-dsh-mark.svg" width="88" height="88" alt="MomoTalk UI Logo" />

# MomoTalk UI for DeepSeek Harness

<p><strong>(｡•̀ᴗ-)✧ 老师！写代码太苦了，把 DeepSeek Harness 变成《蔚蓝档案》MomoTalk 吧——！</strong></p>

*Blue Archive MomoTalk-inspired frontend UI theme & workspace persona plugin for DeepSeek Harness.*

<p>
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.3-4A8ACA?style=flat-square&logoColor=white" alt="DSH Version" />
  <img src="https://img.shields.io/badge/Style-MomoTalk%20%26%20Schale-FB90A7?style=flat-square" alt="MomoTalk Style" />
  <img src="https://img.shields.io/badge/Theme-Daylight%20%2F%20Schale%20Night-5AC8D8?style=flat-square" alt="Theme Modes" />
  <img src="https://img.shields.io/badge/License-MIT-48B884?style=flat-square" alt="MIT License" />
</p>

`[ 叮咚——♪ ] 检测到老师正在敲代码，MomoTalk 专属终端已上线！`

</div>

---

> **老师！有新的未读消息哦—— (ﾉ>ω<)ﾉ**
>
> 你是不是也觉得原版工作区太冷冰冰了？装上这个由纯度极高的二次元老师整出来的皮肤插件，把你的每个 **工作区（Workspace）** 都变成联系表里的学生，把每一次 **会话（Session）** 都变成跟她的日常聊天记录——就连跑任务的时候，头像右上角都会偷偷亮起 **桃粉呼吸小圆点** 催你回来看消息哦！
>
> 放心啦，插件的所有配置、角色名片和头像图库都乖乖待在 `~/.dsh/dsh-momotalk-ui/` 里，**绝不会动你一条会话数据！**

---

## (♡˙︶˙♡) 这个插件能陪老师干嘛？

### 1. 原汁原味的基沃托斯双主题
- **MomoTalk Daylight（经典桃粉浅色）**：招牌 `#FB90A7` 无缝桃粉通栏 + 明亮白底，一眼梦回夏莱日常。
- **Schale Night（午夜值班深色护眼）**：低眩光深海军蓝配色，半夜赶 DDL 也不瞎眼。
- **跟随系统明暗（Auto）**：想偷懒的话就交给 DeepSeek Harness 自动同步。
- **&lt;1 帧瞬时切换 &amp; 和平共处**：自动检测 `dsh-claude-style` 等同行皮肤；启用 MomoTalk 时温柔休眠对方，关闭时干干净净零残留交还控制权，绝不打架 `(ง •̀_•́)ง`！

### 2. 经典三栏布局 &amp; 2D 赛璐璐气泡
- **左侧导航双模式**：经典 **56px 深灰蓝竖排图标轨**（滚动常驻），或者小窗党最爱的 **顶部双列紧凑条**，设置页一键丝滑切换。
- **学生消息气泡双风格**：
  - **经典深灰蓝 `#4C5B70`**：MomoTalk 原味白字气泡（代码块、行内代码、表格自动保持高对比可读性）。
  - **纯白高对比卡片 `#FFFFFF`**：清透冷蓝描边 + 轻巧 2D 底影 + 淡天蓝行内代码胶囊，看长 Diff 也超舒服。
- **老师气泡配色**：学院天蓝 `#4A8ACA` / 桃粉 `#FB90A7` 随心切。
- **羁绊剧情彩蛋卡片**：计划卡 / 工作流卡自动穿上粉嫩的「羁绊剧情 · Relationship Event」外衣；还有隐藏在顶栏下的 **真 · 摩斯码加载条**（`M O M O`：`-- / --- / -- / ---`）陪你等页面！

### 3. 工作区 = 你的本命学生名录 `(๑•̀ㅂ•́)و✧`
每个工作区都可以单独设定：
- **角色名称**（Display Name）
- **社团 / 部门标签**（Club Tag，比如「夏莱工程部」「Veritas」「对策委员会」）
- **个性签名 / 简介**（Bio）
- **基沃托斯主题色 &amp; 几何纹样**（8 色色板 + 6 种纹样）
- **MomoTalk 桃粉状态点**：
  - 后台运行中 → 头像右上角 **桃粉呼吸点** 扑通扑通跳
  - 后台悄悄跑完还没看 → **深桃粉未读提醒点** 等老师宠幸

### 4. 把自己收藏的高清本命头像塞进来！(重要！)
为了不拿简陋矢量图敷衍二次元同好，本插件直接默认几何字母占位，并把**自定义头像体验拉到最爽**：
1. **点击上传**：点一下选 PNG / JPEG / WebP，前端 `<canvas>` 自动居中裁方压缩至 `≤32 KB`（保留清晰画质，拒收 SVG 防 XSS）。
2. **`Ctrl+V` 直接粘贴**：截图完在角色编辑弹窗里直接按下 `Ctrl+V`，瞬间贴上本命！*（放心，剪贴板里没图片时绝不会抢你输入框粘贴文字。）*
3. **拖拽直投**：把本地图片直接拖进弹窗预览框，松手就换上。
4. **本地头像图库 `~/.dsh/dsh-momotalk-ui/avatars/`**：把你收集的几十上百张老婆/学生高清头像（PNG / JPEG / WebP，单张 ≤2 MiB，上限 120 张）一次性丢进这个目录，打开编辑弹窗点 **「刷新图库」** 就能在缩略图网格里 **一键点选、想换就换**！

### 5. 高帧率丝滑滚动 &amp; 干净的交互细节
- 彻底清掉了折叠过程空壳造成的 **「灰底白边幽灵条」**。
- 拔掉了拖慢滚轮的 40+ 处祖先/全局 `:has()` 样式重算规则，加上分区 `MutationObserver`、滚动期节流、零模糊 2D 底影和 `contain: layout style`，长对话刷起来轻快得多！
- 设置页全套升级为 **桃粉/灰蓝左右滑动胶囊开关**（`role="switch"`），强迫症狂喜。
- 尊重 `prefers-reduced-motion` 系统减动效偏好；绝不劫持宿主菜单定位或进度条。

---

## 安装教程（免构建，点两下就好）

> 兼容环境：`DeepSeek Harness >= 0.2.2-rc.3`

### 桌面版（Desktop Profile）——推荐！
```bash
dsh plugin --profile desktop add github:Ye1xiaotian/dsh-momotalk-ui
```

### 网页版（默认 Web Profile）
```bash
dsh plugin add github:Ye1xiaotian/dsh-momotalk-ui
```

> 装好之后重启 DeepSeek Harness，在 **设置 → MomoTalk UI 主题与角色设置** 里打开开关就能瞬间变身啦！`(ﾉ´ヮ`)ﾉ*: ･ﾟ`

### 本地头像图库目录在哪？
启动一次插件后，目录会自动创建在这里：
- **Windows**：`%USERPROFILE%\.dsh\dsh-momotalk-ui\avatars\`
- **macOS / Linux**：`~/.dsh/dsh-momotalk-ui/avatars/`

把你喜欢的 `PNG / JPEG / WebP` 头像文件丢进去，再到编辑工作区角色的弹窗里点一下 **「刷新图库」** 就可以直接选咯！（所有本机图库接口均受 loopback/owner 访问护栏保护，安全拒绝路径穿越与 SVG。）

---

## 一起折腾 / 本地开发

```bash
# 类型检查
npm run typecheck

# 构建产物（lib/host/index.js & lib/client.js）
npm run build

# 运行全部单元测试（node:test）
npm test
```

小约定：
- 本仓库会一并提交预构建的 `lib/`，这样大家用 `dsh plugin add github:Ye1xiaotian/dsh-momotalk-ui` 安装时**不用本地跑构建脚本**，零门槛直接起飞！
- 所有注入样式都严格限定在 `body[data-dsh-momotalk]` 作用域下，且严禁在宿主浮层 `[role="menu"]`/`[role="listbox"]`/`[role="dialog"]:not(.mt-modal-card)` 上施加破坏定位的 `transform` 动画。

---

## 小唠叨 &amp; 鸣谢

- 本插件为《蔚蓝档案》爱好者自制的**非官方** DeepSeek Harness 界面皮肤，不包含任何游戏原作拆包美术素材；欢迎老师们把自己的头像图放进本地图库愉快玩耍～
- 特别感谢开源社区和 DeepSeek Harness 插件生态（包括 `dsh-claude-style`、`dshmarket` 确立的多皮肤礼让约定与插件规范）。
- 如果你觉得这个傻乎乎但很用心的插件让写代码开心了一点点，**欢迎点个 Star，或者在 Issues 里甩截图吐槽 / 许愿新脑洞！** `(つ≧▽≦)つ`

## License

[MIT](./LICENSE) © 2026 Ye1xiaotian
